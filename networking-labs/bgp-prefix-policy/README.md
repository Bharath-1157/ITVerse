# Verify BGP route policy, withdrawal, and recovery

This isolated lab uses two FRRouting 10.7.1 routers and one private veth link. The exercise distinguishes a local import-policy denial from a withdrawal sent by the originator. In both cases, the peer session stays Established while the selected route disappears from FRR and the Linux routing table. Frame observations below come from [GitHub Actions run 51984365682](https://github.com/Bharath-1157/ITVerse/actions/runs/51984365682).

```text
AS 64512 / r1                                            r2 / AS 64513
lo 198.51.100.1/32                                      lo 198.51.100.2/32
eth1 192.0.2.1/30 ─────── private IPv4 link ─────────── eth1 192.0.2.2/30
              R1 accepts only 198.51.100.2/32 from R2.
              R2 accepts only 198.51.100.1/32 from R1.
```

## Reproduce the lab

Use a disposable Linux machine with Docker, Containerlab 0.83, iproute2, tcpdump, TShark and Python 3. The host can pull the named image. The routers have no management network, published ports or external route. Containerlab receives the two startup configurations, and the script uses a unique topology name and removes the lab at exit.

```sh
output="$(mktemp -d)/evidence"
sudo bash networking-labs/bgp-prefix-policy/lab.sh "$output"
python3 networking-labs/bgp-prefix-policy/verify.py "$output/bgp-policy.pcap"
```

[Topology](bgp.clab.yml) · [R1 configuration](r1.conf) · [R2 configuration](r2.conf) · [Lab workflow](../../.github/workflows/bgp-lab.yml)

## Compare three independent signals

1. Check the BGP neighbor state, FRR's selected route, and the Linux kernel route individually. Baseline R1 learns `198.51.100.2/32` via `192.0.2.2` on `eth1`. R2 learns the opposite loopback via `192.0.2.1`. The lab then resets the private session once to capture the initial OPENs. All policy and origination steps that follow preserve the resulting BGP session.
2. R1 adds `seq 5 deny 198.51.100.2/32` ahead of the existing sequence 10 permit, then runs an inbound soft refresh. R2 still sends its advertisement, but R1 does not install it. Removing sequence 5 and refreshing again restores the selected and installed route. The two refresh rounds show how the same advertisement can have different local outcomes.
3. R2 removes its `network 198.51.100.2/32` statement from the IPv4 unicast address family while keeping its loopback and peering interface up. R2 sends a BGP UPDATE explicitly withdrawing the route. Reintroducing the network statement restores the advertisement and installation.

Examples to run inside the appropriate disposable router. The shell script uses `vtysh -c` for FRR and enters the router's namespace for the Linux check.

```text
show bgp neighbors 192.0.2.2
show ip prefix-list FROM-R2
show ip route bgp
```

```sh
ip -4 route show exact 198.51.100.2/32
```

During the local deny and remote withdrawal phases, the kernel query returns no exact route while the neighbor remains Established. Compare the order of the policy operations in the validation transcript with the sourced BGP UPDATE before assigning the cause.

## Decode the captured messages

Open `bgp-policy.pcap` or use TShark. The tested file has 52 Ethernet frames captured at R1's `eth1` interface. BGP runs inside TCP. One TCP payload can carry multiple BGP messages, each with its own 16-byte marker, 2-byte Length and 1-byte Type. Use stream 1 in this recorded file to follow the successful session past the reset and a competing TCP connection.

| Frames | BGP observation |
| --- | --- |
| 9, 11 | R2 and R1 OPEN in the successful stream. Each is 99 BGP bytes, with BGP version 4, a 180-second Hold Time, and 70 optional parameter bytes. The ASNs are 64513 and 64512. The router IDs are the peers' loopbacks. |
| 16, 20 | The two directions exchange 19-byte KEEPALIVEs. Each message consists of just the common BGP header. The corresponding Ethernet frames are 85 bytes. |
| 25–26 | Each peer advertises its loopback in a 56-byte UPDATE followed by a 23-byte IPv4 End-of-RIB marker within the same TCP payload. The marker is an empty UPDATE. It is a separate BGP message even when it shares the frame. |
| 29, 31, 33 and 39, 41, 43 | R1 requests IPv4 unicast refresh with AFI 1, SAFI 1, subtype 0. R2 begins enhanced refresh with subtype 1, replays its prefix advertisement and ends with subtype 2. Each refresh message is 23 BGP bytes. |
| 49 | R2 sends a 28-byte UPDATE with 5 withdrawn-route bytes and 0 path-attribute bytes. The five bytes hold the /32 length and four address octets for `198.51.100.2/32`. The captured Ethernet frame is 94 bytes. |
| 51 | R2 restores `198.51.100.2/32` in a 56-byte UPDATE with next hop `192.0.2.2` and AS_PATH 64513. The captured Ethernet frame is 122 bytes. |

```text
tcp.stream == 1 && bgp.type == 1
tcp.stream == 1 && bgp.type == 4
tcp.stream == 1 && bgp.type == 5
tcp.stream == 1 && bgp.type == 2 && bgp.withdrawn_prefix == 198.51.100.2
tcp.stream == 1 && bgp.type == 2 && bgp.nlri_prefix == 198.51.100.2
```

The [reference run](https://github.com/Bharath-1157/ITVerse/actions/runs/51984365682) used Linux 7.0.0-1020-azure, Containerlab 0.83.0, FRRouting 10.7.1 and TShark 4.2.2. The test generated only private lab traffic. SHA-256 for this exact file is `87a9788bf27d5f2f9bce467e6f127a0298577dd4d39601bc4c60102667c022c0`. Frame numbers, MAC addresses, and TCP grouping can vary between runs.

[RFC 4271 §4 · BGP message formats](https://www.rfc-editor.org/rfc/rfc4271.html#section-4) · [RFC 2918 §3 · Route Refresh](https://www.rfc-editor.org/rfc/rfc2918.html#section-3) · [RFC 7313 §3.2 · Enhanced refresh subtypes](https://www.rfc-editor.org/rfc/rfc7313.html#section-3.2) · [RFC 4724 §2 · End-of-RIB](https://www.rfc-editor.org/rfc/rfc4724.html#section-2) · [FRRouting · Prefix lists](https://docs.frrouting.org/en/stable-10.0/filter.html#ip-prefix-list)
