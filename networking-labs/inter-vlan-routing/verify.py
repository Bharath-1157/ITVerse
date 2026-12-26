"""Verify observable routing, VLAN tagging, and MTU behavior in the trunk trace."""

import subprocess
import sys


def frames(capture, packet_filter, fields):
    command = ["tshark", "-n", "-r", capture, "-Y", packet_filter, "-T", "fields"]
    for field in fields:
        command.extend(["-e", field])
    result = subprocess.run(command, check=True, capture_output=True, text=True)
    return [tuple(line.split("\t")) for line in result.stdout.splitlines()]


def assert_routed(capture, destination, length):
    rows = frames(
        capture, f"icmp.type == 8 && ip.dst == {destination} && ip.len == {length}",
        ["vlan.id", "ip.ttl", "icmp.ident", "icmp.seq", "frame.len"],
    )
    forwards = {(identifier, sequence, size) for vlan, ttl, identifier, sequence, size in rows
                if vlan == "20" and ttl == "63"}
    assert any(vlan == "10" and ttl == "64" and (identifier, sequence, size) in forwards
               and int(size) == length + 18 for vlan, ttl, identifier, sequence, size in rows), rows
    print(f"PASS {destination}: VLAN 10 TTL 64 and VLAN 20 TTL 63, IP {length}, captured {length + 18}")


def verify(capture):
    arp = frames(capture, "arp", ["vlan.id", "arp.opcode"])
    assert {("10", "1"), ("10", "2"), ("20", "1"), ("20", "2")}.issubset(arp), arp
    print("PASS ARP requests and replies occur independently within both VLANs")
    assert_routed(capture, "198.51.100.20", 84)
    assert_routed(capture, "203.0.113.77", 84)
    assert_routed(capture, "198.51.100.20", 1200)
    feedback = frames(
        capture, "icmp.type == 3 && icmp.code == 4 && icmp.mtu == 1200",
        ["vlan.id", "frame.number", "icmp.mtu"],
    )
    assert any(vlan == "10" and mtu == "1200" for vlan, _, mtu in feedback), feedback
    print("PASS router returns ICMP Type 3 Code 4 to VLAN 10 and advertises MTU 1200")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 verify.py <capture.pcap>")
    verify(sys.argv[1])
