# Networking coverage matrix

Audit counted 19 published lessons, 38 field guides, 61 wire tables, 155 command examples and 76 RFC records. A narrative exercise is separate from an executable and tested lab.

| Level | Area | Status | Evidence and gaps |
| ---: | --- | --- | --- |
| 0 | Computers and communication | IN PROGRESS | Packet journey lesson. Add host, interface, service, and client/server fundamentals with beginner labs. |
| 1 | Networking fundamentals | IN PROGRESS | Physical link, Ethernet and IPv4 primers. Expand addressing practice, MTU/MSS, device roles, and independent packet exercises. |
| 2 | OSI and TCP/IP | IN PROGRESS | Packet journey and cross-layer troubleshooting. Add interactive application-to-wire and return walkthroughs. |
| 3 | Ethernet and switching | IN PROGRESS | Ten Layer 2 lessons and 11 L2 guides. VLAN CLI and Linux CI evidence. Frame diagrams and per-platform STP, LACP, and LLDP execution remain incomplete. |
| 4 | IPv4, IPv6, and routing | IN PROGRESS | IPv4/IPv6, ARP, ICMP, ND, BFD, and VRRP guides. Static/default routing, PMTUD, ECMP, NAT, and VRF need fuller lesson and lab series. |
| 5 | Transport and applications | IN PROGRESS | TCP/UDP/QUIC and DNS/DHCP/HTTP/TLS/SSH/NTP guides. Needs verified transport traces and expanded performance and application failure diagnosis. |
| 6 | Routing protocols | IN PROGRESS | OSPFv2, BGP, IS-IS, BFD, IGMP and introductory lessons. Add RIP/RIPng, OSPFv3, MP-BGP, EIGRP, and PIM chapters and live scenarios. |
| 7 | Enterprise networking | IN PROGRESS | LACP and VRRP guides with documented CLI. Add QoS, ACL and segmentation operations, HA design, and failure/recovery sequences. |
| 8 | Data center networking | IN PROGRESS | VXLAN, BGP EVPN and MPLS guides. Add tested underlay and overlays, anycast gateway, IRB, multihoming, and scale. |
| 9 | Defensive security and troubleshooting | IN PROGRESS | Layer 2 troubleshooting and 802.1X guides. Build least-privilege configurations, segmentation, validation and safe diagnostic labs. |
| 10 | Linux and automation | IN PROGRESS | Linux VLAN lab, SONiC introduction and NETCONF, SNMP and IPFIX guides. Add automation projects, RESTCONF/YANG and verified platform procedures. |
| 11 | Production operations | IN PROGRESS | Selected operator chapters exist. Add change safety, device logging, baselining, rollback and validated runbooks. |
| 12 | Expert engineering | NOT STARTED | No expert capstone or validated professional sequence. |

## Requirements across categories

| Requirement | Status | Baseline evidence |
| --- | --- | --- |
| Protocol coverage and RFC references | IN PROGRESS | Searchable guides and selected RFC records. Guides cover individual protocols, not the entirety of their adjacent standards. |
| Packet structures and field sizes | IN PROGRESS | Readable tables and worked lengths. Formal offsets, values, and mappings are not catalog-wide. |
| Frame, packet and topology diagrams | IN PROGRESS | FDB simulation and Ethernet size calculator. No click-to-decode bit layouts in baseline. |
| CLI and troubleshooting | VALIDATION PENDING | Linux, FRR, and IOS XE examples with expected behavior. Most device configurations still need execution and vendor equivalence work. |
| Wireshark captures | IN PROGRESS | One synthetic OSPF fixture clearly labeled. Real controlled traffic capture library absent at baseline. |
| Practical labs and execution | IN PROGRESS | Access VLAN Linux lab passed. Containerlab OSPF live run pending. Other guides include authored exercise steps. |
| Interview preparation | IN PROGRESS | Three MCQ difficulty levels in published lessons. Trace and device diagnosis question banks incomplete. |
