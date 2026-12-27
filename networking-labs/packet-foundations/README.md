# Packet foundations on a real Ethernet trace

**Difficulty** Beginner, with an intermediate troubleshooting exercise. Allow about 35 minutes including the capture walkthrough.

**Goal** Use actual packets to distinguish link-layer address resolution, IP reachability, TCP and application availability. Decode one DNS exchange and explain why an open or closed TCP listener does not change the reachability of the IP address.

## Topology

```text
client namespace       point-to-point veth pair         server namespace
eth1 ------------------------------------------------------------- eth1
02:00:00:00:00:0a                                         02:00:00:00:00:0b
192.0.2.10/24                                               192.0.2.11/24
2001:db8:1::10/64                                        2001:db8:1::11/64
tcpdump here                                            TCP 8080 HTTP
                                                        UDP 53 DNS
```

The client and server have separate Linux network stacks. Both sides have a directly connected route and there is no default route, bridge to the host, physical interface, uplink, or upstream DNS resolver. Their addresses are reserved for documentation. The DNS name `itverse.test.` is a private fixture for this lab. The only traffic captured is from Linux and the test client/server processes on this virtual Ethernet cable.

## Requirements and execution

Use a disposable Linux VM with IPv6 and network namespace support. Install **iproute2**, **iputils-ping**, **tcpdump**, **tshark**, **curl**, **dnsmasq-base**, **dnsutils**, and **python3**. Ubuntu and Debian also need the standard GNU core utilities already present in a normal VM. The namespace and capture setup requires root. Wireshark is useful for exploring the resulting PCAP on your workstation.

From the repository root, run this one command. Use an absent output file with an existing parent directory.

```sh
sudo bash networking-labs/packet-foundations/lab.sh /tmp/foundations.pcap
```

The script creates the namespaces and veth pair, sets addresses, starts the private Python HTTP server and dnsmasq, and waits for capture readiness. It then performs the following operations in order.

1. Resolve the IPv4 peer with ARP, then send ICMP Echo and receive the reply.
2. Resolve the IPv6 peer with a Neighbor Solicitation/Advertisement exchange, then send ICMPv6 Echo.
3. Establish TCP to port 8080. Request `/status` using HTTP/1.1 and let the server close the connection after its response.
4. Send the DNS A question for `itverse.test.` over UDP and receive the record `192.0.2.11`.
5. Stop only the HTTP listener, repeat the HTTP request, and show that TCP fails while an IPv4 ping still succeeds.

The PCAP is written to the requested path only after the automated checks pass. Exit traps stop the three background processes and delete the namespaces created by this run. The script prints its exact tool versions, asserted frame numbers and capture SHA-256. It does not overwrite a preexisting capture.

Recheck a saved file without starting any listeners or requiring root.

```sh
python3 networking-labs/packet-foundations/verify.py /tmp/foundations.pcap
tcpdump -nn -e -vv -r /tmp/foundations.pcap
```

## Wireshark walkthrough

Open the saved PCAP and apply one filter at a time. If the TCP data on port 8080 is shown as TCP only, use **Analyze → Decode As** to associate TCP port 8080 with HTTP. The automated TShark verifier specifies that association explicitly.

For a focused exercise using the published capture, [trace TCP acknowledgments and match a DNS query and reply](TRANSPORT_DNS_WALKTHROUGH.md).

[Inspect the IPv6 Neighbor Solicitation and Advertisement](IPV6_NEIGHBOR_WALKTHROUGH.md) to distinguish ordinary address resolution from a modeled DAD exchange.

