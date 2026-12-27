# Read TCP and DNS from one archived capture

Allow about 15 minutes for both parts. Download the [published Ethernet capture](https://itverse-production.up.railway.app/captures/packet-foundations/download) or find it at `networking-labs/packet-foundations/foundations.pcap` in the repository. Then open it offline in Wireshark or read it with TShark from your ordinary account.

The trace came from the [packet foundations lab](README.md). Its HTTP stream and DNS UDP exchange are separate experiments. The HTTP frames occur first in this recording.

## 1. Follow client TCP sequence space

1. Filter frames 9–13, 18, and 20. The client uses TCP port 48662 and the server listens on 8080.
2. Find the client SYN, server SYN-ACK, and final client ACK in frames 9–11. Observe that the client and server each have an independent starting sequence number.
3. Predict the reverse-direction ACK after the client data in frame 12 and after the client FIN in frame 18. Check your predictions against frames 13 and 20.

Run this from the repository root. The preference requests relative sequence numbers, and `-n` turns off name resolution.

```sh
tshark -n -r networking-labs/packet-foundations/foundations.pcap \
  -o tcp.relative_sequence_numbers:TRUE \
  -Y '(frame.number >= 9 and frame.number <= 13) or frame.number == 18 or frame.number == 20' \
  -T fields -e frame.number -e ip.src -e tcp.flags -e tcp.seq -e tcp.ack -e tcp.len
```

<details>
<summary>Measured TCP values and explanation</summary>

| Frame | Direction | Flags | Relative sequence | Relative acknowledgment | TCP data bytes |
| ---: | --- | --- | ---: | ---: | ---: |
| 9 | Client to server | SYN | 0 | — | 0 |
| 10 | Server to client | SYN, ACK | 0 | 1 | 0 |
| 11 | Client to server | ACK | 1 | 1 | 0 |
| 12 | Client to server | PSH, ACK | 1 | 1 | 85 |
| 13 | Server to client | ACK | 1 | 86 | 0 |
| 18 | Client to server | FIN, ACK | 86 | 177 | 0 |
| 20 | Server to client | ACK | 178 | 87 | 0 |

Frame 12 carries client positions 1–85, so the server next expects 86. The client FIN uses position 86 even with no payload, so the server next expects 87. Frame 18 also acknowledges the server at 177, and frame 20 has server sequence 178 because of the server FIN in frame 19. Keep the two directions separate. The ACK field is only meaningful when the ACK flag is set.

</details>

## 2. Match the DNS question and reply

1. Find frames 22 and 23. Compare the source and destination endpoints and the DNS transaction ID.
2. Read the query and response bit (QR) and the question name, type, and class. Write down the returned IPv4 address.
3. Subtract the UDP header from the two values shown by UDP Length. Predict whether a packet with the same DNS ID addressed to a different client port belongs to this exchange.

```sh
tshark -n -r networking-labs/packet-foundations/foundations.pcap \
  -Y 'frame.number == 22 or frame.number == 23' \
  -T fields -e frame.number -e ip.src -e udp.srcport -e ip.dst -e udp.dstport \
  -e dns.id -e dns.flags.response -e dns.qry.name -e dns.qry.type \
  -e dns.qry.class -e dns.a -e udp.length
```

<details>
<summary>Measured DNS values and explanation</summary>

| Frame | UDP source → destination | ID | QR | Question | A answer | UDP Length | DNS bytes |
| ---: | --- | --- | ---: | --- | --- | ---: | ---: |
| 22 | 192.0.2.10:47367 → 192.0.2.11:53 | `0x6843` | 0 | `itverse.test`, A, IN | — | 38 | 30 |
| 23 | 192.0.2.11:53 → 192.0.2.10:47367 | `0x6843` | 1 | `itverse.test`, A, IN | 192.0.2.11 | 54 | 46 |

The endpoint pair reverses, the ID and question match, and QR distinguishes the answer. A response sent to a different client port does not pair with this captured question even if it has the same ID. UDP Length includes an eight-byte header, so the DNS message is eight bytes shorter.

TShark 4.6.9 showed QR as `False` or `True`, type A as `1`, and class IN as `0x0001`.

</details>

## Verify your findings

Run the repository's [capture evidence checker](../curriculum-evidence/verify.py) with TShark on your PATH. It asserts the archived TCP sequence fields, FIN acknowledgment, reversed UDP endpoint pair, and DNS question and response fields.

```sh
python3 networking-labs/curriculum-evidence/verify.py
```

Sources for the calculations include [RFC 9293 sequence numbers](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.4), [RFC 768 UDP length](https://www.rfc-editor.org/rfc/rfc768.html), and [RFC 1035 DNS messages](https://www.rfc-editor.org/rfc/rfc1035.html#section-4.1).
