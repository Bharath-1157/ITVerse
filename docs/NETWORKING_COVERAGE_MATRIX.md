# Networking coverage matrix

The networking curriculum has 20 published lessons, 63 assessment questions, 38 field guides, 61 wire tables, 155 command examples, and 76 RFC records. It also includes an interactive OSI walkthrough, eight interactive packet layouts, and a capture library with recorded lab traffic and a labeled synthetic OSPF fixture. Reproducible lab results are recorded in the [lab validation report](LAB_VALIDATION_REPORT.md).

| Level | Area | Status | Evidence and gaps |
| ---: | --- | --- | --- |
| 0 | Computers and communication | IN PROGRESS | Packet journey lesson. Add host, interface, service, and client/server fundamentals with beginner labs. |
| 1 | Networking fundamentals | IN PROGRESS | Physical link, Ethernet and IPv4 primers. Expand addressing practice, MTU/MSS, device roles, and independent packet exercises. |
| 2 | OSI and TCP/IP | IN PROGRESS | Packet journey lesson, cross-layer troubleshooting, and an interactive seven-layer walkthrough of a request and its return path. Add more worked fault scenarios. |
| 3 | Ethernet and switching | IN PROGRESS | Ten Layer 2 lessons, 11 L2 guides, Ethernet II and 802.1Q layouts, and a Linux access VLAN lab validated in CI. Per-platform STP, LACP, and LLDP execution remains pending. |
| 4 | IPv4, IPv6, and routing | IN PROGRESS | IPv4/IPv6, ARP, ICMP, ND, BFD, and VRRP guides. The foundations capture shows actual ARP, IPv4 echo, IPv6 neighbor discovery, and IPv6 echo. Static/default routing, PMTUD, ECMP, NAT, and VRF need fuller lesson and lab series. |
| 5 | Transport and applications | IN PROGRESS | TCP/UDP/QUIC and DNS/DHCP/HTTP/TLS/SSH/NTP guides. A recorded trace shows a TCP handshake, HTTP payload and closure, UDP DNS, and a later connection refusal. Expand performance diagnosis and add more application failure traces. |
| 6 | Routing protocols | IN PROGRESS | The OSPFv2 lab passed adjacency, route installation, withdrawal, and recovery on two FRR routers. BGP, IS-IS, BFD and IGMP have guides. Add RIP/RIPng, OSPFv3, MP-BGP, EIGRP and PIM chapters and live scenarios. |
| 7 | Enterprise networking | IN PROGRESS | LACP and VRRP guides with documented CLI. Add QoS, ACL and segmentation operations, HA design, and failure/recovery sequences. |
| 8 | Data center networking | IN PROGRESS | VXLAN, BGP EVPN and MPLS guides. Add tested underlay and overlays, anycast gateway, IRB, multihoming, and scale. |
| 9 | Defensive security and troubleshooting | IN PROGRESS | Layer 2 troubleshooting, 802.1X guides, and a lesson on distinguishing TCP refusal from lost IP reachability using the recorded lab trace. Add least-privilege configurations and more segmentation and diagnostic labs. |
| 10 | Linux and automation | IN PROGRESS | Linux VLAN lab, SONiC introduction and NETCONF, SNMP and IPFIX guides. Add automation projects, RESTCONF/YANG and verified platform procedures. |
| 11 | Production operations | IN PROGRESS | Selected operator chapters exist. Add change safety, device logging, baselining, rollback and validated runbooks. |
| 12 | Expert engineering | NOT STARTED | No expert capstone or validated professional sequence. |

## Requirements across categories

| Requirement | Status | Current evidence and gaps |
| --- | --- | --- |
| Protocol coverage and RFC references | IN PROGRESS | Searchable guides and selected RFC records. Adjacent standards and platform-specific implementations still need coverage. |
| Packet structures and field sizes | IN PROGRESS | Wire tables, worked lengths, and eight original examples that show field bit widths, offsets, and values. Extend field-level coverage to more protocols and message types. |
| Frame, packet and topology diagrams | IN PROGRESS | Interactive OSI walkthrough, FDB simulation, Ethernet size calculator, and interactive layouts for Ethernet II, Ethernet with 802.1Q, IPv4, IPv6, TCP, UDP, VXLAN, and BGP KEEPALIVE. |
| CLI and troubleshooting | VALIDATION PENDING | Linux, FRR, and IOS XE examples with expected behavior. Most device configurations still need execution and vendor equivalence work. |
| Wireshark captures | IN PROGRESS | The library includes a real 27-frame packet foundations PCAP, a real four-frame OSPFv2 PCAPNG, and a two-frame synthetic OSPF fixture. See the [capture catalog](../curriculum/diagrams/captures.json) for filters, annotations, and provenance. |
| Practical labs and execution | IN PROGRESS | The access VLAN, packet foundations and Containerlab OSPFv2 labs passed in Linux CI. Other guides include authored exercises with varying validation status. |
| Interview preparation | IN PROGRESS | 63 questions across three difficulty levels. Trace and device diagnosis question banks need expansion. |
