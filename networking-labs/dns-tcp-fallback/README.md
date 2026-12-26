# DNS truncation and TCP retry

A test client and an authoritative fixture bind to the same unprivileged port on IPv4 loopback, one over UDP and one over TCP. The client queries `lab.example` for an IN A record. The UDP endpoint deliberately answers with TC set and no answer records. The client retries over TCP, reads the two-byte length prefix and decodes the complete answer. The endpoint serves the single documented fixture name.

## Run the positive and failure cases

Use Python 3 from this directory. Both cases use loopback and require no external resolver.

```sh
python3 lab.py
python3 lab.py --short-stream
```

The normal run prints the following.

```text
UDP bytes=29 tc=1 answers=0
TCP length=45 stream_bytes=47 tc=0 answers=1 A=192.0.2.53
```

The short stream run declares a 45-byte DNS message and closes the connection after sending 44. The client reports `TCP incomplete: expected 45 bytes, received 44`. It cannot interpret the incomplete record as a valid answer.

## Capture and inspect the traffic

On a disposable Linux system with Python, tcpdump, and TShark installed, run the capture script as a user allowed to capture on `lo`.

```sh
sudo bash capture.sh /tmp/itverse-dns-retry.pcap
tshark -r /tmp/itverse-dns-retry.pcap -d udp.port==15353,dns \
  -d tcp.port==15353,dns -Y dns -T fields \
  -e frame.number -e dns.id -e dns.flags.truncated -e dns.count.answers \
  -e udp.length -e dns.length -e dns.a
```

In Wireshark, use **Decode As** to decode UDP and TCP port 15353 as DNS. Follow the normal sequence using `dns.id == 0xb123`.

| Message | Fields to find | Size |
| --- | --- | --- |
| UDP query | QR 0, QDCOUNT 1, QTYPE A and QCLASS IN | 29 DNS bytes |
| UDP response | QR 1, TC 1, ANCOUNT 0 | 29 DNS bytes, 37 bytes with the UDP header |
| TCP query | QR 0 and the same test question | 29 DNS bytes and a 2-byte length prefix |
| TCP response | QR 1, TC 0, ANCOUNT 1, TTL 60 and A 192.0.2.53 | 45 DNS bytes and a 2-byte length prefix |

The fixed DNS header occupies 12 bytes. The question occupies 17 bytes, from 13 bytes of encoded labels and four bytes for QTYPE and QCLASS. The answer adds 16 bytes. Its two-byte name pointer `c0 0c` refers to the name at DNS offset 12. The type, class, TTL and RDLENGTH then occupy 10 bytes and the address uses the remaining four. The TCP prefix measures the DNS message length. TCP can deliver it over multiple segments, which is why the code continues to read until the declared message is complete.

### Practice

Before running the capture, predict which response has TC set and calculate both transport payload lengths. Confirm that the DNS reply over TCP has the same questions and one answer. Decode `c0 0c` and locate the label it references. Run the short stream case and explain how a transport EOF differs from the DNS truncation flag.

- [RFC 1035 §4.1 explains the DNS header and record format](https://www.rfc-editor.org/rfc/rfc1035.html#section-4.1)
- [RFC 1035 §4.2.2 defines the TCP length prefix](https://www.rfc-editor.org/rfc/rfc1035.html#section-4.2.2)
- [RFC 7766 §§5–6 explains truncation and DNS transport requirements](https://www.rfc-editor.org/rfc/rfc7766.html#section-5)
