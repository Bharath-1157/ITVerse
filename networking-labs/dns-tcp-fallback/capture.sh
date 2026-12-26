#!/usr/bin/env bash
set -euo pipefail

lab_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
capture=${1:?usage: bash capture.sh OUTPUT.pcap}
if [[ -e $capture || -L $capture || ! -d $(dirname -- "$capture") ]]; then
  printf '%s\n' 'Choose a new output file in an existing directory.' >&2
  exit 1
fi
port=15353
capture_dir=$(mktemp -d)
capture_log=$capture_dir/tcpdump.log
raw_capture=$capture_dir/dns.pcap
capture_pid=
capture_options=()
if (( EUID == 0 )); then
  capture_options=(-Z root)
fi

cleanup() {
  if [[ -n $capture_pid ]]; then
    kill -INT "$capture_pid" 2>/dev/null || true
    wait "$capture_pid" 2>/dev/null || true
  fi
  rm -rf -- "$capture_dir"
}
trap cleanup EXIT

tcpdump --immediate-mode "${capture_options[@]}" -i lo -s 0 -U -w "$raw_capture" "port $port" 2>"$capture_log" &
capture_pid=$!
for _ in {1..40}; do
  if [[ $(<"$capture_log") == *"listening on "* ]]; then
    break
  fi
  kill -0 "$capture_pid" 2>/dev/null || break
  sleep 0.1
done
if [[ $(<"$capture_log") != *"listening on "* ]]; then
  cat "$capture_log" >&2
  exit 1
fi

normal=$(python3 -B "$lab_dir/lab.py" --port "$port")
sleep 1
kill -INT "$capture_pid"
wait "$capture_pid"
capture_pid=
printf '%s\n' "$normal"
[[ $normal == $'UDP bytes=29 tc=1 answers=0\nTCP length=45 stream_bytes=47 tc=0 answers=1 A=192.0.2.53' ]]

decode() {
  tshark -r "$raw_capture" -d "udp.port==$port,dns" -d "tcp.port==$port,dns" \
    -T fields -E occurrence=f "$@"
}

udp_response=$(decode -Y 'udp && dns.flags.response == 1 && dns.flags.truncated == 1' \
  -e dns.id -e dns.qry.name -e dns.count.answers -e udp.length)
tcp_response=$(decode -Y 'tcp && dns.flags.response == 1 && dns.flags.truncated == 0' \
  -e dns.id -e dns.length -e dns.count.answers -e dns.a)
[[ $udp_response == $'0xb123\tlab.example\t0\t37' ]] || { printf 'Unexpected UDP fields: %s\n' "$udp_response" >&2; exit 1; }
[[ $tcp_response == $'0xb123\t45\t1\t192.0.2.53' ]] || { printf 'Unexpected TCP fields: %s\n' "$tcp_response" >&2; exit 1; }
printf 'TShark verified the UDP TC bit, the TCP length prefix, and the A answer.\n'

short=$(python3 -B "$lab_dir/lab.py" --short-stream)
printf '%s\n' "$short"
[[ $short == $'UDP bytes=29 tc=1 answers=0\nTCP incomplete: expected 45 bytes, received 44' ]]
install_options=(-m 0600)
if (( EUID == 0 )) && [[ -n ${SUDO_UID:-} && -n ${SUDO_GID:-} ]]; then
  install_options+=(-o "$SUDO_UID" -g "$SUDO_GID")
fi
install "${install_options[@]}" -- "$raw_capture" "$capture"
