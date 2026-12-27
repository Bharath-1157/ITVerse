# Networking coverage matrix

All 27 networking modules have published content. The inventory names 165 concepts, 126 with direct lesson links. There are 33 lessons, 146 scored questions, 39 field guides, 63 wire tables, 159 searchable command examples, and 76 RFC records. All 33 lessons have a walkthrough, a runnable exercise, and separate study and practice estimates. The interactive OSI walkthrough, 16 wire decoders, and seven published real lab captures support the lessons. A new offline exercise traces TCP close and the DNS request and response in the packet foundations capture. [Offline exercise](../networking-labs/packet-foundations/TRANSPORT_DNS_WALKTHROUGH.md) [CLI configuration library](https://itverse-production.up.railway.app/configurations) · [Lab validation report](LAB_VALIDATION_REPORT.md)

| Level | Area | Status | Evidence and gaps |
| ---: | --- | --- | --- |
| 0 | Computers and communication | IN PROGRESS | A beginner starts with hosts, interfaces, addressing, client/server traffic, topologies and a first offline diagnosis on the recorded Ethernet trace. |
| 1 | Networking fundamentals | IN PROGRESS | Physical link, Ethernet, IPv4 and a radio/Wi-Fi chapter. Expand subnetting and verify radio-specific behavior on supported hardware. |
| 2 | OSI and TCP/IP | IN PROGRESS | Packet journey lesson, cross-layer troubleshooting, and an interactive seven-layer walkthrough of a request and its return path. Add more worked fault scenarios. |
| 3 | Ethernet and switching | IN PROGRESS | Access isolation, tagged trunk forwarding, and recovery after restoring VLAN membership passed in Linux. Added Layer 2 extension coverage. Per-platform STP, LACP and LLDP still need execution. |
| 4 | IPv4, IPv6, and routing | IN PROGRESS | New FIB and multicast/high-availability chapters. Longest-prefix selection, static routes, per-hop TTL, VLAN recovery and IPv4 PMTUD passed in Linux. Expand ECMP, NAT, VRF and IPv6 operational cases. |
| 5 | Transport and applications | IN PROGRESS | New chapters cover TCP performance, session state, encodings and TLS, and application conversations. Real evidence includes a controlled retransmission, HTTP response, UDP DNS, a DNS TCP retry, and port refusal. Add wider application failure and congestion traces. |
| 6 | Routing protocols | IN PROGRESS | OSPFv2 and OSPFv3 convergence and eBGP route filtering, refresh, withdrawal and restore passed on FRR. Add RIP/RIPng, MP-BGP, EIGRP and PIM sequences and test enterprise designs. |
| 7 | Enterprise networking | IN PROGRESS | LACP and VRRP guides with documented CLI. Add QoS, ACL and segmentation operations, HA design, and failure/recovery sequences. |
| 8 | Data center networking | IN PROGRESS | New chapter covers VXLAN, EVPN and MPLS. Linux validated static VXLAN forwarding, outer/inner sizes, VNI mismatch and recovery. EVPN control-plane, anycast gateway, IRB, multihoming and scale need further tests. |
| 9 | Defensive security and troubleshooting | IN PROGRESS | Layer 2 troubleshooting, 802.1X guides, and a lesson on distinguishing TCP refusal from lost IP reachability using the recorded lab trace. Add least-privilege configurations and more segmentation and diagnostic labs. |
| 10 | Linux and automation | IN PROGRESS | Linux VLAN lab, SONiC introduction and NETCONF, SNMP and IPFIX guides. Add automation projects, RESTCONF/YANG and verified platform procedures. |
| 11 | Production operations | IN PROGRESS | An operations chapter covers change scope, baselines, telemetry, rollback and a production-style evidence handoff. Extend through real device and repeated convergence cases. |
| 12 | Expert engineering | IN PROGRESS | The evidence-design capstone combines observations from separate passed labs and includes a multi-site design and rollback rubric. Integrated multi-site failure, scaling and full EVPN validation remain open. |

## Requirements across categories

| Requirement | Status | Current evidence and gaps |
| --- | --- | --- |
| Protocol coverage and RFC references | IN PROGRESS | Searchable guides and selected RFC records. Adjacent standards and platform-specific implementations still need coverage. |
| Packet structures and field sizes | IN PROGRESS | TShark compares ten decoder byte ranges with their original captures and verifies corresponding field names. Extend this to more protocols and message types. |
| Frame, packet and topology diagrams | IN PROGRESS | Interactive OSI, FDB and frame-size tools and 16 packet decoders. New views cover ARP, ICMP Echo/PMTU, DNS, OSPFv2/v3 and BGP OPEN/withdrawal. |
| CLI and troubleshooting | IN PROGRESS | The library searches 159 command examples. Linux and FRR have named validated lab configurations. Most enterprise hardware and NOS variants need validation on the relevant platform. |
| Wireshark captures | IN PROGRESS | Seven real captures and a separate synthetic OSPF fixture. The [capture catalog](../curriculum/diagrams/captures.json) lists provenance, filters, frames and measurements. |
| Practical labs and execution | IN PROGRESS | Eight labs have passed in CI, including the four latest routing, TCP, VXLAN and eBGP labs. See the [lab validation report](LAB_VALIDATION_REPORT.md) for boundaries and pinned versions. |
| Interview preparation | IN PROGRESS | 146 questions across three difficulty levels. Expand graded trace and configuration diagnosis. |
