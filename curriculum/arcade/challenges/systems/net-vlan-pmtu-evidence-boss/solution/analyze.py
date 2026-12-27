from dataclasses import dataclass
import sys


def u16(pair):
    return int.from_bytes(pair, "big")


@dataclass(frozen=True)
class Packet:
    raw: bytes
    header_size: int
    total: int

    @property
    def endpoints(self):
        return self.raw[12:20]

    @property
    def identity(self):
        return self.endpoints, self.raw[4:6], self.raw[9]

    @property
    def payload(self):
        return self.raw[self.header_size:self.total]

    @property
    def ttl(self):
        return self.raw[8]

    @property
    def flags_offset(self):
        return u16(self.raw[6:8])


def read_ipv4(data, *, partial=False):
    if len(data) < 20 or data[0] >> 4 != 4:
        raise ValueError("missing IPv4 header")
    header = (data[0] & 0x0F) * 4
    total = u16(data[2:4])
    if not 20 <= header <= total or len(data) < header or (not partial and len(data) < total):
        raise ValueError("invalid or truncated IPv4 packet")
    packet = Packet(data[:total], header, total)
    if packet.raw[9] != 1 or packet.flags_offset & 0x3FFF or len(packet.payload) < 8:
        raise ValueError("requires a complete ICMP header and an unfragmented datagram")
    return packet


def read_tagged(frame):
    if len(frame) < 18 or frame[12:14] != b"\x81\x00" or frame[16:18] != b"\x08\x00":
        raise ValueError("requires one 802.1Q C-tag with IPv4")
    vlan = u16(frame[14:16]) & 0x0FFF
    if vlan in (0, 4095):
        raise ValueError("expected a VLAN identifier")
    return vlan, frame[:12], read_ipv4(frame[18:])


def classify(first, second):
    vlan_in, mac_in, ingress = read_tagged(first)
    vlan_out, mac_out, other = read_tagged(second)
    icmp_in = ingress.payload
    icmp_out = other.payload
    if icmp_in[:2] != b"\x08\x00":
        raise ValueError("first frame must be the original ICMP Echo Request")
    forwarded = (vlan_in != vlan_out and mac_in[:6] != mac_out[:6] and mac_in[6:] != mac_out[6:]
                 and ingress.identity == other.identity and other.ttl > 0 and ingress.ttl == other.ttl + 1
                 and ingress.total == other.total and icmp_in == icmp_out)
    if forwarded:
        return f"forwarded|{vlan_in}|{vlan_out}|{ingress.ttl}|{other.ttl}|{ingress.total}"
    if vlan_in == vlan_out and icmp_out[:2] == b"\x03\x04" and other.endpoints[4:] == ingress.endpoints[:4]:
        mtu = u16(icmp_out[6:8])
        quoted = read_ipv4(icmp_out[8:], partial=True)
        if (quoted.identity == ingress.identity and quoted.total == ingress.total
                and quoted.payload[:8] == icmp_in[:8] and ingress.flags_offset & 0x4000
                and 68 <= mtu < ingress.total):
            return f"pmtu|{vlan_in}|{ingress.total}|{mtu}"
    raise ValueError("insufficient matching evidence")


def main():
    try:
        raw = sys.stdin.buffer.read(8193)
        if len(raw) > 8192:
            raise ValueError("oversized input")
        first, second = raw.decode("ascii").splitlines()
        print(classify(bytes.fromhex(first), bytes.fromhex(second)))
    except ValueError:
        print("invalid or unrelated evidence", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
