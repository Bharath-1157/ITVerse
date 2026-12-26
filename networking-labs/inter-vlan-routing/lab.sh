#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

if [[ "$(uname -s)" != Linux || $EUID -ne 0 || $# -ne 1 || $1 != /* ]]; then
  printf '%s\n' 'Usage on a private Linux VM: sudo bash lab.sh /absolute/path/inter-vlan.pcap' >&2
  exit 1
fi
output=$1
[[ ! -e "$output" && ! -L "$output" && -d "$(dirname -- "$output")" ]] || {
  printf '%s\n' 'Choose a new output file in an existing directory.' >&2
  exit 1
}
for program in ip bridge ping tcpdump tshark python3 sysctl sha256sum; do
  command -v "$program" >/dev/null || { printf 'Missing dependency: %s\n' "$program" >&2; exit 1; }
done

lab_dir=$(cd -- "$(dirname -- "$0")" && pwd)
scratch=$(mktemp -d)
prefix="itvr-$BASHPID-$RANDOM"
client="$prefix-client"
switch="$prefix-switch"
router="$prefix-router"
server="$prefix-server"
namespaces=()
capture_pid=

cleanup() {
  local namespace
  if [[ -n "$capture_pid" ]]; then
    kill -TERM "$capture_pid" 2>/dev/null || true
    wait "$capture_pid" 2>/dev/null || true
  fi
  for namespace in "${namespaces[@]}"; do
    ip netns del "$namespace" || true
  done
  rm -rf -- "$scratch"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

for namespace in "$client" "$switch" "$router" "$server"; do
  ip netns add "$namespace"
  namespaces+=("$namespace")
  ip -n "$namespace" link set lo up
done

connect() {
  local outside=$1 switch_side=$2
  ip -n "$switch" link add "$switch_side" type veth peer name lan netns "$outside"
  ip -n "$switch" link set "$switch_side" master br0
  ip -n "$switch" link set "$switch_side" up
  ip -n "$outside" link set lan up
}

ip -n "$switch" link add br0 type bridge vlan_filtering 1 vlan_default_pvid 0
ip -n "$switch" link set br0 up
connect "$client" access10
connect "$server" access20
connect "$router" trunk
bridge -n "$switch" vlan add dev access10 vid 10 pvid untagged
bridge -n "$switch" vlan add dev access20 vid 20 pvid untagged
bridge -n "$switch" vlan add dev trunk vid 10
bridge -n "$switch" vlan add dev trunk vid 20
bridge -n "$switch" vlan show

ip -n "$router" link add link lan name lan.10 type vlan id 10
ip -n "$router" link add link lan name lan.20 type vlan id 20
ip -n "$router" address add 192.0.2.1/24 dev lan.10
ip -n "$router" address add 198.51.100.1/24 dev lan.20
ip -n "$router" link set lan.10 up
ip -n "$router" link set lan.20 up
ip netns exec "$router" sysctl -q -w net.ipv4.ip_forward=1
ip -n "$client" address add 192.0.2.10/24 dev lan
ip -n "$server" address add 198.51.100.20/24 dev lan
ip -n "$server" address add 203.0.113.77/32 dev lo
ip -n "$client" route add default via 192.0.2.1
ip -n "$server" route add default via 198.51.100.1
ip -n "$router" route add 203.0.113.0/24 via 198.51.100.20

expect_reply() {
  ip netns exec "$client" ping -4 -n -q -c 1 -w 3 "$@"
}

expect_failure() {
  local reason=$1 result
  shift
  if result=$(expect_reply "$@" 2>&1); then
    printf 'Unexpected success during %s.\n%s\n' "$reason" "$result" >&2
    return 1
  fi
  printf '%s\n' "$result"
  grep -Fq '0 received' <<<"$result"
}

ip netns exec "$switch" tcpdump --immediate-mode -Z root -i trunk -nn -s 0 -U \
  -w "$scratch/capture.pcap" >"$scratch/tcpdump.log" 2>&1 &
capture_pid=$!
ready=0
for ((attempt=0; attempt<100; attempt++)); do
  if grep -Fq 'listening on trunk' "$scratch/tcpdump.log"; then ready=1; break; fi
  kill -0 "$capture_pid" 2>/dev/null || break
  sleep 0.05
done
if [[ "$ready" != 1 ]]; then cat -- "$scratch/tcpdump.log" >&2; exit 1; fi

printf '\nDirectly connected routing succeeds across the two VLANs\n'
expect_reply 198.51.100.20
printf '\nThe static /24 route forwards to the server loopback\n'
ip -n "$router" route get 203.0.113.77 from 192.0.2.10 iif lan.10
expect_reply 203.0.113.77

printf '\nA more specific /32 now wins and drops only the selected destination\n'
ip -n "$router" route add blackhole 203.0.113.77/32
ip -n "$router" route show exact 203.0.113.77/32 | grep -F 'blackhole 203.0.113.77'
if ip -n "$router" route get 203.0.113.77 from 192.0.2.10 iif lan.10; then
  printf '%s\n' 'The selected blackhole route unexpectedly forwarded.' >&2
  exit 1
fi
expect_failure blackhole 203.0.113.77
expect_reply 198.51.100.20
ip -n "$router" route del blackhole 203.0.113.77/32
expect_reply 203.0.113.77

printf '\nRemoving VLAN 20 from the trunk isolates the server\n'
bridge -n "$switch" vlan del dev trunk vid 20
expect_failure 'missing trunk VLAN' 198.51.100.20
expect_reply 192.0.2.1
bridge -n "$switch" vlan add dev trunk vid 20
expect_reply 198.51.100.20

printf '\nA lower egress MTU elicits ICMP Fragmentation Needed for DF traffic\n'
ip -n "$router" link set lan.20 mtu 1200
expect_failure 'egress MTU' -M do -s 1200 198.51.100.20
expect_reply -M do -s 1172 198.51.100.20

kill -TERM "$capture_pid"
wait "$capture_pid"
capture_pid=
printf '\nLab environment\n'
uname -sr
ip -V
tcpdump --version
tshark --version | sed -n '1p'
if ! python3 "$lab_dir/verify.py" "$scratch/capture.pcap"; then
  cat -- "$scratch/tcpdump.log" >&2
  exit 1
fi
(umask 022; set -o noclobber; cat -- "$scratch/capture.pcap" >"$output")
sha256sum -- "$output"
