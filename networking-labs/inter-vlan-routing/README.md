# Route between two VLANs and diagnose a failed path

Use an isolated Linux VM with iproute2, iputils ping, tcpdump, TShark and Python 3. The lab creates a VLAN-aware bridge, a router and two endpoints in four new network namespaces. Existing host interfaces stay outside the lab.

```text
192.0.2.10/24                                             198.51.100.20/24
GW 192.0.2.1                                               GW 198.51.100.1
      client ─ untagged VLAN 10 ─ br0 ─ untagged VLAN 20 ─ server
                                   │                           loopback 203.0.113.77/32
                                   └── tagged VLANs 10 and 20 ── router lan
                                                                 lan.10 192.0.2.1/24
                                                                 lan.20 198.51.100.1/24
```

## Run the lab

```sh
sudo bash lab.sh /absolute/path/to/new-inter-vlan.pcap
python3 verify.py /absolute/path/to/new-inter-vlan.pcap
```

The script prints the VLAN table, verifies a static route to the remote loopback, breaks and restores forwarding, then checks an IPv4 MTU failure. The shell removes the lab namespaces on exit. [Full Linux configuration](lab.sh)

## Work through routing and failure

1. VLAN 10 and 20 are untagged on separate host ports. The router trunk carries both VLANs tagged. Read `bridge -n "$switch" vlan show` in the script. Each access port has one PVID; the trunk has both VIDs with no untagged flag.
2. The client sends frames to the MAC address of 192.0.2.1. The router looks up the destination IP, decrements its TTL and rewrites Ethernet addresses for VLAN 20. Inspect frames 3 and 6 in the recorded capture, then explain which address stayed the same.
3. The static route `203.0.113.0/24 via 198.51.100.20` sends the remote loopback traffic toward the server. The temporary /32 blackhole wins on prefix length. The route to 198.51.100.20 still works. Remove the exact /32 to recover the /24 path.
4. Deleting VLAN 20 from the trunk breaks the remote path while the client can still ping 192.0.2.1. Restore the VLAN membership and repeat the end-to-end probe.
5. With `lan.20` set to 1,200 bytes, a 1,200-byte `ping -s` payload produces a 1,228-byte IPv4 packet when there are no IPv4 options. With DF set, the router returns ICMP Type 3 Code 4. A 1,172-byte payload fits after adding a 20-byte IP header and 8-byte ICMP header. Compare frames 72–75.

The first capture comes from a real CI run; a local run can choose different MACs, identifiers and frame numbers. [Original PCAP](inter-vlan.pcap) · [Linux CI evidence](https://github.com/Bharath-1157/ITVerse/actions/runs/51983443292)

[Compare the request and reply across the two tagged views](COMPARE_TAGGED_VIEWS.md) using the original PCAP. This exercise runs offline with TShark.

[IPv4 forwarding requirements, RFC 1812](https://www.rfc-editor.org/rfc/rfc1812.html#section-5) · [Path MTU Discovery, RFC 1191](https://www.rfc-editor.org/rfc/rfc1191.html#section-4) · [IEEE 802.1Q-2022](https://standards.ieee.org/ieee/802.1Q/10323/)
