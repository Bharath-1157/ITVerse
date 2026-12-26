# Verify access VLAN forwarding with a Linux bridge

This lab creates one switch namespace and three hosts linked by virtual Ethernet cables. The switch has no connection to the host LAN or the Internet. On a disposable Linux VM, install iproute2 and iputils, then run:

    sudo bash networking-labs/vlan-forwarding/lab.sh

| Host | Bridge port | Initial VLAN | IPv4 address |
| --- | --- | --- | --- |
| A | p1 | 10 | 192.0.2.10/24 |
| B | p2 | 10 | 192.0.2.11/24 |
| C | p3 | 20 | 192.0.2.12/24 |

The same IPv4 prefix on both VLANs is intentional for this exercise. There is no router. All three hosts treat the others as directly attached and attempt address resolution on their own segment. Membership in the switch therefore determines which hosts can complete ARP and exchange IP packets.

## Predict before running

1. When A talks to B, explain which port receives the broadcast ARP request and why p3 does not.
2. Predict whether A can reach C while p3 is in VLAN 20. Explain why assigning C an address from the same subnet is insufficient.
3. Move p3 to VLAN 10 by letting the script advance. Explain why A can now establish a neighbor entry for C.

## Read the result

The script prints initial membership, asserts the two initial connectivity outcomes, changes p3, and asserts the new outcome. It shows the bridge forwarding database after the final ping. The MAC addresses are assigned when the virtual links are created, so their values vary. For each learned dynamic entry, look for the expected bridge port and VLAN. Ignore permanent or self entries when discussing dynamic learning.

The port change affects only the lab switch namespace. The script clears the test's prior failed neighbor entry before repeating the ping and deletes its own namespaces on exit. It makes no persistent network changes.

The lab covers individual access ports. For tagged trunks, read the [802.1Q field guide](https://itverse-production.up.railway.app/protocols/dot1q) and extend the topology with a second bridge.

[Linux bridge documentation](https://www.kernel.org/doc/html/latest/networking/bridge.html) · [bridge(8)](https://man7.org/linux/man-pages/man8/bridge.8.html) · [ip-netns(8)](https://man7.org/linux/man-pages/man8/ip-netns.8.html)
