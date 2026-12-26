"""Check MSS, repeated sequence space, Wireshark analysis, and recovery."""

import subprocess
import sys


def values(capture, display_filter, *fields):
    command = ["tshark", "-n", "-r", capture, "-Y", display_filter, "-T", "fields"]
    for field in fields:
        command.extend(("-e", field))
    result = subprocess.run(command, capture_output=True, check=True, text=True)
    return [tuple(row.split("\t")) for row in result.stdout.splitlines()]


capture = sys.argv[1]
handshake = values(capture, "tcp.flags.syn == 1", "ip.src", "tcp.options.mss_val", "tcp.hdr_len")
assert {address for address, mss, header in handshake if mss == "1460" and int(header) > 20} == {
    "192.0.2.10", "198.51.100.20"
}, handshake
sent = values(capture, "tcp.dstport == 8080 && tcp.len > 0", "frame.number", "tcp.seq", "tcp.len")
assert len(sent) >= 3 and len({row[1:] for row in sent}) == 1 and sent[0][2] == "21", sent
retransmits = values(capture, "tcp.analysis.retransmission && tcp.dstport == 8080", "frame.number")
assert retransmits and all(int(frame) > int(sent[0][0]) for frame, in retransmits), retransmits
response = values(capture, "tcp.srcport == 8080 && tcp.len == 3", "frame.number", "tcp.ack")
assert any(int(frame) > int(sent[-1][0]) and int(ack) == int(sent[0][1]) + 21
           for frame, ack in response), response
print("PASS both SYN headers advertise MSS 1460 and include TCP options")
print("PASS 21 bytes are sent multiple times at the same sequence number")
print("PASS Wireshark marks retransmission and the response acknowledges all 21 bytes")
