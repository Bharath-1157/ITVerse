# ITVerse curriculum roadmap

The website’s syllabus is the source of truth for scope. It records 132 modules across 13 paths, including 105 programming modules and 27 networking modules. Each module names the concepts to cover, links to primary references, and lists the lessons learners can open today.

- [Programming syllabi](../curriculum/syllabi/programming.json)
- [Networking syllabus](../curriculum/syllabi/networking.json)
- [Published C lessons](../curriculum/c-developer.json)
- [Published networking lessons](../curriculum/networking-engineer.json)

A module can have published lessons and still have topics left to cover. The published lesson count measures available material. Learner progress measures completed published lessons. Topics with no lessons show **Planned** in the catalog.

## Programming coverage

The path starts with setup and core language behavior, then moves into projects, tests, debugging, and the specialized tools used in that ecosystem. Each syllabus identifies what those stages mean in practice.

| Path | Coverage highlights |
| --- | --- |
| C | Translation units, data representation, functions, memory and lifetimes, records, collections, file I/O, portability, concurrency, debugging and estimation |
| C++ | Values and references, RAII, templates, the standard library, move semantics, algorithms, concurrency, CMake and profiling |
| Java | JVM and bytecode, objects and interfaces, collections and generics, exceptions, streams, I/O, concurrency, build and test tooling |
| Python | Data and control flow, iteration, modules and packaging, collections, typing, tests, concurrency and backend services |
| JavaScript | Values and coercion, closures, promises, event loop, DOM, modules, browser APIs and server projects |
| TypeScript | Inference, narrowing, generics, mapped and conditional types, declaration files, project tooling and runtime boundaries |
| HTML | Semantics, navigation, forms, accessibility, multimedia, metadata and document performance |
| CSS | Cascade, layout, Flexbox, Grid, sizing, responsive design, motion, accessibility and maintainable style systems |
| SQL | Relational design, joins, aggregations, CTEs, windows, constraints, transactions, indexes and query plans |
| Bash | Quoting, expansions, redirection, pipelines, exit status, traps, files, portability and safe automation |
| Go | Modules, interfaces, error handling, goroutines, channels, context, tests and HTTP services |
| Rust | Ownership, borrowing, lifetimes, enums, traits, error handling, iterators, concurrency, Cargo and systems projects |

Publishing order after this release is to deepen C++, Java, and Python with tested projects, then connect the four web paths through a single accessible application project. Add the SQL and Bash automation work next, followed by Go and Rust service and systems projects. The matrices keep advanced material visible from the beginning without marking it as finished.

## Networking coverage

| Section | Key questions |
| --- | --- |
| Foundations and Layer 1 | What changes at each hop? How do media, speed, negotiation, and signal quality affect a link? |
| Layer 2 | How do real frames and tags look? How does the forwarding database learn? What do VLAN, STP, RSTP/MSTP, LACP, LLDP, and CDP messages change? |
| Layer 3 | How are addresses allocated and routes selected? How do ARP, IPv6 ND, OSPF, IS-IS, BGP, BFD, multicast and gateway redundancy create forwarding state? |
| Layer 4 | How do ports, sequence numbers, flow control, congestion and multiplexing affect delivery? |
| Layers 5 and 6 | Where do session state, retries, encoding and TLS belong in deployed stacks? |
| Layer 7 | How do DNS, DHCP, HTTP, SSH, SNMP and other services communicate and fail? |
| Data centers and operations | How do MPLS, VXLAN, EVPN, SONiC, FRRouting, Linux, QoS and automation fit together? |

The networking path uses OSI as a teaching model. Where deployed protocols span model boundaries, lessons explain what actually happens in the TCP/IP stack. Separate IEEE standards, IETF RFCs, vendor implementations and observed capture behavior. [ITU-T X.200](https://www.itu.int/rec/T-REC-X.200) · [RFC 1122](https://www.rfc-editor.org/info/rfc1122/) · [IEEE 802.3 Working Group](https://ieee802.org/3/index.html) · [IEEE 802.1Q](https://1.ieee802.org/maintenance/p802-1q-rev/)

This release deepens physical links and Ethernet switching. The next networking sequence is IPv4 and IPv6 forwarding labs, transport troubleshooting with packet captures, then DNS/DHCP and application traces. Deeper routing and overlay labs follow as their topologies and expected outputs are verified.

## When a lesson is ready

1. Define what learners should be able to explain or do and identify prerequisites.
2. Teach the mechanism with a concrete example and show what happens at each step.
3. Compile or run code against the stated version, or verify networking evidence against a capture, trace, topology, or standard. Label illustrative output and note the limits of simulations.
4. Add an exercise with an observable result and questions that assess explanation and troubleshooting as well as recall.
5. Review the answer keys, reference links, keyboard access, and mobile reading flow before publishing.
