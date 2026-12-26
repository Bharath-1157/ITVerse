# Verify IPv6 OSPF adjacency and recovery

Run this topology on a private Linux lab host with Docker, [Containerlab 0.83.0](https://containerlab.dev/rn/0.83/), Linux iproute2, iputils ping, and TShark. The topology uses the FRRouting 10.7.1 image, disables Docker management networking, and publishes no ports. Registry access is needed to obtain the pinned image.

```text
IPv6 loopback 2001:db8:1::1/128                       IPv6 loopback 2001:db8:1::2/128
          Router ID 198.51.100.1                     Router ID 198.51.100.2
                r1 eth1 ───────── OSPFv3 area 0 ───────── r2 eth1
                         IPv6 link-local on both ends
```

Each eth1 obtains a link-local address inside its own network namespace. A Router ID is displayed like IPv4 but does not set an IPv4 address on the link. A different address belongs to each passive loopback, whose prefix is advertised without sending Hellos on lo. Both physical interfaces use point-to-point network type and IPv6 unicast instance 0. For this isolated experiment, the Hello and Dead intervals are set to two and eight seconds.

## Run the checked scenario

From this directory:

```sh
sudo bash validate.sh ./new-evidence
```

The validator waits for both routers to become Full, verifies the exact peer /128 in FRR and Linux, and pings from each loopback to the other. It then takes r1 eth1 down, checks that the peer routes disappear, brings the link up, and verifies recovery before capturing Hellos. The shell uses relative stages but only deletes its own staged topology and refuses to overwrite the output destination. Output includes a pcapng capture, a CSV of decoded Hello fields, a transcript, and a SHA-256 checksum.

## Inspect the control plane and forwarding state

If running the topology manually, run these checks before removing it:

```sh
sudo containerlab deploy -t ospfv3.clab.yml
sudo docker exec clab-itverse-ospfv3-r1 vtysh -c 'show ipv6 ospf6 neighbor'
sudo docker exec clab-itverse-ospfv3-r1 vtysh -c 'show ipv6 ospf6 database intra-prefix'
sudo docker exec clab-itverse-ospfv3-r1 vtysh -c 'show ipv6 route ospf6'
PID=$(sudo docker inspect -f '{{.State.Pid}}' clab-itverse-ospfv3-r1)
sudo nsenter -t "$PID" -n ip -6 route show exact 2001:db8:1::2/128
sudo containerlab destroy -t ospfv3.clab.yml --cleanup
```

1. Confirm Router ID 198.51.100.2 on r1, with role/state beginning Full. Then locate the remote loopback in the prefix database.
2. Locate the learned 2001:db8:1::2/128 and its link-local next hop on eth1. Match the inverse state on r2. A successful ping verifies the route can carry the isolated test data.
3. Read `new-evidence/ospfv3-link.pcapng` using display filter `ospf.version == 3 && ospf.msg == 1 && ipv6.dst == ff02::5`. Compare the IPv6 source, OSPF Router ID, interface ID, and neighbor Router ID for both senders.
4. Compute OSPF length as the 16-byte common header, 20 fixed Hello bytes, and four bytes for the reciprocal Router ID. In the one-neighbor base case, the 40-byte IPv6 header and 14-byte Ethernet header yield a 94-byte capture when FCS and tags are absent.
5. Compare the corresponding [OSPFv2 capture](../ospf-basics/ospf-link.pcapng). Its Router ID remains 32 bits. Its Hello has a Network Mask rather than an Interface ID and it uses IPv4 forwarding.

The capture is intentionally scoped to post-recovery behavior. The validator transcript records the down and recovered forwarding states.

[RFC 5340, OSPF for IPv6](https://www.rfc-editor.org/rfc/rfc5340.html) · [FRRouting 10.7 OSPFv3 commands](https://docs.frrouting.org/en/stable-10.7/ospf6d.html)

## Verified reference run

Run [51986293901](https://github.com/Bharath-1157/ITVerse/actions/runs/51986293901) passed with Linux 7.0.0-1020-azure, Containerlab 0.83.0, FRRouting 10.7.1, and TShark 4.2.2. Both routers reached Full, installed the opposite /128, withdrew it with the link down, then recovered it. Loopback probes succeeded in both directions before and after the outage.

The 12-frame artifact contains eight 94-byte Hellos, two Link State Acknowledgments, and two IPv6 Neighbor Discovery packets. The SHA-256 is `a024ee171e1860ab63ea5589dd51d75388280c48e05a81bb5341114c549d94f7`. For other tested scenarios, see the [lab validation report](../../docs/LAB_VALIDATION_REPORT.md).
