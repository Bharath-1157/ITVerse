# Lab validation report

| Lab or fixture | Environment | Status | Evidence and limitations |
| --- | --- | --- | --- |
| Linux access VLAN forwarding | GitHub Actions Ubuntu Linux, iproute2 bridge and network namespaces, iputils ping | TESTED | A reached B on VLAN 10, C was isolated on VLAN 20, and A reached C after moving its access port. [CI log](https://github.com/Bharath-1157/ITVerse/actions/runs/51975188613) holds commands and results. Tool versions were not recorded by that baseline job. |
| Packet foundations | GitHub Actions Ubuntu Linux, two network namespaces connected by an isolated Ethernet veth pair, tcpdump capture and TShark verification | TESTED | A 27-frame PCAP contains ARP and IPv4 echo, IPv6 neighbor discovery and echo, a TCP handshake with HTTP request and response and a FIN, a matched UDP DNS transaction, and a TCP reset followed by successful IPv4 echo after the HTTP listener was stopped. [GitHub Actions run 51976747679](https://github.com/Bharath-1157/ITVerse/actions/runs/51976747679). |
| Networking lesson observations | TShark against seven committed captures | TESTED | Seventeen packet checks verified recorded header values, response outcomes, forwarding behavior, and byte counts used by the lessons. [Verification instructions](../networking-labs/curriculum-evidence/README.md) · [CI run](https://github.com/Bharath-1157/ITVerse/actions/runs/51990643023) |
| Offline TCP close and DNS matching | Wireshark TShark 4.6.9 and the published packet foundations capture | TESTED | The lab measured FIN at relative sequence 86 and the matching ACK 87, then matched the DNS request and answer by endpoints, flags, question name, type, and class. The updated verifier checks eighteen observations across seven captures. [Walkthrough and commands](../networking-labs/packet-foundations/TRANSPORT_DNS_WALKTHROUGH.md) |
| DNS truncation and TCP retry | IPv4 loopback on GitHub Actions Ubuntu Linux, Python sockets, tcpdump, and TShark | TESTED | TShark verified the 37-byte UDP datagram with TC set and no answers, followed by a TCP DNS message of 45 bytes with one A answer. The failure run declared 45 bytes and closed after sending 44. [Lab instructions](../networking-labs/dns-tcp-fallback/README.md) · [Capture artifact](https://github.com/Bharath-1157/ITVerse/actions/runs/51990643023/artifacts/17928671213) |
| Containerlab OSPFv2 adjacency | Linux 7.0.0-1018-aws, Containerlab 0.83.0, FRRouting 10.7.1, and TShark 4.2.2 | TESTED | Both routers reached Full and installed the peer loopback in FRR and the Linux kernel. The peer routes disappeared after the link was disabled and returned after recovery. The workflow captured two Link State Acknowledgments and two Hellos, then cleaned up both routers. [GitHub Actions run 51977753613](https://github.com/Bharath-1157/ITVerse/actions/runs/51977753613). |
| Containerlab OSPFv3 adjacency | Linux, Containerlab 0.83.0, FRRouting 10.7.1, and TShark | TESTED | Both IPv6 neighbors reached Full, each peer /128 appeared in FRR and the Linux FIB via an IPv6 link-local next hop, and bidirectional loopback probes passed. Peer routes withdrew when the link went down and returned after recovery. The post-recovery trace has 12 frames, including eight 94-byte OSPFv3 Hellos. [GitHub Actions run 51986293901](https://github.com/Bharath-1157/ITVerse/actions/runs/51986293901) · [Lab and capture](../networking-labs/ospfv3-basics/) |
| OSPF Hello sample | Original synthetic two-packet fixture, tcpdump offline decoder | TESTED for decode | The constructed sample decodes as two OSPFv2 Hellos with area 0, expected router IDs, and matching timers. Live adjacency validation is a separate lab. |
| Inter-VLAN forwarding and path MTU | Linux namespaces, bridge VLAN filtering, IPv4 forwarding and TShark | TESTED | Verified separate VLAN 10/20 ARP, forwarding with TTL decremented by one, a static /24 to the server loopback, precedence of a /32 blackhole, VLAN trunk fault and recovery, and an ICMP Type 3 Code 4 with MTU 1200. [Lab](../networking-labs/inter-vlan-routing/README.md) · [GitHub Actions run 51983443292](https://github.com/Bharath-1157/ITVerse/actions/runs/51983443292) |
| TCP data retransmission and recovery | Linux namespaces, iproute2 netem and TShark | TESTED | Both SYNs advertised MSS 1460. The same 21-byte request and sequence interval appeared multiple times after controlled loss. When the queue impairment was removed, the receiver acknowledged the request and returned a three-byte response. [Lab](../networking-labs/tcp-retransmission/README.md) · [GitHub Actions run 51983841137](https://github.com/Bharath-1157/ITVerse/actions/runs/51983841137) |
| Static VXLAN overlay | Linux namespaces, bridges, VXLAN devices and TShark | TESTED | Tenant forwarding succeeded on VNI 1000 with up to 1500 inner IP bytes. Changing the remote VTEP to VNI 1001 stopped tenant echo in both directions while underlay echo succeeded. Restoring the VNI recovered the tenant path. EVPN control-plane testing is separate. [Lab](../networking-labs/vxlan-overlay/README.md) · [GitHub Actions run 51984365699](https://github.com/Bharath-1157/ITVerse/actions/runs/51984365699) |
| Containerlab eBGP prefix policy | Linux, Containerlab 0.83.0, FRRouting 10.7.1 and TShark 4.2.2 | TESTED | Verified both sessions and installed loopback routes. Local prefix denial and a separate origin withdrawal removed the route from FRR and Linux while the session stayed Established. Both recovery paths restored it. The capture independently confirms OPEN, KEEPALIVE, refresh, UPDATE withdrawal and readvertisement. [Lab](../networking-labs/bgp-prefix-policy/README.md) · [GitHub Actions run 51984365682](https://github.com/Bharath-1157/ITVerse/actions/runs/51984365682) |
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

## Routing, transport, and overlay evidence

The three namespace runs used Linux 7.0.0-1020-azure, iproute2 6.1.0, tcpdump 4.99.4, and TShark 4.2.2. Each capture was recorded on the indicated lab link. Generated tests can change frame ordering or grouping across versions. Compare each run against its verifier and trace independently.

| Capture | Frames and checks | SHA-256 |
| --- | --- | --- |
| [Inter-VLAN](../networking-labs/inter-vlan-routing/inter-vlan.pcap) | 77 frames from the switch trunk. Frames 3 and 6 show the VLAN tag change and TTL decrease. Frames 72–75 show oversized-packet feedback and a probe that fits the 1200-byte egress MTU. | `0c900e7eef6156ecfe5986f1d92dc3fbf6652d9d3476e8097a0a4baaec317f52` |
| [TCP retransmission](../networking-labs/tcp-retransmission/tcp-retransmission.pcap) | 12 frames from the client link. Frames 4–6 repeat the same 21-byte sequence interval. The later ACK acknowledges the full interval, followed by a separate response. | `4be7ca4c795394b8bfc4d6b88356d152e47e53217467975eddd7197b2cdf46bf` |
| [Static VXLAN](../networking-labs/vxlan-overlay/vxlan-overlay.pcap) | 20 frames from the VTEP A underlay interface. Frames 8–9 each have 1500 inner IP bytes, 1550 outer IP bytes and a 1564-byte captured Ethernet frame. Frames 10–11 prove underlay reachability during the mismatch. Frames 19–20 prove recovery after VNI restoration. | `50f0208b2331d0af847a3d4e875b535859f9a2868f70f41d1b96e3adbbae2228` |

## BGP evidence

The [52-frame capture](../networking-labs/bgp-prefix-policy/bgp-policy.pcap) has SHA-256 `87a9788bf27d5f2f9bce467e6f127a0298577dd4d39601bc4c60102667c022c0`. The runner used Linux 7.0.0-1020-azure, and tcpdump recorded R1's `eth1`. On the successful TCP stream, frames 9 and 11 carry 99-byte BGP OPENs in both directions, and 16 and 20 carry the 19-byte KEEPALIVEs. The route refresh rounds begin at frames 29 and 39 and show the peer replaying its advertisement. Frame 49 withdraws `198.51.100.2/32`; frame 51 restores it. Check the CI routing table transcript to distinguish a local policy drop of a still-advertised prefix from the later on-wire origin withdrawal.

```sh
python3 networking-labs/bgp-prefix-policy/verify.py networking-labs/bgp-prefix-policy/bgp-policy.pcap
```
