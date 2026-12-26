# Lab validation report

| Lab or fixture | Environment | Status | Evidence and limitations |
| --- | --- | --- | --- |
| Linux access VLAN forwarding | GitHub Actions Ubuntu Linux, iproute2 bridge and network namespaces, iputils ping | TESTED | A reached B on VLAN 10, C was isolated on VLAN 20, and A reached C after moving its access port. [CI log](https://github.com/Bharath-1157/ITVerse/actions/runs/51975188613) holds commands and results. Tool versions were not recorded by that baseline job. |
| Packet foundations | GitHub Actions Ubuntu Linux, two network namespaces connected by an isolated Ethernet veth pair, tcpdump capture and TShark verification | TESTED | A 27-frame PCAP contains ARP and IPv4 echo, IPv6 neighbor discovery and echo, a TCP handshake with HTTP request and response and a FIN, a matched UDP DNS transaction, and a TCP reset followed by successful IPv4 echo after the HTTP listener was stopped. [GitHub Actions run 51976747679](https://github.com/Bharath-1157/ITVerse/actions/runs/51976747679). |
| Containerlab OSPFv2 adjacency | Requires Linux, Docker, Containerlab, and the pinned FRR image in the topology | VALIDATION PENDING | The lab package contains configuration and verification commands. A live adjacency and route verification run is pending. |
| OSPF Hello sample | Original synthetic two-packet fixture, tcpdump offline decoder | TESTED for decode | The constructed sample decodes as two OSPFv2 Hellos with area 0, expected router IDs, and matching timers. Live adjacency validation is a separate lab. |
| Protocol field guide examples | Research, selected loopback or offline checks | VALIDATION PENDING | Lab instructions and source checks exist. Most device commands still require execution on the named platforms. |

## Packet foundations evidence

CI captured generated traffic on the client Ethernet interface. The runner used Linux 7.0.0-1024-azure, iproute2 6.19.0, tcpdump 4.99.6, TShark 4.6.4, dnsmasq 2.92, and Python 3.14.4. The PCAP includes Ethernet headers and omits the FCS. The [capture catalog](../curriculum/diagrams/captures.json) records the source run, frame ranges, and Wireshark filters.

The [published capture](../networking-labs/packet-foundations/foundations.pcap) has SHA-256 `48c0009472379db9cde7cef0fd3e5ad5851081ff237df5bb7c43614cdd78ff43`. To check the capture again, install Python 3 and TShark and run the verifier from the repository root.

```sh
python3 networking-labs/packet-foundations/verify.py networking-labs/packet-foundations/foundations.pcap
```

The verifier checks protocol exchanges and their order. A new run can produce a different frame count and digest because transport ports, timestamps, and packet boundaries can vary. The [packet foundations lab instructions](../networking-labs/packet-foundations/README.md) document how to generate a fresh capture in a disposable Linux VM.
