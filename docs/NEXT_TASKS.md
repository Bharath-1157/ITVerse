# ITVerse remaining work

ITVerse now has 318 lessons and 1,625 scored questions across 132 published course modules. The 12 programming courses publish 278 lessons across 105 modules, and Networking publishes 40 lessons across 27. Every module has at least one lesson. Each of the 318 lessons has a walkthrough, a runnable CLI or browser exercise, and separate study and practice estimates. The course checklist links 1,067 of 1,286 identified concepts to published lessons. The wider audit also tracks 43 cross-course Computer science topics. The full publication gates are still open. [Curriculum gap review](CURRICULUM_GAP_REVIEW.md) · [Programming matrix](CURRICULUM_COMPLETION_MATRIX.md) · [Networking matrix](NETWORKING_COVERAGE_MATRIX.md)

The benchmark audit records individual lesson evidence for all 318 lessons. The redesigned Arcade now has an editable project and professional boss for every programming course and Networking. Continue with the lessons still missing independent examples, richer traces, and worked practice tiers. Native workspaces currently run with downloadable checkers. [Lesson benchmark matrix](LESSON_BENCHMARK_MATRIX.md) · [Arcade coverage](ARCADE_COVERAGE.md)

The programming audit found 12 priority gaps absent from the inventory and verified one previously unmapped Python topic through an improved lesson. The C23 arithmetic lesson added a second newly verified topic. The checklist now has 231 missing topics and 985 linked topics awaiting review across all subjects. Review evidence reopens when the material changes. [Programming curriculum audit](curriculum-audit/README.md) · [Earlier batch evidence](CURRICULUM_GAP_REVIEW.md)

The [master scope plan](CURRICULUM_SCOPE_PLAN.md) tracks the language and protocol registers, glossary, C23 lesson, and SCTP lab and identifies the next education modules.

## Start here

1. Add projects at the missing levels. Python, TypeScript, HTML, CSS, and SQL need interview projects. CSS needs an intermediate project. Build normal and failure fixtures and link progress to each course. [Project matrix](CURRICULUM_COMPLETION_MATRIX.md)
2. Extend the tested OSPFv2 and OSPFv3 baselines with full initial database exchange captures, a timer mismatch exercise, and multiple areas. [OSPFv2 lab](../networking-labs/ospf-basics/) · [OSPFv3 lab](../networking-labs/ospfv3-basics/) · [Lab evidence](LAB_VALIDATION_REPORT.md)
3. Add a three-node EVPN control-plane lab to the verified static VXLAN and eBGP examples. Verify type 2 and type 3 routes and inner/outer packet sizing. Continue with a measured multi-site capstone and reproducible rollback. [VXLAN lab](../networking-labs/vxlan-overlay/) · [eBGP policy lab](../networking-labs/bgp-prefix-policy/)
4. Expand hands-on assessment and failure-case coverage. Continue production backup scheduling, a restore drill, and private Mentor evaluation. [Deployment status](DEPLOYMENT_STATUS.md) · [Mentor setup](mentor.md)

## Programming course backlog

All programming modules now have lessons. The staged expansion starts with the baseline review and C validation. The audit maps the requested concepts to existing instruction and gaps for all 12 courses. [Expansion audit](PROGRAMMING_EXPANSION_AUDIT.md) · [Stage results](PROGRAMMING_EXPANSION_STATUS.md) · [Programming syllabus source](../curriculum/syllabi/programming.json)

| Course | Lessons | Next depth work |
| --- | ---: | --- |
| C | 44 | C chapter gate passed locally. Extend platform coverage beyond the checked Unix toolchains and add more guided projects and instrumented capstone practice. |
| C++ | 23 | Classes, inheritance and polymorphism, smart pointers, value categories, exception guarantees, operator overloading, C++20 concepts and ranges, implemented C++23 features, concurrency and profiling. |
| Python | 32 | Virtual environments, package builds, decorators and class design, threading and multiprocessing, profiling, API development and network automation with local test fixtures. |
| Java | 23 | Interfaces, generic variance, collection tradeoffs, JVM memory and GC, concurrency beyond futures, JUnit, profiling and a tested Spring service. |
| JavaScript | 23 | Prototypes, DOM and event propagation, browser rendering, Fetch failure handling, Node streams, testing and browser performance. |
| TypeScript | 19 | Mapped, conditional and utility types, the boundary between validation and static types, declarations, compiler configuration, decorators where supported, and type-safe application architecture. |
| HTML | 18 | Semantic documents, metadata and SEO, multimedia, Canvas alternatives, international text and keyboard and assistive-technology checks. |
| CSS | 17 | Positioning, custom properties, theme architecture, layout and painting, transitions, animation costs, motion preferences and browser compatibility. |
| SQL | 23 | DDL, DML, DCL and TCL in PostgreSQL, normalization, permissions, isolation, migration recovery, query plans on realistic data and optimization. |
| Bash | 17 | Expansion, arrays, functions and scope, `grep`, `sed` and `find`, process lifecycle, signals, cron, idempotency and operational logs. |
| Go | 20 | Structs and methods, generics, packages and modules, streaming I/O, cancellation across services, table-driven tests, races and profiling. |
| Rust | 19 | Cargo, enums and patterns, smart pointers, generic bounds, async runtimes, unsafe and FFI contracts, compiler diagnostics and performance. |

