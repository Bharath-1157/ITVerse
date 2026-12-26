# Trace static VXLAN forwarding and a mismatched VNI

The lab uses four disposable Linux namespaces, two bridges and three veth links. Hosts share an overlay IPv4 subnet. The VTEPs send a statically configured VXLAN segment across a separate IPv4 underlay. The experiment tests data-plane encapsulation and forwarding. EVPN route advertisement, import policy and multihoming require a separate control-plane topology.

```text
198.51.100.10/24                                            198.51.100.20/24
   host-a:lan ─ access:vtep-a                            vtep-b:access ─ host-b:lan
                    tenant-br                              tenant-br
                       │                                      │
                    tunnel (VNI 1000)     VXLAN            tunnel (VNI 1000)
              underlay 192.0.2.1/24 ─── IPv4/veth ─── 192.0.2.2/24 underlay
```

## Run locally

Use a private Linux VM with iproute2, iputils ping, tcpdump, TShark, Python 3, and the kernel VXLAN device. A GitHub-hosted Ubuntu runner is also supported. No namespace has an uplink or external default route.

```sh
evidence="$(mktemp -d)"
sudo bash networking-labs/vxlan-overlay/lab.sh "$evidence/vxlan-overlay.pcap"
python3 networking-labs/vxlan-overlay/verify.py "$evidence/vxlan-overlay.pcap"
```

The script uses unique namespace names, closes the capture interface and removes the lab on exit, including after a timeout or interruption. It writes the capture only when the independent verifier passes. The repository's [VXLAN workflow](../../.github/workflows/vxlan-lab.yml) uploads both the capture and a validation transcript from its Linux runner.

## Read the observed exchange

1. Each VTEP uses UDP destination port 4789, VNI 1000 and the other VTEP's underlay address as its static remote. VTEP A carries the tenant ARP request and response in VXLAN before testing echo. Review which addresses belong to the outer IPv4 packet and which belong to the inner Ethernet frame.
2. Send a 1,472-byte ICMP data probe with DF set. With an 8-byte ICMP header and a 20-byte inner IPv4 header, this fills the tenant IP MTU of 1,500 bytes. The 14-byte inner Ethernet header, 8-byte VXLAN header, 8-byte UDP header and 20-byte outer IPv4 header make the underlay IPv4 packet 1,550 bytes. The underlay veth MTU is 1,600. The captured outer Ethernet frame is 1,564 bytes because the capture omits the FCS.
3. Replace VTEP B's VNI with 1001 while keeping both underlay addresses unchanged. The directly connected underlay ping still succeeds. Each attached host emits an encapsulated echo request with its own VNI and receives no reply. The script preloads the endpoints' tenant neighbor entries before the mismatch so the capture can show failed ICMP delivery independently of an unanswered ARP request.
4. Restore B's VNI to 1000. A fresh tenant echo transaction confirms forwarding after recovery. Compare both the VNI and inner addresses before, during, and after the mismatch.

Select these filters and compare packet sequence, not the absolute frame numbers in another run.

```text
vxlan.vni == 1000 && arp
udp.dstport == 4789 && vxlan.flag_i == 1
vxlan.vni == 1000 && icmp && ip.len == 1500
!vxlan && icmp.type == 0 && ip.src == 192.0.2.2 && ip.len == 108
vxlan.vni == 1001 && icmp.type == 8
```

| Probe | Inner IPv4 length | Outer IPv4 length | Capture length |
| --- | ---: | ---: | ---: |
| Baseline 56-byte echo data | 84 | 134 | 148 |
| Full-size 1,472-byte echo data | 1,500 | 1,550 | 1,564 |
| A→B mismatched request, 68-byte data | 96 | 146 | 160 |
| B→A mismatched request, 72-byte data | 100 | 150 | 164 |
| Restored 84-byte echo data | 112 | 162 | 176 |

The tested topology uses untagged inner Ethernet and IPv4 outer packets without options. Additional tags, extended IP headers or other capture link types change the overhead.

## Reference run

The [Linux validation run](https://github.com/Bharath-1157/ITVerse/actions/runs/51984365699) passed both forwarding phases and the mismatched-VNI checks. It used Linux 7.0.0-1020-azure, iproute2 6.1.0, tcpdump 4.99.4, and TShark 4.2.2. The 20-frame reference artifact has SHA-256 `50f0208b2331d0af847a3d4e875b535859f9a2868f70f41d1b96e3adbbae2228`.

- Frames 4–5 contain tenant ARP inside VNI 1000. Frames 6–9 contain successful baseline and full-size echo pairs.
- Frames 10–11 are the non-encapsulated underlay echo exchange during the mismatch. Frames 12 and 14–15 carry VNI 1000 echo requests. Frames 16–18 carry the reverse-direction VNI 1001 requests. Neither direction receives a tenant echo reply in this phase.
- Frames 19–20 are the recovered VNI 1000 echo pair. Frames 1 and 13 contain incidental IGMP traffic.

Read the encapsulation layout in [RFC 7348 §5](https://www.rfc-editor.org/rfc/rfc7348.html#section-5), the abbreviated flags and VNI field names in the [Wireshark VXLAN field reference](https://www.wireshark.org/docs/dfref/v/vxlan.html), and the forwarding behavior and CLI options in the [Linux VXLAN documentation](https://docs.kernel.org/networking/vxlan.html) and [ip-link(8)](https://man7.org/linux/man-pages/man8/ip-link.8.html).
