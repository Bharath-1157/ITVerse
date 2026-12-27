from ipaddress import IPv4Address
import sys


def decode(frame):
    if len(frame) < 34 or frame[12:14] != b"\x08\x00":
        raise ValueError("not a complete Ethernet and IPv4 base header")
    datagram = frame[14:]
    version = datagram[0] >> 4
    header_size = (datagram[0] & 0x0F) * 4
    total = int.from_bytes(datagram[2:4], "big")
    if version != 4 or not 20 <= header_size <= total <= len(datagram):
        raise ValueError("invalid or truncated IP length")
    return (IPv4Address(datagram[12:16]), IPv4Address(datagram[16:20]),
            header_size, total, len(frame), datagram[9])


def main():
    try:
        raw = sys.stdin.buffer.read(4097)
        if len(raw) > 4096:
            raise ValueError("oversized input")
        frame = bytes.fromhex(raw.decode("ascii"))
        print("|".join(str(field) for field in decode(frame)))
    except ValueError:
        print("invalid Ethernet IPv4 frame", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