### Projects and course integration

- The 12 courses currently publish 47 projects. Another 193 projects would meet the current per-course target. The target is five beginner, five intermediate, five advanced and five interview projects for each course. Per-level counts are in the programming matrix. [Existing project inventory](../curriculum/projects/programming.json)
- Give each project requirements, prerequisites, implementation steps, runnable source, explanations, normal and failure fixtures, test instructions and extension challenges. Teach one concept at a time in starter projects, combine modules in intermediate projects, and require tradeoff and operational reasoning in advanced and interview projects.
- The project library filters by course and level. Keep every new project discoverable through these filters and use exact fixture results on the relevant toolchain. Add formative grading, expected time and solution review to larger projects as they arrive. [Project checker](../scripts/check-projects.mjs)
- Schedule shared computer-science paths for data structures and algorithms, operating systems, Linux, databases, computer architecture and system design. Map their prerequisites and practice to careers and link related programming lessons. Keep learner progress per account as the shared content grows.

### Chapter and question gates

- All 278 programming lessons pass the structural benchmark audit. Continue the editorial review of example depth and pacing. Add two or more working examples per programming chapter, line-by-line explanation, implementation details appropriate to level, practical uses, common mistakes, diagnostics, coding practice and an independent mini-project. Review the remaining lessons against the same checklist.
- The programming audit registers 409 native examples and 58 browser fixtures with 201 assertions, including SQLite and PostgreSQL workflows. Chromium checks authored HTML/CSS behavior, the diagram controls, code editor, and quiz progress. Add fixture coverage for further supporting examples and device-specific practice. Add standards validation and verify representative lessons in additional browsers. Run strict compilation, failure fixtures and standard-library tests for the other languages, and exercise PostgreSQL lessons on the documented server version. Record exact toolchain versions. [Lesson checker](../scripts/check-lessons.mjs) · [CI workflow](../.github/workflows/ci.yml)
- The assessment bank contains 1,625 questions, with 1,457 programming questions and 168 networking questions. Add questions grounded in actual chapter examples and extend scoring beyond choice questions to code and debugging, packet analysis, CLI diagnosis, configuration and operational scenarios. Each scored task needs a verified explanation, a rubric where appropriate and evidence that incorrect and partial submissions are handled consistently.
- Track accuracy by topic and improvement across revisions, and show skill mastery and interview readiness with the underlying practice evidence. Verify that retakes, insufficient evidence, curriculum revisions and independent learner accounts produce the right summaries. Keep untrusted code grading in a separate isolated worker if browser execution is introduced.
- Expand the existing walkthroughs for deeper memory, thread and runtime cases. Give each a text alternative, a walkthrough and a lesson link. Review keyboard, screen-reader, narrow-screen and reduced-motion behavior.
- Record source owner, access date, version or section and authority for each technical claim. Use language specifications, maintainer documentation and official standards first, with secondary reading where it adds context. Expand CI checks for broken references, missing media and lab artifacts, duplicate or unmapped chapters, invalid prerequisites and incomplete assessments. Generate the reference index after each publication batch. [Content guide](content.md) · [Source index](SOURCE_REFERENCE_INDEX.md)

## Networking chapters from fundamentals to expert level

All 27 modules have published lessons. The remaining work is to cover each scope in depth with theory, visuals, configuration, failure diagnosis, captures, labs and assessments. The level numbers below describe the learning progression. [Networking syllabus source](../curriculum/syllabi/networking.json)

