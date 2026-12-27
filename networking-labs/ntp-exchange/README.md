# Decode the four times in an NTP exchange

Use Wireshark's `text2pcap` and `tshark` with Python 3 and the example from [Troubleshoot NTP with four timestamps](https://itverse-production.up.railway.app/lessons/network-ntp-four-timestamps). The capture is made from deliberately chosen bytes. None of the commands sends traffic or changes the system clock.

## Build and decode a sample reply

Work in a scratch directory. Copy the 48 base-header bytes into a text file and ask `text2pcap` to put them into an offline IPv4 UDP packet.

```sh
cat > reply.hex <<'HEX'
000000  24 02 06 ec 00 00 00 00 00 00 01 00 c0 00 02 14
000010  e8 75 46 ff 00 00 00 00 e8 75 47 00 00 00 00 00
000020  e8 75 47 00 20 00 00 00 e8 75 47 00 28 00 00 00
HEX
text2pcap -4 198.51.100.20,192.0.2.10 -u 123,49152 reply.hex reply.pcapng
tshark -n -r reply.pcapng -Y ntp -T fields -e udp.length -e ntp.flags.vn \
  -e ntp.flags.mode -e ntp.stratum -e ntp.org -e ntp.rec -e ntp.xmt
```

TShark should show UDP Length 56, Version 4, Mode 4, and Stratum 2. Depending on the Wireshark version, the timestamp fields may be displayed as calendar dates. The table here shows their wire values in hexadecimal and their intervals relative to T1.

| Field | Start at byte | Wire timestamp | Time relative to T1 |
| --- | ---: | --- | ---: |
| Origin, T1 | 24 | `e875470000000000` | 0 ms |
| Receive, T2 | 32 | `e875470020000000` | 125 ms |
| Transmit, T3 | 40 | `e875470028000000` | 156.25 ms |
| Destination, T4 | Held by the client | `e875470038000000` in the exercise | 218.75 ms |

The leading byte `0x24` decodes to Leap Indicator 0, Version 4, Mode 4. The next byte `0x02` declares Stratum 2. The base message and UDP header consume 48 and 8 bytes respectively. T4 is supplied separately to the lab because a real client timestamps arrival at its own receive point. Do not substitute the file creation timestamp for T4.

## Diagnose two alternate outcomes

1. Use the Python example to compute +31.25 ms of estimated server-minus-client offset and 187.5 ms of round-trip delay. Add 62.5 ms to T4 in the exercise and rerun. Explain why a path delay can change the offset estimate without changing either clock.
2. Change the second byte of the reply from `02` to `10` in hexadecimal and decode the packet again. The packet still has the same length and time fields. The reply now advertises Stratum 16, so the Python exercise rejects it as a time sample.

Sources [NTP base header and stratum, RFC 5905 §7.3](https://www.rfc-editor.org/rfc/rfc5905.html#section-7.3) · [NTP delay and offset equations, RFC 5905 §8](https://www.rfc-editor.org/rfc/rfc5905.html#section-8) · [Time sources, RFC 8633 §3.2](https://www.rfc-editor.org/rfc/rfc8633.html#section-3.2)
