# Form an OSPF adjacency and read a packet capture

Time estimate is 25 minutes. Deploy two real FRRouting processes, identify an OSPF neighbor, and verify the route learned through that neighbor. Then identify the fields in a Hello packet that correspond to your running configuration.

```text
loopback 198.51.100.1/32                                loopback 198.51.100.2/32
                     r1 eth1 ───────────────── r2 eth1
                 192.0.2.1/30    area 0    192.0.2.2/30
```

The router IDs match their respective loopback addresses. Each loopback is passive, so OSPF advertises it without sending Hello packets on it. The `eth1` link is point to point and uses the backbone area.

## Deploy in a private Linux VM

You need Docker and [Containerlab 0.83 or newer](https://containerlab.dev/rn/0.83/) on a Linux machine or private VM. Use Wireshark or `tcpdump` to read the resulting capture. The topology gives each router its own network namespace and connects the two data interfaces with a virtual link. It disables management networking and publishes no ports. The Docker host needs registry access to download the pinned FRRouting image.

Run these commands from this lab directory.

```sh
sudo containerlab deploy -t ospf.clab.yml
sudo docker exec clab-itverse-ospf-r1 vtysh -c 'show ip ospf neighbor'
sudo docker exec clab-itverse-ospf-r2 vtysh -c 'show ip ospf neighbor'
```

Give the neighbors a few seconds to form an adjacency. Each router should show one neighbor in a state beginning with `Full`, with router ID `198.51.100.2` on r1 and `198.51.100.1` on r2. Note that the neighbor address is its `192.0.2.x` link address.

```sh
sudo docker exec clab-itverse-ospf-r1 vtysh -c 'show ip route ospf'
sudo docker exec clab-itverse-ospf-r2 vtysh -c 'show ip route ospf'
```

On r1, expect `198.51.100.2/32` through `192.0.2.2` on `eth1`. On r2, expect `198.51.100.1/32` through `192.0.2.1`. If a neighbor is missing, compare `show ip ospf interface eth1` on both routers and check that the area, network type, and Hello and Dead intervals agree. If the neighbor is full and the route is missing, check the peer's loopback with `show running-config`.

## Inspect a Hello

Capture only the router to router link. View `ospf-link.pcapng` in Wireshark with display filter `ospf`.

```sh
sudo containerlab capture -t ospf.clab.yml --target r1:eth1 --duration 25s -w ospf-link.pcapng
```

For an offline version, open the bundled [synthetic two-packet sample](hello-sample.pcap) in Wireshark or run `tcpdump -nn -vv -r hello-sample.pcap`. The sample models Hellos on this topology. Use router output in the live lab to confirm adjacency and installed routes.

1. Find one Type 1 Hello from each router. Match the IPv4 source address to the link and the **Source OSPF Router** field to the loopback ID.
2. Check the area ID (`0.0.0.0`) and the IPv4 destination (`224.0.0.5`, AllSPFRouters).
3. Compare the Hello and Dead intervals on both sides. Find the received Hello's neighbor list and confirm it contains the receiving router's ID.
4. Explain why an OSPF route to the peer loopback uses the peer's link IP as the next hop.

## Clean up

```sh
sudo containerlab destroy -t ospf.clab.yml --cleanup
```

Review packet fields and router behavior in the [OSPFv2 specification](https://www.rfc-editor.org/rfc/rfc2328.html#appendix-A.3.2), [FRRouting OSPF reference](https://docs.frrouting.org/en/latest/ospfd.html), [Containerlab FRRouting node docs](https://containerlab.dev/manual/kinds/frr/), and [Containerlab capture reference](https://containerlab.dev/cmd/capture/).
