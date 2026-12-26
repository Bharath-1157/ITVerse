#!/usr/bin/env bash
set -euo pipefail

if [[ "$(uname -s)" != Linux || "$EUID" -ne 0 ]]; then
  printf 'Run this lab as root in an isolated Linux VM with iproute2 and iputils.\n' >&2
  exit 1
fi
for program in ip bridge ping; do
  if ! command -v "$program" >/dev/null; then
    printf 'Missing required command: %s\n' "$program" >&2
    exit 1
  fi
done

prefix="itv-$BASHPID-$RANDOM"
switch="$prefix-sw"
host_a="$prefix-a"
host_b="$prefix-b"
host_c="$prefix-c"
created=()

cleanup() {
  for ((index=${#created[@]} - 1; index >= 0; index--)); do
    ip netns del "${created[index]}" || true
  done
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

make_namespace() {
  ip netns add "$1"
  created+=("$1")
  ip -n "$1" link set lo up
}

configure_port() {
  local host="$1" port="$2" vlan="$3" address="$4"
  ip -n "$host" link add eth1 type veth peer name "$port"
  ip -n "$host" link set "$port" netns "$switch"
  ip -n "$host" address add "$address/24" dev eth1
  ip -n "$host" link set eth1 up
  ip -n "$switch" link set "$port" master br0
  ip netns exec "$switch" bridge vlan add dev "$port" vid "$vlan" pvid untagged
  ip -n "$switch" link set "$port" up
}

ping_from_a() {
  ip netns exec "$host_a" ping -n -q -c 1 -W 2 "$1"
}

make_namespace "$switch"
make_namespace "$host_a"
make_namespace "$host_b"
make_namespace "$host_c"
ip -n "$switch" link add br0 type bridge vlan_filtering 1 vlan_default_pvid 0
ip -n "$switch" link set br0 up
configure_port "$host_a" p1 10 192.0.2.10
configure_port "$host_b" p2 10 192.0.2.11
configure_port "$host_c" p3 20 192.0.2.12

printf '\nInitial bridge VLAN membership\n'
ip netns exec "$switch" bridge vlan show
ping_from_a 192.0.2.11
printf 'PASS A reaches B on VLAN 10.\n'

if ping_from_a 192.0.2.12; then
  printf 'FAIL A unexpectedly reached C across VLANs.\n' >&2
  exit 1
fi
printf 'PASS VLAN 20 is isolated from VLAN 10.\n'

ip netns exec "$switch" bridge vlan del dev p3 vid 20
ip netns exec "$switch" bridge vlan add dev p3 vid 10 pvid untagged
ip -n "$host_a" neigh flush to 192.0.2.12 dev eth1
ping_from_a 192.0.2.12
printf 'PASS A now reaches C after p3 moves to VLAN 10.\n'

printf '\nBridge forwarding entries after the move\n'
ip netns exec "$switch" bridge fdb show br br0
