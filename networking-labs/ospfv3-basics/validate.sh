#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

fail() {
  printf 'OSPFv3 validation failed: %s\n' "$*" >&2
  exit 1
}

[[ $# == 1 ]] || fail "usage: sudo bash $0 NEW_EVIDENCE_DIRECTORY"
[[ $EUID == 0 && $(uname -s) == Linux ]] || fail 'run as root on a Linux Docker host'
for tool in containerlab docker ip nsenter ping timeout tshark sha256sum; do
  command -v "$tool" >/dev/null || fail "required command missing: $tool"
done

lab_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
output_dir="$(realpath -m -- "$1")"
[[ ! -e "$output_dir" && ! -L "$output_dir" ]] || fail "evidence destination already exists: $output_dir"
r1=clab-itverse-ospfv3-r1
r2=clab-itverse-ospfv3-r2

assert_routers_absent() {
  local names
  names="$(timeout 15s docker container ls -a --format '{{.Names}}')" || fail 'could not list Docker containers'
  if grep -Fxq -e "$r1" -e "$r2" <<<"$names"; then
    fail 'a container for itverse-ospfv3 already exists'
  fi
}
assert_routers_absent

stage="$(mktemp -d)"
topology="$stage/ospfv3.clab.yml"
evidence="$stage/validation.txt"
capture="$stage/ospfv3-link.pcapng"
hellos="$stage/hello-packets.csv"
deploy_started=false

destroy_lab() {
  timeout 90s containerlab destroy -t "$topology" --cleanup
}

cleanup() {
  local status=$?
  if "$deploy_started" && ! destroy_lab; then
    printf 'Cleanup failed. The staged topology remains at %s.\n' "$topology" >&2
    exit 1
  fi
  rm -rf -- "$stage"
  exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
cp -- "$lab_dir/ospfv3.clab.yml" "$lab_dir/r1.conf" "$lab_dir/r2.conf" "$stage/"

log() {
  printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" | tee -a "$evidence"
}

frr() {
  local router=$1
  shift
  timeout 10s docker exec "$router" vtysh "$@"
}

router_pid() {
  local pid
  pid="$(timeout 10s docker inspect -f '{{.State.Pid}}' "$1")" || return 1
  [[ $pid =~ ^[1-9][0-9]*$ ]] || return 1
  printf '%s\n' "$pid"
}

check_router() {
  local phase=$1 router=$2 pid=$3 local_id=$4 peer_id=$5 prefix=$6
  local process neighbors routes kernel_route
  process="$(frr "$router" -c 'show ipv6 ospf6' 2>&1)" || { printf '%s\n' "$process"; return 1; }
  neighbors="$(frr "$router" -c 'show ipv6 ospf6 neighbor' 2>&1)" || { printf '%s\n' "$neighbors"; return 1; }
  routes="$(frr "$router" -c 'show ipv6 route ospf6' 2>&1)" || { printf '%s\n' "$routes"; return 1; }
  kernel_route="$(nsenter -t "$pid" -n ip -6 route show exact "$prefix" 2>&1)" || return 1

  printf '\n%s %s\n%s\n%s\n%s\nLinux route to %s\n%s\n' \
    "$router" "$phase" "$process" "$neighbors" "$routes" "$prefix" "${kernel_route:-(absent)}"
  grep -Fq "with Router-ID $local_id" <<<"$process" || return 1

  if [[ $phase == down ]]; then
    [[ -z $kernel_route ]] || return 1
    awk -v peer="$peer_id" '$1 == peer { seen = 1 } END { exit seen }' <<<"$neighbors" &&
      awk -v prefix="$prefix" '$2 == prefix { seen = 1 } END { exit seen }' <<<"$routes"
  else
    awk -v peer="$peer_id" '$1 == peer && /[[:space:]]Full\// { found = 1 } END { exit !found }' <<<"$neighbors" &&
      awk -v prefix="$prefix" '$1 ~ /^O/ && $2 == prefix { found = 1 } END { exit !found }' <<<"$routes" &&
      grep -Eq ' via fe[89ab][[:xdigit:]:]* dev eth1([[:space:]]|$)' <<<"$kernel_route"
  fi
}

await_phase() {
  local phase=$1 r1_status r2_status r1_output r2_output deadline=$((SECONDS + 55))
  while :; do
    r1_status=0
    r2_status=0
    r1_output="$(check_router "$phase" "$r1" "$r1_pid" 198.51.100.1 198.51.100.2 2001:db8:1::2/128)" || r1_status=$?
    r2_output="$(check_router "$phase" "$r2" "$r2_pid" 198.51.100.2 198.51.100.1 2001:db8:1::1/128)" || r2_status=$?
    if [[ $r1_status == 0 && $r2_status == 0 ]]; then
      printf '%s\n%s\n' "$r1_output" "$r2_output" | tee -a "$evidence"
      log "Both routers verified for phase $phase."
      return
    fi
    if (( SECONDS >= deadline )); then
      printf '%s\n%s\n' "$r1_output" "$r2_output" >&2
      fail "both routers did not reach phase $phase"
    fi
    sleep 1
  done
}

probe_loopbacks() {
  nsenter -t "$r1_pid" -n ping -6 -n -c 1 -W 3 -I 2001:db8:1::1 2001:db8:1::2 | tee -a "$evidence"
  nsenter -t "$r2_pid" -n ping -6 -n -c 1 -W 3 -I 2001:db8:1::2 2001:db8:1::1 | tee -a "$evidence"
}

log 'Deploying a private OSPFv3 link with no management network.'
deploy_started=true
timeout 180s containerlab deploy -t "$topology" 2>&1 | tee -a "$evidence"
r1_pid="$(router_pid "$r1")"
r2_pid="$(router_pid "$r2")"
{
  containerlab version
  tshark --version 2>/dev/null | sed -n '1p'
  uname -sr
  for router in "$r1" "$r2"; do
    network_mode="$(docker inspect -f '{{.HostConfig.NetworkMode}}' "$router")"
    published_ports="$(docker inspect -f '{{len .NetworkSettings.Ports}}' "$router")"
    [[ $network_mode == none && $published_ports == 0 ]] || fail "$router is not isolated"
    docker inspect -f '{{.Name}} image={{.Config.Image}} id={{.Image}} network={{.HostConfig.NetworkMode}} ports={{len .NetworkSettings.Ports}}' "$router"
    frr "$router" -c 'show version'
  done
  nsenter -t "$r1_pid" -n ip -6 -o addr show dev eth1
  nsenter -t "$r2_pid" -n ip -6 -o addr show dev eth1
} >>"$evidence"

await_phase initial
probe_loopbacks
log 'Taking r1 eth1 down.'
nsenter -t "$r1_pid" -n ip link set dev eth1 down
await_phase down
log 'Bringing r1 eth1 back up.'
nsenter -t "$r1_pid" -n ip link set dev eth1 up
await_phase recovered
probe_loopbacks

log 'Capturing eight seconds of traffic on the recovered link.'
timeout 30s containerlab capture -t "$topology" --target r1:eth1 --duration 8s -w "$capture"
[[ -s $capture ]] || fail 'capture is missing or empty'
[[ $(tshark -n -r "$capture" -T fields -e frame.interface_name | sort -u) == r1:eth1 ]] ||
  fail 'unexpected capture interface'

printf 'frame,link_source,destination,hop_limit,router_id,area_id,instance,ipv6_payload,ospf_length,interface_id,hello_s,dead_s,peer\n' >"$hellos"
tshark -n -r "$capture" -Y 'ospf.version == 3 && ospf.msg == 1 && ipv6.nxt == 89 && ipv6.dst == ff02::5' \
  -T fields -E separator=, -E occurrence=f \
  -e frame.number -e ipv6.src -e ipv6.dst -e ipv6.hlim -e ospf.srcrouter \
  -e ospf.area_id -e ospf.instance_id -e ipv6.plen -e ospf.packet_length \
  -e ospf.hello.interface_id -e ospf.hello.hello_interval \
  -e ospf.hello.router_dead_interval -e ospf.hello.active_neighbor >>"$hellos"
tee -a "$evidence" <"$hellos"
awk -F, '
  $2 ~ /^fe[89ab]/ && $4 == 1 && $6 == "0.0.0.0" && $7 == 0 &&
  $8 == 40 && $9 == 40 && $10 + 0 > 0 && $11 == 2 && $12 == 8 {
    if ($5 == "198.51.100.1" && $13 == "198.51.100.2") from_r1 = 1
    if ($5 == "198.51.100.2" && $13 == "198.51.100.1") from_r2 = 1
  }
  END { exit !(from_r1 && from_r2) }
' "$hellos" || fail 'did not observe matching post-recovery OSPFv3 Hellos in both directions'

log 'Observed both link-local OSPFv3 Hellos with correct version, instance, timings and peer identity.'
destroy_lab 2>&1 | tee -a "$evidence"
deploy_started=false
assert_routers_absent
log 'Both routers removed. Adjacency, kernel forwarding and capture checks passed.'
mkdir -m 0755 -- "$output_dir"
install -m 0644 -- "$capture" "$evidence" "$hellos" "$output_dir"
sha256sum -- "$output_dir/ospfv3-link.pcapng" | tee "$output_dir/capture.sha256"
