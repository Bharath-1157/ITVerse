"""Serve one predictable HTTP response inside the lab server namespace."""
from http.server import BaseHTTPRequestHandler, HTTPServer


class PacketLabHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        if self.path != "/status":
            self.send_error(404)
            return
        payload = b"ITVerse packet lab\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(payload)
        self.close_connection = True


if __name__ == "__main__":
    with HTTPServer(("192.0.2.11", 8080), PacketLabHandler) as server:
        print("HTTP ready", flush=True)
        server.serve_forever()
