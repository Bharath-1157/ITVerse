#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

if [[ "$(uname -s)" != Linux || $EUID -ne 0 || $# -ne 1 || $1 != /* ]]; then
  printf '%s\n' 'Usage on a private Linux VM: sudo bash lab.sh /absolute/path/vxlan-overlay.pcap' >&2
  exit 1
fi
output=$1
if [[ -e "$output" || -L "$output" || ! -d "$(dirname -- "$output")" ]]; then
  printf '%s\n' 'Choose a new output file in an existing directory.' >&2
  exit 1
fi
for program in ip bridge ping tcpdump tshark python3 sysctl sha256sum; do
  command -v "$program" >/dev/null || { printf 'Missing dependency: %s\n' "$program" >&2; exit 1; }
done

lab_dir=$(cd -- "$(dirname -- "$0")" && pwd)
scratch=$(mktemp -d)
prefix="itvx-$BASHPID-$RANDOM"
host_a="$prefix-host-a"
host_b="$prefix-host-b"
vtep_a="$prefix-vtep-a"
vtep_b="$prefix-vtep-b"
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

for namespace in "$host_a" "$host_b" "$vtep_a" "$vtep_b"; do
  ip netns add "$namespace"
  namespaces+=("$namespace")
  ip netns exec "$namespace" sysctl -q -w net.ipv6.conf.default.disable_ipv6=1
  ip -n "$namespace" link set lo up
done

ip -n "$vtep_a" link add underlay type veth peer name underlay netns "$vtep_b"
for end in a b; do
  if [[ "$end" == a ]]; then
    vtep="$vtep_a" host="$host_a" locator=192.0.2.1 tenant=198.51.100.10 mac=02:00:00:00:00:10
  else
    vtep="$vtep_b" host="$host_b" locator=192.0.2.2 tenant=198.51.100.20 mac=02:00:00:00:00:20
  fi
  ip -n "$vtep" link set underlay mtu 1600 up
  ip -n "$vtep" addr add "$locator/24" dev underlay
  ip -n "$vtep" link add tenant-br type bridge stp_state 0
  ip -n "$vtep" link set tenant-br up
  ip -n "$vtep" link add access type veth peer name lan netns "$host"
  ip -n "$host" link set lan address "$mac" up
  ip -n "$host" addr add "$tenant/24" dev lan
  ip -n "$vtep" link set access master tenant-br
  ip -n "$vtep" link set access up
done

configure_tunnel() {
  local vtep=$1 locator=$2 remote=$3 vni=$4
  ip -n "$vtep" link add name tunnel mtu 1500 type vxlan id "$vni" local "$locator" remote "$remote" dev underlay dstport 4789
  ip -n "$vtep" link set tunnel master tenant-br
  ip -n "$vtep" link set tunnel up
  ip -n "$vtep" -d link show dev tunnel
}

configure_tunnel "$vtep_a" 192.0.2.1 192.0.2.2 1000
configure_tunnel "$vtep_b" 192.0.2.2 192.0.2.1 1000

ip netns exec "$vtep_a" tcpdump --immediate-mode -Z root -i underlay -nn -s 0 -U \
  -w "$scratch/capture.pcap" 'icmp or udp dst port 4789' >"$scratch/tcpdump.log" 2>&1 &
capture_pid=$!
ready=0
for ((attempt=0; attempt<100; attempt++)); do
  if grep -Fq 'listening on underlay' "$scratch/tcpdump.log"; then ready=1; break; fi
  kill -0 "$capture_pid" 2>/dev/null || break
  sleep 0.05
done
if [[ "$ready" != 1 ]]; then cat -- "$scratch/tcpdump.log" >&2; exit 1; fi

probe() {
  local origin=$1
  shift
  ip netns exec "$origin" ping -4 -n -q -c 1 -w 3 "$@"
}

expect_no_reply() {
  local result
  if result=$(probe "$@" 2>&1); then
    printf 'Unexpected ping success during the VNI mismatch.\n%s\n' "$result" >&2
    return 1
  fi
  printf '%s\n' "$result"
  grep -Fq '0 received' <<<"$result"
}

printf '\nBaseline underlay and overlay, including a 1500-byte DF inner packet\n'
probe "$vtep_a" -s 24 192.0.2.2
probe "$host_a" -s 56 198.51.100.20
probe "$host_a" -M do -s 1472 198.51.100.20
bridge -n "$vtep_a" fdb show dev tunnel | grep -Fi '02:00:00:00:00:20'
bridge -n "$vtep_b" fdb show dev tunnel | grep -Fi '02:00:00:00:00:10'

# Hold endpoint ARP state constant so mismatched-VNI results show ICMP
# encapsulation, not just an unanswered ARP retry.
ip -n "$host_a" neigh replace 198.51.100.20 lladdr 02:00:00:00:00:20 nud permanent dev lan
ip -n "$host_b" neigh replace 198.51.100.10 lladdr 02:00:00:00:00:10 nud permanent dev lan

printf '\nRecreate VTEP B with VNI 1001; underlay must stay healthy\n'
ip -n "$vtep_b" link del tunnel
configure_tunnel "$vtep_b" 192.0.2.2 192.0.2.1 1001
probe "$vtep_a" -s 80 192.0.2.2
expect_no_reply "$host_a" -s 68 198.51.100.20
expect_no_reply "$host_b" -s 72 198.51.100.10

printf '\nRestore VNI 1000 at VTEP B and confirm tenant delivery\n'
ip -n "$vtep_b" link del tunnel
configure_tunnel "$vtep_b" 192.0.2.2 192.0.2.1 1000
probe "$host_a" -s 84 198.51.100.20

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
