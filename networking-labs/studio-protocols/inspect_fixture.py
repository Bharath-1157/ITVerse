"""Read fixed teaching bytes from memory. This worksheet opens no network connection."""

import argparse
from ipaddress import IPv4Address
from struct import unpack


WEBSOCKET_TEXT = bytes.fromhex("81 02 6f 6b")
WEBSOCKET_PING = bytes.fromhex("89 01 3f")
# An isolated LCP packet, beginning at Code. It omits the enclosing PPP fields and FCS.
LCP_REQUEST = bytes.fromhex("01 07 00 08 01 04 05 dc")
# A single RIPv2 Response entry. It omits IP and UDP headers.
RIP_ROUTE = bytes.fromhex("02 02 00 00 00 02 00 00 cb 00 71 00 ff ff ff 00 00 00 00 00 00 00 00 02")
RIP_WITHDRAWAL = RIP_ROUTE[:-1] + bytes([16])


def describe_server_frame(frame):
    """Inspect one complete, short, unmasked text or Ping fixture."""
    if len(frame) < 2:
        raise ValueError("frame has no complete two-byte base header")
    first, count = frame[:2]
    if first not in (0x81, 0x89) or count > 125:
        raise ValueError("worksheet accepts only unextended server text or Ping")
    if len(frame) != 2 + count:
        raise ValueError("frame length differs from its payload count")
    opcode = "text" if first == 0x81 else "ping"
    return f"WebSocket FIN=1 opcode={opcode} MASK=0 length={count} data={frame[2:].decode('ascii')!r}"


def describe_lcp(packet):
    """Inspect a Configure-Request containing one MRU option."""
    if len(packet) != 8:
        raise ValueError("worksheet expects an eight-byte LCP packet")
    code, identifier, length, option, option_size, mru = unpack("!BBHBBH", packet)
    if (code, length, option, option_size) != (1, len(packet), 1, 4):
        raise ValueError("packet is not the expected MRU request")
    return f"LCP Configure-Request id={identifier} length={length} MRU={mru}"


def describe_rip(message, incoming_cost=1):
    """Inspect a single RIPv2 entry and apply the received metric rule."""
    if len(message) != 24:
        raise ValueError("worksheet expects one 20-byte route and a four-byte header")
    command, version, reserved, afi, tag, address, mask, next_hop, metric = unpack("!BBHHHIIII", message)
    if (command, version, reserved, afi) != (2, 2, 0, 2) or not 1 <= metric <= 16:
        raise ValueError("invalid RIPv2 response entry")
    if not 1 <= incoming_cost <= 15:
        raise ValueError("incoming link cost must be in 1–15")
    installed = min(metric + incoming_cost, 16)
    route = "unusable" if installed == 16 else str(installed)
    return (
        f"RIPv2 {IPv4Address(address)} mask={IPv4Address(mask)} "
        f"next-hop={IPv4Address(next_hop)} tag={tag} advertised={metric} local={route}"
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fixture", choices=["websocket", "ppp", "rip"])
    choice = parser.parse_args().fixture
    if choice == "websocket":
        print(describe_server_frame(WEBSOCKET_TEXT))
        print(describe_server_frame(WEBSOCKET_PING))
    elif choice == "ppp":
        print(describe_lcp(LCP_REQUEST))
    else:
        print(describe_rip(RIP_ROUTE))
        print(describe_rip(RIP_WITHDRAWAL))


if __name__ == "__main__":
    main()
