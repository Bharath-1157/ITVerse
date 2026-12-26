#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

fail() {
  printf 'OSPF lab validation failed: %s\n' "$*" >&2
  exit 1
}

[[ $# == 1 ]] || fail "usage: sudo bash $0 NEW_EVIDENCE_DIRECTORY"
[[ $EUID == 0 && $(uname -s) == Linux ]] || fail 'run as root on a Linux Docker host'
for tool in containerlab docker ip nsenter timeout tshark; do
  command -v "$tool" >/dev/null || fail "required command missing: $tool"
done

lab_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
output_dir="$(realpath -m -- "$1")"
[[ ! -e "$output_dir" ]] || fail "evidence directory already exists: $output_dir"

r1=clab-itverse-ospf-r1
r2=clab-itverse-ospf-r2

assert_routers_absent() {
  local names router
  names="$(timeout 15s docker container ls -a --format '{{.Names}}')" ||
    fail 'could not list Docker containers'
  for router in "$r1" "$r2"; do
    if grep -Fxq "$router" <<<"$names"; then
      fail "a container named $router already exists"
    fi
  done
}

assert_routers_absent

stage="$(mktemp -d)"
topology="$stage/ospf.clab.yml"
evidence="$stage/validation.txt"
capture="$stage/ospf-link.pcapng"
hellos="$stage/hello-packets.csv"
deploy_started=false

destroy_lab() {
  timeout 90s containerlab destroy -t "$topology" --cleanup
}

cleanup() {
  local status=$?
  if "$deploy_started" && ! destroy_lab; then
    printf 'Cleanup failed for %s. The staged topology is still available.\n' "$topology" >&2
    exit 1
  fi
  rm -rf -- "$stage"
  exit "$status"
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
cp -- "$lab_dir/ospf.clab.yml" "$lab_dir/r1.conf" "$lab_dir/r2.conf" "$stage/"

log() {
  printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" | tee -a "$evidence"
}

frr() {
  local router=$1
  shift
  timeout 10s docker exec "$router" vtysh "$@"
}

log 'Deploying the private two-router topology.'
deploy_started=true
timeout 180s containerlab deploy -t "$topology" 2>&1 | tee -a "$evidence"
{
  containerlab version
  tshark --version 2>/dev/null | sed -n '1p'
  uname -sr
  for router in "$r1" "$r2"; do
    network_mode="$(docker inspect -f '{{.HostConfig.NetworkMode}}' "$router")"
    published_ports="$(docker inspect -f '{{len .NetworkSettings.Ports}}' "$router")"
    [[ $network_mode == none && $published_ports == 0 ]] || fail "$router is not isolated"
    docker inspect -f '{{.Name}} image={{.Config.Image}} id={{.Image}} network={{.HostConfig.NetworkMode}} ports={{len .NetworkSettings.Ports}}' "$router"
  done
} >>"$evidence"

router_pid() {
  local pid
  pid="$(timeout 10s docker inspect -f '{{.State.Pid}}' "$1")" || return 1
  [[ $pid =~ ^[1-9][0-9]*$ ]] || return 1
  printf '%s\n' "$pid"
}

check_router() {
  local phase=$1 router=$2 local_id=$3 peer=$4 next_hop=$5
  local prefix="$peer/32" process neighbors routes pid kernel_route
  process="$(frr "$router" -c 'show ip ospf' 2>&1)" || { printf '%s\n' "$process"; return 1; }
  neighbors="$(frr "$router" -c 'show ip ospf neighbor' 2>&1)" || { printf '%s\n' "$neighbors"; return 1; }
  routes="$(frr "$router" -c 'show ip route ospf' 2>&1)" || { printf '%s\n' "$routes"; return 1; }
  pid="$(router_pid "$router")" || return 1
  kernel_route="$(nsenter -t "$pid" -n ip -4 route show exact "$prefix" 2>&1)" || return 1

  printf '\n%s %s\n%s\n%s\n%s\nLinux route to %s\n%s\n' \
    "$router" "$phase" "$process" "$neighbors" "$routes" "$prefix" "${kernel_route:-(absent)}"
  grep -Fqx " OSPF Routing Process, Router ID: $local_id" <<<"$process" ||
    grep -Fqx "OSPF Routing Process, Router ID: $local_id" <<<"$process" || return 1

  if [[ $phase == down ]]; then
    [[ -z $kernel_route ]] || return 1
    awk -v peer="$peer" '$1 == peer { seen = 1 } END { exit seen }' <<<"$neighbors" &&
      awk -v prefix="$prefix" '$2 == prefix { seen = 1 } END { exit seen }' <<<"$routes"
  else
    awk -v peer="$peer" '$1 == peer && $3 ~ /^Full(\/|$)/ { found = 1 } END { exit !found }' <<<"$neighbors" &&
      awk -v prefix="$prefix" -v hop="$next_hop" \
        '$1 == "O>*" && $2 == prefix && index($0, " via " hop ", eth1") { found = 1 } END { exit !found }' <<<"$routes" &&
      grep -Fq "via $next_hop dev eth1 " <<<"$kernel_route "
  fi
}

await_phase() {
  local phase=$1 r1_status r2_status r1_output r2_output deadline=$((SECONDS + 75))
  while :; do
    r1_status=0
    r2_status=0
    r1_output="$(check_router "$phase" "$r1" 198.51.100.1 198.51.100.2 192.0.2.2)" || r1_status=$?
    r2_output="$(check_router "$phase" "$r2" 198.51.100.2 198.51.100.1 192.0.2.1)" || r2_status=$?
    if [[ $r1_status == 0 && $r2_status == 0 ]]; then
      printf '%s\n%s\n' "$r1_output" "$r2_output" | tee -a "$evidence"
      log "Both routers verified for phase $phase."
      return
    fi
    if (( SECONDS >= deadline )); then
      printf '%s\n%s\n' "$r1_output" "$r2_output" >&2
      fail "both routers did not reach phase $phase"
    fi
    sleep 2
  done
}

await_phase initial
frr "$r1" -c 'show version' >>"$evidence"
frr "$r2" -c 'show version' >>"$evidence"
r1_pid="$(router_pid "$r1")"
log 'Taking r1 eth1 down.'
nsenter -t "$r1_pid" -n ip link set dev eth1 down
await_phase down
log 'Bringing r1 eth1 back up.'
nsenter -t "$r1_pid" -n ip link set dev eth1 up
await_phase recovered

log 'Capturing 13 seconds of live traffic on r1:eth1.'
timeout 35s containerlab capture -t "$topology" --target r1:eth1 --duration 13s -w "$capture"
[[ -s $capture ]] || fail 'capture is missing or empty'
interfaces="$(tshark -n -r "$capture" -T fields -e frame.interface_name | sort -u)"
[[ $interfaces == r1:eth1 ]] || fail "unexpected capture interfaces: $interfaces"

printf 'interface,link_source,router_id,area_id\n' >"$hellos"
tshark -n -r "$capture" -Y 'ospf.version == 2 && ospf.msg == 1 && ip.dst == 224.0.0.5' \
  -T fields -E separator=, -E occurrence=f \
  -e frame.interface_name -e ip.src -e ospf.srcrouter -e ospf.area_id >>"$hellos"
tee -a "$evidence" <"$hellos"
grep -Fxq 'r1:eth1,192.0.2.1,198.51.100.1,0.0.0.0' "$hellos" || fail 'missing r1 OSPFv2 Hello in area 0'
grep -Fxq 'r1:eth1,192.0.2.2,198.51.100.2,0.0.0.0' "$hellos" || fail 'missing r2 OSPFv2 Hello in area 0'
log 'Observed both expected OSPFv2 Hellos in area 0.'

destroy_lab 2>&1 | tee -a "$evidence"
deploy_started=false
assert_routers_absent
log 'Removed both lab routers. All checks passed.'
mkdir -m 0755 -- "$output_dir"
install -m 0644 -- "$capture" "$evidence" "$hellos" "$output_dir"
