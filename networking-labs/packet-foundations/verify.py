"""Check the packet-foundations capture using read-only TShark filters."""
import argparse
import subprocess

CLIENT = "192.0.2.10"
SERVER = "192.0.2.11"
CLIENT_V6 = "2001:db8:1::10"
SERVER_V6 = "2001:db8:1::11"
CLIENT_MAC = "02:00:00:00:00:0a"
SERVER_MAC = "02:00:00:00:00:0b"


def decode(capture, expression, fields=()):
    command = [
        "tshark", "-n", "-r", str(capture),
        "-d", "tcp.port==8080,http",
        "-o", "tcp.relative_sequence_numbers:TRUE",
        "-Y", expression, "-T", "fields", "-e", "frame.number",
    ]
    for name in fields:
        command.extend(("-e", name))
    result = subprocess.run(command, capture_output=True, text=True, timeout=20)
    if result.returncode:
        raise RuntimeError(f"TShark could not decode {expression}: {result.stderr.strip()}")
    return [line.split("\t") for line in result.stdout.splitlines()]


def require(capture, label, expression, fields=()):
    rows = decode(capture, expression, fields)
    if not rows:
        raise ValueError(f"{label}: no frames matched {expression}")
    return rows[0]


def verify(capture):
    arp_request = require(
        capture, "ARP request",
        f"arp.opcode == 1 && eth.src == {CLIENT_MAC} && "
        f"arp.src.proto_ipv4 == {CLIENT} && arp.dst.proto_ipv4 == {SERVER}",
    )
    arp_reply = require(
        capture, "ARP reply",
        f"arp.opcode == 2 && eth.src == {SERVER_MAC} && "
        f"arp.src.proto_ipv4 == {SERVER} && arp.dst.proto_ipv4 == {CLIENT}",
    )
    icmp_request = require(capture, "ICMPv4 Echo Request", f"icmp.type == 8 && ip.src == {CLIENT} && ip.dst == {SERVER}")
    icmp_reply = require(capture, "ICMPv4 Echo Reply", f"icmp.type == 0 && ip.src == {SERVER} && ip.dst == {CLIENT}")
    if not int(arp_request[0]) < int(arp_reply[0]) < int(icmp_request[0]) < int(icmp_reply[0]):
        raise ValueError("The initial ARP exchange must precede ICMPv4")
    print(f"PASS ARP request/reply and ICMPv4 request/reply, frames {arp_request[0]}, {arp_reply[0]}, {icmp_request[0]}, {icmp_reply[0]}")

    nd_sol = require(
        capture, "IPv6 Neighbor Solicitation",
        f"icmpv6.type == 135 && eth.src == {CLIENT_MAC} && icmpv6.nd.ns.target_address == {SERVER_V6}",
    )
    nd_adv = require(
        capture, "IPv6 Neighbor Advertisement",
        f"icmpv6.type == 136 && eth.src == {SERVER_MAC} && icmpv6.nd.na.target_address == {SERVER_V6}",
    )
    icmp6_request = require(capture, "ICMPv6 Echo Request", f"icmpv6.type == 128 && ipv6.src == {CLIENT_V6} && ipv6.dst == {SERVER_V6}")
    icmp6_reply = require(capture, "ICMPv6 Echo Reply", f"icmpv6.type == 129 && ipv6.src == {SERVER_V6} && ipv6.dst == {CLIENT_V6}")
    if not int(nd_sol[0]) < int(nd_adv[0]) < int(icmp6_request[0]) < int(icmp6_reply[0]):
        raise ValueError("IPv6 neighbor resolution must precede the ICMPv6 echo")
    print(f"PASS IPv6 neighbor resolution and echo, frames {nd_sol[0]}, {nd_adv[0]}, {icmp6_request[0]}, {icmp6_reply[0]}")

    http_request = require(
        capture, "HTTP request",
        f'http.request.method == "GET" && http.request.uri == "/status" && ip.src == {CLIENT} && ip.dst == {SERVER}',
        ("tcp.stream",),
    )
    stream_id = int(http_request[1])
    stream = f"tcp.stream == {stream_id}"
    syn = require(capture, "TCP SYN", f"{stream} && ip.src == {CLIENT} && tcp.flags.syn == 1 && tcp.flags.ack == 0")
    syn_ack = require(capture, "TCP SYN/ACK", f"{stream} && ip.src == {SERVER} && tcp.flags.syn == 1 && tcp.flags.ack == 1")
    ack_candidates = decode(
        capture,
        f"{stream} && ip.src == {CLIENT} && tcp.flags.ack == 1 && tcp.flags.syn == 0 && "
        "tcp.flags.fin == 0 && tcp.flags.reset == 0 && tcp.seq == 1 && tcp.ack == 1 && tcp.len == 0",
    )
    acks_before_get = [row for row in ack_candidates if int(syn_ack[0]) < int(row[0]) < int(http_request[0])]
    http_response = require(capture, "HTTP 200", f"{stream} && ip.src == {SERVER} && http.response.code == 200")
    fin = require(capture, "TCP FIN", f"{stream} && tcp.flags.fin == 1 && frame.number >= {int(http_response[0])}")
    if not acks_before_get or not int(syn[0]) < int(syn_ack[0]) < int(http_request[0]) < int(http_response[0]) <= int(fin[0]):
        raise ValueError("TCP handshake, HTTP response, and connection closure did not appear in order")
    print(f"PASS TCP handshake, HTTP GET/200, and FIN on stream {stream_id}, frames "
          f"{syn[0]}, {syn_ack[0]}, {acks_before_get[0][0]}, {http_request[0]}, {http_response[0]}, {fin[0]}")

    dns_question = require(
        capture, "DNS A query",
        f'dns.flags.response == 0 && dns.qry.name == "itverse.test" && dns.qry.type == 1 && '
        f"ip.src == {CLIENT} && udp.dstport == 53",
        ("dns.id",),
    )
    dns_answer = require(
        capture, "DNS A response",
        f"dns.flags.response == 1 && dns.flags.rcode == 0 && dns.a == {SERVER} && "
        f"ip.src == {SERVER} && udp.srcport == 53",
        ("dns.id",),
    )
    if dns_question[1] != dns_answer[1] or not int(dns_question[0]) < int(dns_answer[0]):
        raise ValueError("DNS response did not match the query transaction ID")
    print(f"PASS DNS query/answer for itverse.test, frames {dns_question[0]}, {dns_answer[0]}")

    reset = require(
        capture, "TCP reset after intentional listener stop",
        f"tcp.stream != {stream_id} && ip.src == {SERVER} && tcp.srcport == 8080 && "
        f"tcp.flags.reset == 1 && frame.number > {int(dns_answer[0])}",
    )
    after_reset = require(
        capture, "IP still reachable after listener stop",
        f"icmp.type == 0 && ip.src == {SERVER} && ip.dst == {CLIENT} && frame.number > {int(reset[0])}",
    )
    print(f"PASS closed listener returns TCP RST while IPv4 remains reachable, frames {reset[0]}, {after_reset[0]}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("capture", help="PCAP produced by lab.sh")
    arguments = parser.parse_args()
    try:
        verify(arguments.capture)
    except (ValueError, OSError, RuntimeError, subprocess.TimeoutExpired) as exc:
        parser.exit(1, f"Capture verification failed: {exc}\n")
