"""Independently verify the baseline, VNI mismatch, and recovery capture."""

import subprocess
import sys


def decode(capture, expression, fields):
    command = ["tshark", "-n", "-r", capture, "-Y", expression,
               "-T", "fields", "-E", "occurrence=a", "-E", "aggregator=,"]
    for field in fields:
        command.extend(["-e", field])
    result = subprocess.run(command, check=True, capture_output=True, text=True)
    return [tuple(line.split("\t")) for line in result.stdout.splitlines()]


def tunnel_echoes(capture):
    return decode(
        capture, "vxlan && icmp",
        ["frame.number", "eth.src", "eth.dst", "ip.src", "ip.dst", "ip.len",
         "udp.dstport", "udp.length", "vxlan.vni", "vxlan.flags", "icmp.type", "frame.len"],
    )


def expect_tunnel(rows, *, direction, vni, inner_length, reply):
    overlay_a, overlay_b = "198.51.100.10", "198.51.100.20"
    underlay_a, underlay_b = "192.0.2.1", "192.0.2.2"
    mac_a, mac_b = "02:00:00:00:00:10", "02:00:00:00:00:20"
    if direction == "a-to-b":
        source = (underlay_a, overlay_a, mac_a)
        target = (underlay_b, overlay_b, mac_b)
    else:
        source = (underlay_b, overlay_b, mac_b)
        target = (underlay_a, overlay_a, mac_a)

    matching = [
        row for row in rows
        if row[3] == ",".join(source[:2]) and row[4] == ",".join(target[:2])
        and row[5].split(",")[-1] == str(inner_length)
        and row[8] == str(vni) and row[10] == ("0" if reply else "8")
    ]
    if not matching:
        raise AssertionError(f"Missing {direction} VNI {vni} IP length {inner_length} reply={reply}")
    for frame, mac_source, mac_target, _, _, lengths, port, udp_length, _, flags, _, frame_len in matching:
        assert mac_source.split(",")[-1] == source[2], matching
        assert mac_target.split(",")[-1] == target[2], matching
        assert lengths == f"{inner_length + 50},{inner_length}", matching
        assert (port, int(udp_length), int(flags, 0), int(frame_len)) == (
            "4789", inner_length + 30, 0x0800, inner_length + 64,
        ), matching
        print(f"PASS frame {frame}: {direction}, VNI {vni} with I flag, inner IP {inner_length}, "
              f"outer IP {inner_length + 50}, captured Ethernet {frame_len}")
    return sorted(int(row[0]) for row in matching)


def check(capture):
    arp = decode(capture, "vxlan.vni == 1000 && arp", ["arp.opcode", "arp.src.proto_ipv4", "arp.dst.proto_ipv4"])
    assert ("1", "198.51.100.10", "198.51.100.20") in arp, arp
    assert ("2", "198.51.100.20", "198.51.100.10") in arp, arp
    print("PASS VXLAN VNI 1000 carries tenant ARP request and reply")
    rows = tunnel_echoes(capture)
    baseline = expect_tunnel(rows, direction="b-to-a", vni=1000, inner_length=84, reply=True)
    expect_tunnel(rows, direction="a-to-b", vni=1000, inner_length=1500, reply=False)
    large = expect_tunnel(rows, direction="b-to-a", vni=1000, inner_length=1500, reply=True)
    control = decode(
        capture, "!vxlan && icmp.type == 0 && ip.src == 192.0.2.2 && ip.dst == 192.0.2.1 && ip.len == 108",
        ["frame.number", "frame.len"],
    )
    assert control and all(size == "122" for _, size in control), control
    control_frames = sorted(int(frame) for frame, _ in control)
    print(f"PASS frame {control_frames[0]}: underlay echo reply during the overlay mismatch")
    failure_a = expect_tunnel(rows, direction="a-to-b", vni=1000, inner_length=96, reply=False)
    failure_b = expect_tunnel(rows, direction="b-to-a", vni=1001, inner_length=100, reply=False)
    assert not any(row[5].split(",")[-1] in {"96", "100"} and row[10] == "0" for row in rows), rows
    recovery = expect_tunnel(rows, direction="b-to-a", vni=1000, inner_length=112, reply=True)
    assert max(baseline + large) < min(control_frames) <= max(control_frames) < min(failure_a)
    assert max(failure_a) < min(failure_b) <= max(failure_b) < min(recovery)
    print("PASS baseline, underlay control, both VNI-mismatched requests without replies, and restored overlay are ordered")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 verify.py <capture.pcap>")
    check(sys.argv[1])
