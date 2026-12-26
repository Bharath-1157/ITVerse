#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

if [[ "$(uname -s)" != Linux || $EUID -ne 0 || $# -ne 1 || $1 != /* ]]; then
  printf '%s\n' 'Usage on an isolated Linux VM: sudo bash lab.sh /absolute/path/foundations.pcap' >&2
  exit 1
fi
output=$1
if [[ -e "$output" || -L "$output" || ! -d "$(dirname -- "$output")" ]]; then
  printf '%s\n' 'The output file must be absent and its parent directory must exist.' >&2
  exit 1
fi
for program in ip ping ss tcpdump tshark curl dnsmasq dig python3 sha256sum; do
  if ! command -v "$program" >/dev/null; then
    printf 'Missing lab dependency: %s\n' "$program" >&2
    exit 1
  fi
done

lab_dir=$(cd -- "$(dirname -- "$0")" && pwd)
temp_dir=$(mktemp -d)
client="itvp-$BASHPID-$RANDOM-c"
server="itvp-$BASHPID-$RANDOM-s"
namespaces=()
capture_pid=
http_pid=
dns_pid=

stop_process() {
  if [[ -n "$1" ]]; then
    kill -TERM "$1" 2>/dev/null || true
    wait "$1" 2>/dev/null || true
  fi
}

cleanup() {
  local namespace
  stop_process "$capture_pid"
  stop_process "$http_pid"
  stop_process "$dns_pid"
  for namespace in "${namespaces[@]}"; do
    ip netns del "$namespace" || true
  done
  rm -rf -- "$temp_dir"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

make_namespace() {
  ip netns add "$1"
  namespaces+=("$1")
  ip -n "$1" link set lo up
}

await_log() {
  local logfile=$1 marker=$2 pid=$3 attempt
  for ((attempt=0; attempt<100; attempt++)); do
    if grep -Fq -- "$marker" "$logfile" 2>/dev/null; then
      return
    fi
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.05
  done
  printf 'Process did not reach readiness: %s\n' "$marker" >&2
  cat -- "$logfile" >&2
  exit 1
}

await_dns_socket() {
  local attempt
  for ((attempt=0; attempt<100; attempt++)); do
    if [[ -n "$(ip netns exec "$server" ss -H -l -n -u 'sport = :53')" ]]; then
      return
    fi
    kill -0 "$dns_pid" 2>/dev/null || break
    sleep 0.05
  done
  printf '%s\n' 'DNS process did not bind its lab socket.' >&2
  cat -- "$temp_dir/dns.log" >&2
  exit 1
}

make_namespace "$client"
make_namespace "$server"
ip -n "$client" link add eth1 type veth peer name eth2
ip -n "$client" link set eth2 netns "$server"
ip -n "$server" link set eth2 name eth1
ip -n "$client" link set eth1 address 02:00:00:00:00:0a
ip -n "$server" link set eth1 address 02:00:00:00:00:0b
ip -n "$client" address add 192.0.2.10/24 dev eth1
ip -n "$server" address add 192.0.2.11/24 dev eth1
ip -n "$client" -6 address add 2001:db8:1::10/64 dev eth1 nodad
ip -n "$server" -6 address add 2001:db8:1::11/64 dev eth1 nodad
ip -n "$client" link set eth1 up
ip -n "$server" link set eth1 up

ip netns exec "$server" python3 -u "$lab_dir/http-server.py" >"$temp_dir/http.log" 2>&1 &
http_pid=$!
await_log "$temp_dir/http.log" 'HTTP ready' "$http_pid"

# Disable upstream resolution, host file reads and default configuration.
# --no-daemon leaves the process attached to this script for cleanup.
ip netns exec "$server" dnsmasq --no-daemon --conf-file=/dev/null \
  --no-resolv --no-hosts --bind-interfaces --listen-address=192.0.2.11 \
  --local=/itverse.test/ --address=/itverse.test/192.0.2.11 \
  >"$temp_dir/dns.log" 2>&1 &
dns_pid=$!
await_dns_socket

# A veth has Ethernet framing. No host LAN interface participates.
# Immediate delivery avoids leaving the short lab's packets queued in a capture block.
# Keep privileges only for the disposable, root-owned capture directory.
ip netns exec "$client" tcpdump --immediate-mode -Z root -i eth1 -nn -s 0 -U \
  -w "$temp_dir/capture.pcap" \
  'arp or icmp or icmp6 or (tcp and port 8080) or (udp and port 53)' \
  >"$temp_dir/tcpdump.log" 2>&1 &
capture_pid=$!
await_log "$temp_dir/tcpdump.log" 'listening on eth1' "$capture_pid"

# Neighbor cache state starts clean for the two test peers.
ip -n "$client" neigh flush to 192.0.2.11 dev eth1
ip -n "$client" -6 neigh flush to 2001:db8:1::11 dev eth1
ip netns exec "$client" ping -4 -n -q -c 1 -w 3 192.0.2.11
ip netns exec "$client" ping -6 -n -q -c 1 -w 3 2001:db8:1::11

url='http://192.0.2.11:8080/status'
http_body=$(ip netns exec "$client" curl --noproxy '*' --ipv4 --http1.1 -fsS \
  --connect-timeout 3 --max-time 5 "$url")
[[ "$http_body" == 'ITVerse packet lab' ]] || { printf '%s\n' 'Unexpected HTTP body.' >&2; exit 1; }

dns_answer=$(ip netns exec "$client" dig -r @192.0.2.11 itverse.test. A \
  +short +time=2 +tries=1 +nosearch +noedns +notcp)
[[ "$dns_answer" == '192.0.2.11' ]] || { printf '%s\n' 'Unexpected DNS answer.' >&2; exit 1; }

# Change one variable. Stop HTTP, keep the veth and addresses healthy.
stop_process "$http_pid"
http_pid=
http_status=0
ip netns exec "$client" curl --noproxy '*' --ipv4 --http1.1 -fsS \
  --connect-timeout 3 --max-time 5 "$url" >"$temp_dir/closed-http.log" 2>&1 || http_status=$?
if [[ "$http_status" -ne 7 ]]; then
  printf 'Expected a refused local connection, curl status 7, got %s.\n' "$http_status" >&2
  cat -- "$temp_dir/closed-http.log" >&2
  exit 1
fi
ip netns exec "$client" ping -4 -n -q -c 1 -w 3 192.0.2.11

kill -TERM "$capture_pid"
wait "$capture_pid"
capture_pid=
printf '\nLab environment\n'
uname -sr
ip -V
tcpdump --version
tshark --version | sed -n '1p'
dnsmasq --version | sed -n '1p'
curl --version | sed -n '1p'
dig -v
ping -V
python3 --version
printf '\nCapture assertions\n'
if ! python3 "$lab_dir/verify.py" "$temp_dir/capture.pcap"; then
  cat -- "$temp_dir/tcpdump.log" >&2
  exit 1
fi

# Copy only after every assertion, without overwriting an existing file.
(umask 022; set -o noclobber; cat -- "$temp_dir/capture.pcap" >"$output")
sha256sum -- "$output"
