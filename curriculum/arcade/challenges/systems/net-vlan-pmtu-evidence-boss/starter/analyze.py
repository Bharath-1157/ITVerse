from dataclasses import dataclass
import sys


@dataclass(frozen=True)
class Packet:
    raw: bytes
    header_size: int
    total: int

    @property
    def payload(self):
        return self.raw[self.header_size:self.total]


def read_ipv4(data, *, partial=False):
    # TODO: check IPv4 version, header length, and declared datagram length.
    # An ICMP quotation may contain only part of the original payload.
    raise ValueError("unfinished IPv4 parser")


def read_tagged(frame):
    # TODO: validate one 802.1Q C-tag and extract the VLAN ID and IPv4 payload.
    raise ValueError("unfinished Ethernet parser")


def classify(first, second):
    # TODO: compare an Echo Request with its forwarded copy or matching ICMP quote.
    # Derive output from the packet fields, then reject contradictory pairs.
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
