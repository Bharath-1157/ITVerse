# Lab validation report

| Lab or fixture | Environment | Status | Evidence and limitations |
| --- | --- | --- | --- |
| Linux access VLAN forwarding | GitHub Actions Ubuntu Linux, iproute2 bridge and network namespaces, iputils ping | TESTED | A reached B on VLAN 10, C was isolated on VLAN 20, and A reached C after moving its access port. [CI log](https://github.com/Bharath-1157/ITVerse/actions/runs/51975188613) holds commands and results. Tool versions were not recorded by that baseline job. |
| Packet foundations | GitHub Actions Ubuntu Linux, two network namespaces connected by an isolated Ethernet veth pair, tcpdump capture and TShark verification | TESTED | A 27-frame PCAP contains ARP and IPv4 echo, IPv6 neighbor discovery and echo, a TCP handshake with HTTP request and response and a FIN, a matched UDP DNS transaction, and a TCP reset followed by successful IPv4 echo after the HTTP listener was stopped. [GitHub Actions run 51976747679](https://github.com/Bharath-1157/ITVerse/actions/runs/51976747679). |
| Containerlab OSPFv2 adjacency | Linux 7.0.0-1018-aws, Containerlab 0.83.0, FRRouting 10.7.1, and TShark 4.2.2 | TESTED | Both routers reached Full and installed the peer loopback in FRR and the Linux kernel. The peer routes disappeared after the link was disabled and returned after recovery. The workflow captured two Link State Acknowledgments and two Hellos, then cleaned up both routers. [GitHub Actions run 51977753613](https://github.com/Bharath-1157/ITVerse/actions/runs/51977753613). |
| OSPF Hello sample | Original synthetic two-packet fixture, tcpdump offline decoder | TESTED for decode | The constructed sample decodes as two OSPFv2 Hellos with area 0, expected router IDs, and matching timers. Live adjacency validation is a separate lab. |
| Protocol field guide examples | Research, selected loopback or offline checks | VALIDATION PENDING | Lab instructions and source checks exist. Most device commands still require execution on the named platforms. |

## Packet foundations evidence

CI captured generated traffic on the client Ethernet interface. The runner used Linux 7.0.0-1024-azure, iproute2 6.19.0, tcpdump 4.99.6, TShark 4.6.4, dnsmasq 2.92, and Python 3.14.4. The PCAP includes Ethernet headers and omits the FCS. The [capture catalog](../curriculum/diagrams/captures.json) records the source run, frame ranges, and Wireshark filters.

The [published capture](../networking-labs/packet-foundations/foundations.pcap) has SHA-256 `48c0009472379db9cde7cef0fd3e5ad5851081ff237df5bb7c43614cdd78ff43`. To check the capture again, install Python 3 and TShark and run the verifier from the repository root.

```sh
python3 networking-labs/packet-foundations/verify.py networking-labs/packet-foundations/foundations.pcap
```

The verifier checks protocol exchanges and their order. A new run can produce a different frame count and digest because transport ports, timestamps, and packet boundaries can vary. The [packet foundations lab instructions](../networking-labs/packet-foundations/README.md) document how to generate a fresh capture in a disposable Linux VM.

## OSPFv2 evidence

The [original four-frame capture](../networking-labs/ospf-basics/ospf-link.pcapng) has SHA-256 `876ab0138f671c1e82043341d1f0f4e2dc5d16b6d391997ba3019c6e5cba1f00`. Its interface is `r1:eth1`. Frames 1–2 are 78-byte Link State Acknowledgments. Frames 3–4 are 82-byte Hellos, with matching area and 10/40-second timers. Use the CI transcript to inspect link interruption and recovery. The short capture starts after the routes recover.

```sh
tshark -r networking-labs/ospf-basics/ospf-link.pcapng -Y ospf -T fields \
  -e frame.number -e frame.interface_name -e frame.len -e ip.len -e ospf.msg
```
