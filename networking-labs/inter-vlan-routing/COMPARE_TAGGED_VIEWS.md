# Correlate the two VLAN views of a routed probe

The [archived trunk capture](https://itverse-production.up.railway.app/captures/inter-vlan-routing/download) contains the packet observations from the same capture interface on both VLANs. The steps below extract two logical observation viewpoints from that capture. They demonstrate correlation without introducing clock drift or claiming that two independent hardware taps were used.

## Extract the views

Use a scratch directory for the two output files. From the repository root, select the four cited archived frames and split them by the observed VLAN tags.

```sh
capture=networking-labs/inter-vlan-routing/inter-vlan.pcap
filter='frame.number == 3 or frame.number == 6 or frame.number == 7 or frame.number == 8'
scratch=$(mktemp -d)
tshark -n -r "$capture" -Y "($filter) and vlan.id == 10" -w "$scratch/vlan10.pcapng"
tshark -n -r "$capture" -Y "($filter) and vlan.id == 20" -w "$scratch/vlan20.pcapng"

for view in "$scratch/vlan10.pcapng" "$scratch/vlan20.pcapng"; do
  printf '\n%s\n' "$view"
  tshark -n -r "$view" -T fields \
    -e frame.number -e vlan.id -e eth.src -e eth.dst -e ip.src -e ip.dst \
    -e ip.ttl -e icmp.type -e icmp.ident -e icmp.seq
done
```

The output files have independent frame numbering. Use the protocol fields to pair observations. The numbers below refer to the original capture.

| Original frame | VLAN | IP flow | TTL | ICMP type | Echo ID | Echo sequence |
| ---: | ---: | --- | ---: | ---: | ---: | ---: |
| 3 | 10 | `192.0.2.10` → `198.51.100.20` | 64 | 8, request | 3430 | 1 |
| 6 | 20 | `192.0.2.10` → `198.51.100.20` | 63 | 8, request | 3430 | 1 |
| 7 | 20 | `198.51.100.20` → `192.0.2.10` | 64 | 0, reply | 3430 | 1 |
| 8 | 10 | `198.51.100.20` → `192.0.2.10` | 63 | 0, reply | 3430 | 1 |

## Explain each match

1. Pair 3 with 6 and 7 with 8. Each pair retains the same source and destination IPs, ICMP type, ID, and sequence. Matching the ID and sequence alone would pair requests with replies incorrectly.
2. Inspect what changed inside each pair. The TTL decrements, the tag changes and the local Ethernet addresses are rewritten. Both observed IPv4 lengths are 84 bytes. The tagged Ethernet capture shows 102 bytes, omitting FCS.
3. Predict what a filter for `icmp.type == 8` would remove. The reply disappears from that view even though the original capture still contains it. Before reporting a dropped packet from two separate taps, compare capture filters, snap lengths, clocks and visible directions.

The [lab verification script](../curriculum-evidence/verify.py) checks the paired identity fields and VLAN transitions from the original archive. Local verification used TShark 4.6.9. The forwarding model is grounded in [RFC 1812 §5.2.1](https://www.rfc-editor.org/rfc/rfc1812.html#section-5.2.1) and its [TTL forwarding rule](https://www.rfc-editor.org/rfc/rfc1812.html#section-5.3.1).
