from ipaddress import IPv4Address
import sys


def decode(frame):
    # TODO: validate Ethernet and IPv4, then return the six output fields.
    raise ValueError("unfinished decoder")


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