| Display filter | Packet fields to inspect | Expected behavior |
| --- | --- | --- |
| `arp` | Ethernet destination; ARP opcode, sender/target protocol address, sender hardware address | A broadcast request for 192.0.2.11 precedes a unicast reply with the server MAC. |
| `icmp.type == 8 or icmp.type == 0` | IPv4 source, destination, protocol; Echo type, identifier and sequence | An Echo Request from .10 and its reply from .11 share the identifier and sequence. Another Echo Reply comes after the failed HTTP connection. |
| `icmpv6.type == 135 or icmpv6.type == 136` | IPv6 next header and ICMPv6 target address | The solicitation uses the target's solicited-node multicast group. The advertisement associates the server address with its Ethernet address. |
| `icmpv6.type == 128 or icmpv6.type == 129` | IPv6 source, destination and payload length; Echo identifier and sequence | Echo follows successful IPv6 neighbor resolution. IPv6 and ICMPv6 use a different wire format from IPv4 and ICMPv4. |
| `tcp.port == 8080` | TCP ports, flags, sequence and acknowledgment numbers, payload length | The successful stream contains SYN, SYN/ACK and ACK, then application data and a FIN. A later connection attempt gets RST on a different stream. |
| `http.request.uri == "/status" or http.response.code == 200` | HTTP method, path, response code and Content-Length | The server responds with status 200 and body `ITVerse packet lab` followed by a line feed. |
| `dns && udp.port == 53` | UDP Length, DNS transaction ID, response bit, question name, response code and A record | The question and answer have the same transaction ID. The answer contains the local server IPv4 address. |

### Read sizes without confusing layers

- With no VLAN tag, the Ethernet source/destination/type header consumes 14 bytes. The ARP payload for Ethernet plus IPv4 uses 28 bytes. Padding applies to physical minimum Ethernet frame size. A veth capture can omit physical padding and the 4-byte FCS. Preamble, SFD and interframe gap are also outside this capture.
- The usual default Linux ping payload is 56 bytes. For this IPv4 packet with no options, add an 8-byte ICMP Echo header and a 20-byte IPv4 header for an 84-byte IP packet. For IPv6, read its 16-bit Payload Length. A standard Echo with the same data has 64 payload bytes within a 104-byte IPv6 packet, before the Ethernet header.
- For TCP, multiply Data Offset by four to find the header length. A SYN can carry options, so compare its Data Offset with that of a data segment instead of assuming a fixed 20-byte header. Wireshark often displays relative sequence numbers. ACK values count accepted bytes plus SYN or FIN when those flags consume sequence space.
- UDP Length includes the 8-byte UDP header. The DNS message starts with a 12-byte header, then variable-length sections. Match query and response by transaction ID and endpoint tuple, not by packet length.
- Virtual link offload can affect captures of checksums or segmentation. A checksum flagged invalid in an outbound software capture alone is not proof of a damaged Ethernet frame.

## Troubleshooting exercise

Predict how the trace changes after the listener stops. Find the server's RST in the later TCP stream and the following ICMPv4 reply. Since the server answers IP traffic and resets the new TCP attempt, the evidence points to a closed port in this controlled setup. Under other conditions a firewall may also issue resets, so compare the trace with the actual listener state before diagnosing a real system.

If there is no DNS answer, first confirm the server socket is bound within the correct namespace, both IPv4 addresses are on the connected link and the question uses the lab name. For a missing IPv6 Echo Reply, inspect Neighbor Solicitation/Advertisement, interface IPv6 addresses and neighbor state before checking higher layers. References for the packet fields include [ARP RFC 826](https://www.rfc-editor.org/rfc/rfc826), [IPv6 RFC 8200](https://www.rfc-editor.org/rfc/rfc8200.html), [IPv6 Neighbor Discovery RFC 4861](https://www.rfc-editor.org/rfc/rfc4861.html#section-7.2), [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5), and [DNS RFC 1035](https://www.rfc-editor.org/rfc/rfc1035.html#section-4.1).

Tooling references: [ip-netns manual](https://man7.org/linux/man-pages/man8/ip-netns.8.html), [dnsmasq manual](https://thekelleys.org.uk/dnsmasq/docs/dnsmasq-man.html), [tcpdump manual](https://www.tcpdump.org/manpages/tcpdump.1.html), and [TShark manual](https://www.wireshark.org/docs/man-pages/tshark.html).
