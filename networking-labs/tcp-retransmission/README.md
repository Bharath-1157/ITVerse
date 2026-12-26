# Watch TCP recover from a dropped data segment

Run in an isolated Linux VM with iproute2 (including `tc`), tcpdump, TShark and Python 3. All interfaces and the listener are in three new namespaces. The client at 192.0.2.10 connects to 198.51.100.20 port 8080 through a router. The test uses a generated 21-byte request and three-byte response.

```sh
sudo bash lab.sh /absolute/path/to/new-retransmission.pcap
python3 verify.py /absolute/path/to/new-retransmission.pcap
```

The lab waits for the handshake. It installs Linux netem loss on the private router egress, starts the application exchange, then waits until the client trace has two copies of the request. The script removes the loss queue, checks that both endpoints report the expected application bytes and validates the PCAP. The queue and processes are removed with the namespaces when the script exits. [Full Linux configuration](lab.sh)

1. Filter **tcp.flags.syn == 1**. In the recorded frames 1 and 2, both endpoints advertise MSS 1,460. Each SYN has a 40-byte TCP header including options. For Ethernet with a 1,500-byte IPv4 MTU and no IPv4 or TCP options, the base MSS calculation is 1,500 − 20 − 20. TCP options reduce available payload space when present on transmitted segments.
2. Filter **tcp.dstport == 8080 && tcp.len == 21**. The first request is frame 4. Frames 5 and 6 use the same relative sequence number and send the same 21 bytes. Open the Linux transcript and compare the number of dropped packets with the trace.
3. Filter **tcp.analysis.retransmission** and inspect retransmission timing. Wireshark calls this out through its analysis of packet order and sequence numbers. The label depends on the capture vantage point and completeness.
4. Check frame 7 for relative acknowledgment 22, followed by the three-byte response in frame 8. The receiver acknowledges the next byte it expects. Compare the transport acknowledgment with the separate application response.

The [recorded PCAP](tcp-retransmission.pcap) and [CI report](https://github.com/Bharath-1157/ITVerse/actions/runs/51983841137) describe one run. Timing and number of copies vary across Linux versions and sampling. The verifier checks the sequence and acknowledgment invariants.

[RFC 9293 §3.7.1, Maximum Segment Size](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7.1) · [Linux netem manual](https://man7.org/linux/man-pages/man8/tc-netem.8.html)
