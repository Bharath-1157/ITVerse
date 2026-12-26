#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

if [[ "$(uname -s)" != Linux || $EUID -ne 0 || $# -ne 1 || $1 != /* || -e $1 || -L $1 ]]; then
  printf '%s\n' 'Usage on a private Linux Docker host: sudo bash lab.sh /absolute/new-evidence-directory' >&2
  exit 1
fi
output=$1
for program in containerlab docker nsenter ip tcpdump tshark python3 timeout sha256sum; do
  command -v "$program" >/dev/null || { printf 'Missing dependency: %s\n' "$program" >&2; exit 1; }
done
lab_dir=$(cd -- "$(dirname -- "$0")" && pwd)
scratch=$(mktemp -d)
label="itverse-bgp-$BASHPID-$RANDOM"
r1="clab-$label-r1"
r2="clab-$label-r2"
topology="$scratch/bgp.clab.yml"
deployment_started=0
capture_pid=

cleanup() {
  local status=$?
  if [[ -n "$capture_pid" ]]; then
    kill -TERM "$capture_pid" 2>/dev/null || true
    wait "$capture_pid" 2>/dev/null || true
  fi
  if ((deployment_started)) && ! timeout 90s containerlab destroy -t "$topology" --cleanup; then
    printf 'Cleanup failed for topology %s\n' "$topology" >&2
    exit 1
  fi
  rm -rf -- "$scratch"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

sed "1s/^name: .*$/name: $label/" "$lab_dir/bgp.clab.yml" >"$topology"
cp -- "$lab_dir/r1.conf" "$lab_dir/r2.conf" "$scratch/"
deployment_started=1
timeout 180s containerlab deploy -t "$topology"
for router in "$r1" "$r2"; do
  [[ $(docker inspect -f '{{.HostConfig.NetworkMode}} {{len .NetworkSettings.Ports}}' "$router") == 'none 0' ]]
done
r1_pid=$(docker inspect -f '{{.State.Pid}}' "$r1")
r2_pid=$(docker inspect -f '{{.State.Pid}}' "$r2")
[[ $r1_pid =~ ^[1-9][0-9]*$ && $r2_pid =~ ^[1-9][0-9]*$ ]]

router_cli() {
  local router=$1
  shift
  timeout 10s docker exec "$router" vtysh "$@"
}

await_route() {
  local router=$1 pid=$2 neighbor=$3 prefix=$4 state=$5 attempt session routes rib
  for ((attempt=0; attempt<60; attempt++)); do
    session=$(router_cli "$router" -c "show bgp neighbors $neighbor")
    routes=$(nsenter -t "$pid" -n ip -4 route show exact "$prefix")
    rib=$(router_cli "$router" -c 'show ip route bgp')
    if grep -Fq 'BGP state = Established' <<<"$session"; then
      if [[ "$state" == present && "$routes" == *"via $neighbor dev eth1"* ]] &&
        grep -Fq "$prefix" <<<"$rib"; then
        printf 'PASS %s remains Established with %s via %s\n%s\n%s\n' "$router" "$prefix" "$neighbor" "$routes" "$rib"
        return
      elif [[ "$state" == absent && -z "$routes" ]] && ! grep -Fq "$prefix" <<<"$rib"; then
        printf 'PASS %s remains Established without %s in either routing table\n' "$router" "$prefix"
        return
      fi
    fi
    sleep 1
  done
  printf 'Unexpected state for %s %s\n%s\n%s\n%s\n' "$router" "$prefix" "$session" "$routes" "$rib" >&2
  return 1
}

await_r1() { await_route "$r1" "$r1_pid" 192.0.2.2 198.51.100.2/32 "$1"; }
await_r1 present
await_route "$r2" "$r2_pid" 192.0.2.1 198.51.100.1/32 present

nsenter -t "$r1_pid" -n tcpdump --immediate-mode -Z root -i eth1 -nn -s 0 -U \
  -w "$scratch/bgp-policy.pcap" 'tcp port 179' >"$scratch/capture.log" 2>&1 &
capture_pid=$!
for ((attempt=0; attempt<100; attempt++)); do
  if grep -Fq 'listening on eth1' "$scratch/capture.log"; then break; fi
  kill -0 "$capture_pid" 2>/dev/null || break
  sleep 0.05
done
grep -Fq 'listening on eth1' "$scratch/capture.log"

printf '\nRestart the private session to record OPEN and initial advertisements\n'
router_cli "$r1" -c 'clear bgp 192.0.2.2'
await_r1 present

printf '\nInstall a more specific inbound policy rule and refresh\n'
router_cli "$r1" -c 'configure terminal' -c 'ip prefix-list FROM-R2 seq 5 deny 198.51.100.2/32'
router_cli "$r1" -c 'clear bgp ipv4 unicast 192.0.2.2 soft in'
await_r1 absent
printf '\nRemove the temporary policy rule and restore the accepted route\n'
router_cli "$r1" -c 'configure terminal' -c 'no ip prefix-list FROM-R2 seq 5'
router_cli "$r1" -c 'clear bgp ipv4 unicast 192.0.2.2 soft in'
await_r1 present

printf '\nWithdraw the route at its origin, then advertise it again\n'
router_cli "$r2" -c 'configure terminal' -c 'router bgp 64513' -c 'address-family ipv4 unicast' -c 'no network 198.51.100.2/32'
await_r1 absent
router_cli "$r2" -c 'configure terminal' -c 'router bgp 64513' -c 'address-family ipv4 unicast' -c 'network 198.51.100.2/32'
await_r1 present

kill -TERM "$capture_pid"
wait "$capture_pid"
capture_pid=
uname -sr
containerlab version
router_cli "$r1" -c 'show version'
tshark --version | sed -n '1p'
python3 "$lab_dir/verify.py" "$scratch/bgp-policy.pcap"
timeout 90s containerlab destroy -t "$topology" --cleanup
deployment_started=0
mkdir -m0755 -- "$output"
install -m0644 -- "$scratch/bgp-policy.pcap" "$output"
sha256sum -- "$output/bgp-policy.pcap"
