#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

if [[ "$(uname -s)" != Linux || $EUID -ne 0 || $# -ne 1 || $1 != /* ]]; then
  printf '%s\n' 'Usage on a private Linux VM: sudo bash lab.sh /absolute/path/tcp-retransmission.pcap' >&2
  exit 1
fi
output=$1
[[ ! -e "$output" && ! -L "$output" && -d "$(dirname -- "$output")" ]] || exit 1
for program in ip tc tcpdump tshark python3 sysctl sha256sum; do
  command -v "$program" >/dev/null || { printf 'Missing dependency: %s\n' "$program" >&2; exit 1; }
done

lab_dir=$(cd -- "$(dirname -- "$0")" && pwd)
scratch=$(mktemp -d)
prefix="itvt-$BASHPID-$RANDOM"
client="$prefix-client"
router="$prefix-router"
server="$prefix-server"
namespaces=()
capture_pid=
observer_pid=
client_pid=
server_pid=

cleanup() {
  local pid namespace
  for pid in "$capture_pid" "$observer_pid" "$client_pid" "$server_pid"; do
    [[ -n "$pid" ]] || continue
    kill -TERM "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
  done
  for namespace in "${namespaces[@]}"; do
    ip netns del "$namespace" || true
  done
  rm -rf -- "$scratch"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

await_marker() {
  local log=$1 text=$2 pid=$3 attempt
  for ((attempt=0; attempt<160; attempt++)); do
    if grep -Fq "$text" "$log"; then return; fi
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.05
  done
  printf 'Missing event: %s\n' "$text" >&2
  cat -- "$log" >&2
  return 1
}

for namespace in "$client" "$router" "$server"; do
  ip netns add "$namespace"
  namespaces+=("$namespace")
  ip -n "$namespace" link set lo up
done

ip -n "$router" link add left type veth peer name lan netns "$client"
ip -n "$router" link add right type veth peer name lan netns "$server"
ip -n "$router" address add 192.0.2.1/24 dev left
ip -n "$router" address add 198.51.100.1/24 dev right
ip -n "$client" address add 192.0.2.10/24 dev lan
ip -n "$server" address add 198.51.100.20/24 dev lan
ip -n "$router" link set left up
ip -n "$router" link set right up
ip -n "$client" link set lan up
ip -n "$server" link set lan up
ip -n "$client" route add 198.51.100.0/24 via 192.0.2.1
ip -n "$server" route add 192.0.2.0/24 via 198.51.100.1
ip netns exec "$router" sysctl -q -w net.ipv4.ip_forward=1

ip netns exec "$server" python3 "$lab_dir/endpoint.py" server >"$scratch/server.log" 2>&1 &
server_pid=$!
await_marker "$scratch/server.log" 'listener ready' "$server_pid"

ip netns exec "$client" tcpdump --immediate-mode -Z root -i lan -nn -s 0 -U \
  -w "$scratch/capture.pcap" 'tcp port 8080' >"$scratch/capture.log" 2>&1 &
capture_pid=$!
await_marker "$scratch/capture.log" 'listening on lan' "$capture_pid"
ip netns exec "$client" tcpdump --immediate-mode -Z root -i lan -nn -s 0 -Al \
  'tcp dst port 8080' >"$scratch/observer.log" 2>&1 &
observer_pid=$!
await_marker "$scratch/observer.log" 'listening on lan' "$observer_pid"
ip netns exec "$client" python3 "$lab_dir/endpoint.py" client "$scratch/permit" >"$scratch/client.log" 2>&1 &
client_pid=$!
await_marker "$scratch/client.log" 'client connected' "$client_pid"

# The connection already exists. Only this lab router's server-facing queue is changed.
ip netns exec "$router" tc qdisc add dev right root netem loss 100%
touch -- "$scratch/permit"
copies=0
for ((attempt=0; attempt<160; attempt++)); do
  copies=$(grep -Fc 'itverse-retry-marker' "$scratch/observer.log" || true)
  if ((copies >= 2)); then break; fi
  sleep 0.05
done
if ((copies < 2)); then cat -- "$scratch/observer.log" >&2; exit 1; fi
ip netns exec "$router" tc -s qdisc show dev right
ip netns exec "$router" tc qdisc del dev right root
wait "$client_pid"; client_pid=
wait "$server_pid"; server_pid=
cat -- "$scratch/client.log" "$scratch/server.log"
kill -TERM "$capture_pid"
wait "$capture_pid"; capture_pid=

uname -sr
ip -V
tc -V
tcpdump --version
tshark --version | sed -n '1p'
python3 "$lab_dir/verify.py" "$scratch/capture.pcap"
(umask 022; set -o noclobber; cat -- "$scratch/capture.pcap" >"$output")
sha256sum -- "$output"
