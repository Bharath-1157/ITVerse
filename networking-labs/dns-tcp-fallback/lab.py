#!/usr/bin/env python3
"""Run an RFC 1035 DNS truncation and TCP retry exchange on IPv4 loopback."""

from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
import socket
import struct

HOST = "127.0.0.1"
TIMEOUT = 5
HEADER = struct.Struct("!6H")
RR_FIXED = struct.Struct("!HHIH")
TRANSACTION = 0xB123
QR = 0x8000
AA = 0x0400
TC = 0x0200
RD = 0x0100
QUESTION = b"\x03lab\x07example\x00" + struct.pack("!HH", 1, 1)
QUERY = HEADER.pack(TRANSACTION, RD, 1, 0, 0, 0) + QUESTION
ADDRESS = "192.0.2.53"


def read_exact(connection, size):
    received = bytearray()
    while len(received) < size:
        chunk = connection.recv(size - len(received))
        if not chunk:
            raise EOFError(f"expected {size} bytes, received {len(received)}")
        received.extend(chunk)
    return bytes(received)


def read_stream_message(connection):
    size, = struct.unpack("!H", read_exact(connection, 2))
    if not HEADER.size <= size <= 4096:
        raise ValueError(f"DNS message length outside this lab's range: {size}")
    return read_exact(connection, size)


def serve_once(udp, listener, short_stream):
    request, peer = udp.recvfrom(4096)
    if request != QUERY:
        raise ValueError("unexpected UDP query")
    udp.sendto(HEADER.pack(TRANSACTION, QR | AA | TC | RD, 1, 0, 0, 0) + QUESTION, peer)

    connection, _ = listener.accept()
    with connection:
        connection.settimeout(TIMEOUT)
        if read_stream_message(connection) != QUERY:
            raise ValueError("unexpected TCP retry")
        # c00c references the question name at offset 12. TTL is 60 seconds.
        answer = b"\xc0\x0c" + RR_FIXED.pack(1, 1, 60, 4) + socket.inet_aton(ADDRESS)
        message = HEADER.pack(TRANSACTION, QR | AA | RD, 1, 1, 0, 0) + QUESTION + answer
        payload = message[:-1] if short_stream else message
        connection.sendall(struct.pack("!H", len(message)) + payload)


def validate_reply(message):
    if len(message) < HEADER.size + len(QUESTION):
        raise ValueError("DNS response is shorter than its header and question")
    identifier, flags, questions, answers, authority, additional = HEADER.unpack_from(message)
    if identifier != TRANSACTION or not flags & QR or flags & 0x000F:
        raise ValueError("unexpected DNS response identifier, QR flag or error code")
    offset = HEADER.size + len(QUESTION)
    if questions != 1 or authority != 0 or additional != 0 or message[HEADER.size:offset] != QUESTION:
        raise ValueError("unexpected DNS question or section counts")
    return flags, answers, offset


def client(port, short_stream):
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as udp:
        udp.settimeout(TIMEOUT)
        udp.connect((HOST, port))
        udp.send(QUERY)
        message = udp.recv(4096)
    flags, answers, offset = validate_reply(message)
    if not flags & TC or answers != 0 or len(message) != offset:
        raise ValueError("expected a UDP truncated response without an answer")
    print(f"UDP bytes={len(message)} tc=1 answers=0")

    with socket.create_connection((HOST, port), timeout=TIMEOUT) as connection:
        connection.sendall(struct.pack("!H", len(QUERY)) + QUERY)
        try:
            message = read_stream_message(connection)
        except EOFError as error:
            if not short_stream:
                raise
            print(f"TCP incomplete: {error}")
            return

    if short_stream:
        raise ValueError("expected the declared TCP message to end early")
    flags, answers, offset = validate_reply(message)
    if flags & TC or answers != 1 or message[offset:offset + 2] != b"\xc0\x0c":
        raise ValueError("expected one complete answer for the original question")
    record_type, record_class, ttl, data_length = RR_FIXED.unpack_from(message, offset + 2)
    data = message[offset + 2 + RR_FIXED.size:]
    if (record_type, record_class, ttl, data_length, len(data)) != (1, 1, 60, 4, 4):
        raise ValueError("expected an IN A record with a 60-second TTL and four address bytes")
    address = socket.inet_ntoa(data)
    if address != ADDRESS:
        raise ValueError("unexpected lab address")
    print(f"TCP length={len(message)} stream_bytes={len(message) + 2} tc=0 answers=1 A={address}")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=0, help="use a fixed loopback port for capture")
    parser.add_argument("--short-stream", action="store_true", help="close TCP before the declared message ends")
    args = parser.parse_args()
    with socket.socket() as listener, socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as udp:
        listener.bind((HOST, args.port))
        listener.listen(1)
        listener.settimeout(TIMEOUT)
        port = listener.getsockname()[1]
        udp.bind((HOST, port))
        udp.settimeout(TIMEOUT)
        with ThreadPoolExecutor(max_workers=1) as workers:
            server = workers.submit(serve_once, udp, listener, args.short_stream)
            client(port, args.short_stream)
            server.result()


if __name__ == "__main__":
    main()
