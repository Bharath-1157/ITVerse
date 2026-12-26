"""Controlled TCP peers for the isolated retransmission demonstration."""

import socket
import sys
import time
from pathlib import Path


DATA = b"itverse-retry-marker\n"
ANSWER = b"ok\n"
SERVER = ("198.51.100.20", 8080)


def serve():
    with socket.socket() as listener:
        listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        listener.bind(SERVER)
        listener.listen(1)
        listener.settimeout(25)
        print("listener ready", flush=True)
        peer, _ = listener.accept()
        with peer, peer.makefile("rb") as incoming:
            peer.settimeout(20)
            if incoming.readline(64) != DATA:
                raise ValueError("The listener received unexpected data")
            peer.sendall(ANSWER)
        print("exact request received")


def send_after_gate(gate):
    with socket.create_connection(SERVER, timeout=20) as peer, peer.makefile("rb") as incoming:
        print("client connected", flush=True)
        expiry = time.monotonic() + 15
        while not gate.exists():
            if time.monotonic() >= expiry:
                raise TimeoutError("Timed out waiting to send")
            time.sleep(0.02)
        peer.sendall(DATA)
        if incoming.readline(64) != ANSWER:
            raise ValueError("The client received an unexpected response")
        print("exact response received")


if __name__ == "__main__":
    if sys.argv[1] == "server":
        serve()
    else:
        send_after_gate(Path(sys.argv[2]))
