# Follow three protocol headers offline

The WebSocket, PPP, and RIPv2 scenarios in Network Studio offer a single download named `itverse-protocol-worksheet.py`. From the download directory, run `python3 itverse-protocol-worksheet.py websocket`, substituting `ppp` or `rip` to inspect a different fixture. It uses Python 3 and the standard library. All samples are fixed byte arrays, and the script opens no sockets.

From this repository’s root, run the same worksheet and its tests with these commands.

```sh
python3 -B networking-labs/studio-protocols/inspect_fixture.py websocket
python3 -B networking-labs/studio-protocols/inspect_fixture.py ppp
python3 -B networking-labs/studio-protocols/inspect_fixture.py rip
python3 -B -m unittest discover -s networking-labs/studio-protocols
```

| Fixture | What to predict | Expected observation |
| --- | --- | --- |
| WebSocket | Locate the FIN bit, opcode, MASK bit, and payload byte count. | The server text frame carries two payload bytes, and the server Ping carries one. Both are unmasked. |
| PPP | Find the outer LCP packet length and inner option size. | Identifier 7 accompanies an eight-byte Configure-Request, including the four-byte MRU option. |
| RIPv2 | Find the metric and account for incoming link cost 1. | Metric 2 becomes 3 locally. The withdrawal is advertised at 16, remains 16 and cannot forward packets. |

These fixtures isolate the message under study. The WebSocket sample omits the HTTP opening handshake and enclosing TCP/IP headers. The PPP sample starts at the LCP Code field and omits the PPP Protocol field, frame delimiters, and FCS. The RIPv2 sample omits IP and UDP headers. The narrow decoders accept only the fixture profiles, and the tests exercise representative truncation and invalid-length cases.

- [WebSocket frame layout and Ping](https://www.rfc-editor.org/rfc/rfc6455.html#section-5.2)
- [PPP Configure-Request and MRU](https://www.rfc-editor.org/rfc/rfc1661.html#section-6.1)
- [RIPv2 response processing](https://www.rfc-editor.org/rfc/rfc2453.html#section-3.9.2)