| Level | Remaining chapter work |
| --- | --- |
| 0 · Computers and communication | Extend the first offline diagnosis with a guided two-host exercise and extra practice reading binary, hexadecimal and local address information. |
| 1 · Fundamentals | Add IPv6 addressing and subnetting practice, CIDR, default gateways, MTU and MSS, fragmentation, and public versus private addressing. |
| 2 · Models and encapsulation | Extend the interactive OSI walkthrough with the roles, addresses, data units and failure symptoms of each layer. Add real request and reply bytes with a TCP/IP crosswalk. |
| 3 · Ethernet and switching | Add complete bridge, VLAN and QinQ cases, STP, RSTP and MSTP topology changes, LACP failures, LLDP and CDP frame decoding, 802.1X and PPPoE, storm control and port security. |
| 4 · IP forwarding and reachability | Teach longest-prefix match, route preference across platforms, inter-VLAN, VRF, IPv6/NDP, PMTUD, ECMP, NAT/PAT, BFD and gateway redundancy through tables and traces. |
| 5 · Transport and application traffic | Cover TCP windows, retransmission and congestion, UDP sockets, QUIC, session timeouts, encodings, DNS, DHCP and DHCPv6, HTTP, TLS, SSH, NTP and network management. |
| 6 · Routing protocols | Create RIP, RIPng, MP-BGP, EIGRP and PIM chapters and close the advanced gaps below. Add real IGMP, BFD and IS-IS operation and diagnosis. |
| 7 · Enterprise operations | Add segmentation and redundancy, ACLs, stateful firewall policy, route redistribution, QoS classification, marking, queuing, policing and shaping with failure and recovery. |
| 8 · Data center and service provider | Build a leaf–spine underlay, VXLAN/VTEP/VNI, EVPN route types, multihoming, MAC mobility, anycast gateway and symmetric/asymmetric IRB. Add MPLS label stack, LDP, RSVP-TE and L2VPN/L3VPN with MP-BGP. |
| 9 · Defensive operations | Add RADIUS, TACACS+, IPsec and secure management architecture, segmentation verification, control-plane protection and safe defensive diagnosis. |
| 10 · Linux, automation and network operating systems | Add Linux networking and namespace workflows, Netmiko, NAPALM, Ansible, REST, NETCONF, RESTCONF, YANG and telemetry. Add release-specific SONiC CLI, SWSS and database flows, and FRR Zebra, OSPF/BGP daemon integration and diagnostics. |
| 11 · Production operations | Add baselines, telemetry triage, change review, configuration rollback, convergence measurement, alerting and incident runbooks. |
| 12 · Expert engineering | Create a multi-site capstone with underlay and overlay design, policy, redundancy, packet evidence, capacity and convergence measurements, failure recovery and an interview defense. |

### Routing protocol validation tracks

- OSPFv2 and OSPFv3 need separate adjacency, database exchange and troubleshooting sequences. Cover router IDs, network types, timers, all five packet types, neighbor states, DR/BDR, LSAs and flooding, SPF, ABR/ASBR, area types, virtual links and authentication. Verify with health, mismatch, disconnection and reconvergence cases.
- BGP needs eBGP and iBGP, OPEN/UPDATE/KEEPALIVE/NOTIFICATION, path attributes and selection, route reflectors and confederations, filters and policy, IPv6 and EVPN address families, graceful restart and BFD integration. Verify applied policy in routing and forwarding tables and in a capture before and after withdrawal.
- For RIP, RIPng, IS-IS, EIGRP, BFD, PIM and IGMP, document standards and implementation scope, architecture, message formats and field widths, state, neighbors and timers, path or membership decisions, positive and failure cases, captures, recovery and interview exercises.

### Wire formats, CLI, captures and labs

