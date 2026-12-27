# Read neighbor resolution and model independent IPv6 timers

Allow about 12 minutes. The [archived packet capture](https://itverse-production.up.railway.app/captures/packet-foundations/download) comes from the two-host packet foundations lab. Read it offline with Wireshark or TShark. Use the [interactive IPv6 lesson](https://itverse-production.up.railway.app/lessons/network-ipv6-address-and-neighbor-state?mode=visual) for the timer exercise.

## Read the recorded exchange

Predict the target address in frames 5 and 6. Then run the filter from the repository root or apply it in Wireshark.

```sh
tshark -n -r networking-labs/packet-foundations/foundations.pcap \
  -Y 'frame.number == 5 or frame.number == 6' \
  -T fields -e frame.number -e ipv6.src -e ipv6.dst -e ipv6.hlim \
  -e icmpv6.type -e icmpv6.nd.ns.target_address -e icmpv6.nd.na.target_address
```

| Frame | IPv6 source | IPv6 destination | Hop Limit | ICMPv6 type | Target |
| ---: | --- | --- | ---: | --- | --- |
| 5 | `2001:db8:1::10` | `ff02::1:ff00:11` | 255 | 135, Neighbor Solicitation | `2001:db8:1::11` |
| 6 | `2001:db8:1::11` | `2001:db8:1::10` | 255 | 136, Neighbor Advertisement | `2001:db8:1::11` |

The multicast destination of frame 5 and its target field are different. Frame 5 already has a configured source, so it is ordinary neighbor resolution. A modeled Duplicate Address Detection solicitation for the same target would use the unspecified IPv6 source `::`. The capture has no Router Advertisements in this exchange, so it provides no router or address lifetime measurements.

## Change one clock in the model

Copy the `slaac_lifetime_model.py` example from the lesson. Its paper clock starts at a fresh advertisement. It uses preferred lifetime 300 seconds, valid lifetime 600 seconds, Router Lifetime 180 seconds, and an assumed neighbor reachability boundary of 30 seconds. The model sends no traffic.

1. Predict the router and address states at 180 seconds. The default-router entry has expired and the address is still preferred.
2. Predict the states at 300 seconds. The valid address is now deprecated. The neighbor being STALE describes recent reachability evidence, rather than whether its address is valid.
3. Set the Router Lifetime to 900 and test 650 seconds. The address is invalid while the default-router entry still exists.

The repository checker verifies the stored trace, including the neighboring IPv6 echo packet and the distinct targets in frames 5 and 6.

```sh
python3 networking-labs/curriculum-evidence/verify.py
```

The model follows [RFC 4861 §4.2](https://www.rfc-editor.org/rfc/rfc4861.html#section-4.2), [RFC 4861 §7.3](https://www.rfc-editor.org/rfc/rfc4861.html#section-7.3), and [RFC 4862 §§5.4–5.5](https://www.rfc-editor.org/rfc/rfc4862.html#section-5.4). Local verification used TShark 4.6.9.
