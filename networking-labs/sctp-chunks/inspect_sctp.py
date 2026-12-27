"""Inspect fixed, synthetic SCTP bytes without opening sockets."""

import argparse
from struct import unpack_from


PACKET = bytes.fromhex(
    "c3 50 c3 51 55 66 77 88 c3 26 cf 46"
    "00 03 00 13 00 00 01 f4 00 00 00 00 00 00 00 00 6f 6e 65 00"
    "00 03 00 11 00 00 01 f5 00 01 00 00 00 00 00 00 58 00 00 00"
)
COMMON_HEADER_BYTES = 12
CHUNK_HEADER_BYTES = 4
DATA_HEADER_BYTES = 16


def crc32c(data):
    crc = 0xFFFFFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            mask = 0x82F63B78 if crc & 1 else 0
            crc = (crc >> 1) ^ mask
    return crc ^ 0xFFFFFFFF


def describe_packet(packet):
    if len(packet) < COMMON_HEADER_BYTES + CHUNK_HEADER_BYTES:
        raise ValueError("expected a 12-byte common header and at least one chunk header")

    source, destination, tag = unpack_from("!HHI", packet)
    lines = [f"SCTP {source} -> {destination}, tag 0x{tag:08x}, {len(packet)} bytes"]
    offset = COMMON_HEADER_BYTES
    while offset < len(packet):
        remaining = len(packet) - offset
        if remaining < CHUNK_HEADER_BYTES:
            raise ValueError(f"offset {offset}: incomplete chunk header")
        chunk_type, flags, length = unpack_from("!BBH", packet, offset)
        if length < CHUNK_HEADER_BYTES:
            raise ValueError(f"offset {offset}: chunk length is smaller than its header")
        if length > remaining:
            raise ValueError(f"offset {offset}: chunk declares {length} bytes; {remaining} available")

        padding = (-length) % 4
        end = offset + length
        next_offset = end + padding
        if next_offset > len(packet):
            raise ValueError(f"offset {offset}: incomplete chunk padding")

        if chunk_type == 0:
            if length <= DATA_HEADER_BYTES:
                raise ValueError(f"offset {offset}: DATA needs at least one user byte")
            tsn, stream, sequence, ppid = unpack_from("!IHHI", packet, offset + CHUNK_HEADER_BYTES)
            payload = packet[offset + DATA_HEADER_BYTES:end]
            lines.append(
                f"offset {offset}: DATA flags=0x{flags:02x} length={length} padding={padding} "
                f"TSN={tsn} stream={stream} SSN={sequence} PPID={ppid} user={payload.hex(' ')}"
            )
        else:
            lines.append(f"offset {offset}: type={chunk_type} length={length} padding={padding}")
        offset = next_offset

    # The diagnostic keeps structural and integrity failures separate.
    with_zero_checksum = packet[:8] + bytes(4) + packet[12:]
    expected = crc32c(with_zero_checksum).to_bytes(4, "little")
    if packet[8:12] != expected:
        raise ValueError("CRC32C does not match the synthetic packet")
    return lines + ["CRC32C matches"]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--truncated", action="store_true", help="model a capture cut at byte 45")
    args = parser.parse_args()
    packet = PACKET[:45] if args.truncated else PACKET
    try:
        lines = describe_packet(packet)
    except ValueError as error:
        parser.exit(1, f"Unable to decode: {error}\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