- There are 39 field guides, 76 indexed RFCs and 16 wire layouts, ten verified against specific frames. Add layouts for ICMPv6, PPPoE, 802.1X, STP variants, LLDP/CDP, LACP, DHCP/DHCPv6, TLS, OSPF variants, IS-IS, BFD, MPLS and scoped message types beyond the existing decoders. Record offsets, widths, byte order, reserved and example values, standards sections and decoder mappings. Verify layout lengths with independent decoders and explain header, payload, Ethernet frame and on-wire lengths, plus options, tags, padding, FCS, MTU and fragmentation where applicable. [Packet layouts](../curriculum/diagrams/packet-layouts.json)
- For each supported CLI configuration, include topology, roles, address plan, full configuration, explanation, expected outputs, verification, failure and rollback. Run FRR and Linux iproute2 first, then relevant Cisco IOS/IOS XE/NX-OS, SONiC and Junos on named versions and permitted images or hardware. Source-check unsupported environments and record them as **VALIDATION PENDING** or **BLOCKED** with the exact dependency. Archive sanitized transcripts and the artifact or CI run with the observed outcome.
- The real packet foundations lab covers ARP, IPv4 and ICMP, IPv6 and ICMPv6 neighbor discovery, TCP setup and close, HTTP, DNS over UDP, and a closed-listener failure. The capture library additionally covers OSPF after recovery, tagged IPv4 routing/MTU, TCP retransmission, static VXLAN and eBGP policy. Add DHCP, DHCPv6, TLS, STP/RSTP, LLDP, the full OSPF exchange, multicast and EVPN control traffic. Each capture needs its topology, generation recipe, tool versions, checksum, filters, expected decoded fields and failure analysis. [Packet foundations run](https://github.com/Bharath-1157/ITVerse/actions/runs/51976747679) · [Capture inventory](../curriculum/diagrams/captures.json)
- Extend the validated labs with STP/RSTP convergence, LACP, full OSPFv3 database exchange, VRF isolation, DHCP/DHCPv6, NAT and ACL, IPv6 and BFD, multicast, EVPN and an integrated cross-layer investigation. Keep pinned images, addressing and topology files, automated success and failure assertions, packet evidence and cleanup. Record runtime, versions and actual observations for each independently executed lab. [Lab validation report](LAB_VALIDATION_REPORT.md)

## Production and Mentor release gates

| Priority | Remaining work | Evidence needed |
| --- | --- | --- |
| 1 · Backups and restore | Schedule the SQLite snapshot on the Railway volume, transfer backups to restricted off-instance storage, and set retention and alerting. | Record a successful scheduled snapshot with integrity output. Restore to an isolated service, verify the database and representative account records, and measure data loss and recovery time against agreed targets. [Deployment instructions](deployment.md) |
| 1 · Release automation | Connect validated commits to Railway deployment and document rollback. The deployed revision uses non-legacy settings and preserved the learner volume. | Verify a CI-driven deploy and a staged rollback with data intact. Track runtime and image versions. [Deployment status](DEPLOYMENT_STATUS.md) |
| 1 · Public learner smoke | Production signup, quiz, bookmarks, notes and last-opened lesson resume passed. Add within-lesson resume and broader two-device checks. | Verify per-account isolation from two live browser profiles and add public mobile and keyboard regressions across the full learner flow. |
| 2 · Account operations | Add email verification, password recovery, edge rate limits, service logging and monitoring, capacity tests and downtime alerting. | Test delivery, token expiry and reuse, session invalidation and generic responses, rate limits across accounts, privacy-safe logs, load on a realistic data set and receipt of a controlled alert. |
| 2 · Public Mentor | Configure a private reachable Ollama instance and a tested open-weight model using `ITVERSE_MENTOR_ORIGIN` and `ITVERSE_MENTOR_MODEL`. Extend retrieval to reviewed standard excerpts and lesson context, and design vetted handling for snippets and captures. | The inference endpoint and model remain unconfigured. Run real-provider tests against lesson, RFC/field, OSPF-state, C debugging, approved capture, hint, interview and revision-plan questions. Score factual correctness, grounding and citations. Verify unsupported answers, timeout, request limits and behavior for controlled prompt-injection attempts. Record exact model and policy for retention and logging. [Mentor setup](mentor.md) |
| 3 · Hosted practice and learning paths | Implement isolated execution for learner code and hosted labs if enabled, and expand career-based recommendations across programming, networking and computer science. | Prove execution quotas, isolation between accounts, bounded lifetime and cleanup. Test that distinct goals, progress and weak topics yield different recommendations across sessions. |

After each batch, update the two completion matrices, source index, lab validation report and deployment status as applicable. Link exact test runs and commit evidence for completed work, record dependencies for blocked work and revise this file to name the next uncovered module, exercise or release gate. [Programming matrix](CURRICULUM_COMPLETION_MATRIX.md) · [Networking matrix](NETWORKING_COVERAGE_MATRIX.md) · [Lab report](LAB_VALIDATION_REPORT.md) · [Deployment status](DEPLOYMENT_STATUS.md)
