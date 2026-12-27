# Source reference index

The [source inventory](source-reference-index.json) indexes 1,211 distinct source locations and records the ITVerse page or syllabus module where each is used. It includes 601 locations with an author-recorded access date. A null field means that metadata is unavailable. Indexing a URL alone provides no evidence of its availability or review date. Generate the inventory after editing references with `node scripts/index-sources.mjs`.

| Source and publisher | Relevant learning material | Authority and revision evidence |
| --- | --- | --- |
| [RFC Editor index](https://www.rfc-editor.org/rfc-index.xml), RFC Editor | [Selected network standards](../curriculum/standards/rfc-index.json), protocol guides and Networking Engineer | Document IDs, publication dates, current status and relationship metadata come from the official index. |
| [IEEE 802.3 Working Group](https://ieee802.org/3/), IEEE | Ethernet frames, physical links and size calculations | Standards working group. Follow the specific publication link in each guide where available. |
| [IEEE 802.1 Working Group](https://1.ieee802.org/), IEEE | Bridges, VLANs, spanning tree, aggregation and link discovery | Working group publications and project pages. Vendor documents supplement operational commands. |
| [FRRouting documentation](https://docs.frrouting.org/), FRRouting | OSPF, BGP, IS-IS, BFD, EVPN and MPLS | Primary documentation for FRR syntax and expected behavior. A documented command has not necessarily been executed. |
| [Wireshark documentation](https://www.wireshark.org/docs/), Wireshark project | Display filters and capture interpretation | Primary tooling documentation. Capture provenance and verification belong in the lab report. |
| [WG14 documents](https://www.open-std.org/jtc1/sc22/wg14/), ISO C working group | C | Language drafts provide normative wording for the stated edition. Compiler behavior is checked separately. |
| [C++ working draft](https://eel.is/c++draft/), WG21 draft distribution | C++ | Section-level working references. Match the lesson's language edition when teaching features introduced later. |
| [Python documentation](https://docs.python.org/3/), Python project | Python | Official language and library documentation. |
| [Java language and APIs](https://docs.oracle.com/en/java/), Oracle | Java | Language and platform references, supplemented by Dev.java and runnable compiler examples. |
| [MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development), Mozilla and contributors | HTML, CSS, JavaScript | Educational reference with links to platform specifications. Browser confirmation accompanies interactive examples. |
| [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html), Microsoft | TypeScript | Language documentation. Compiler checks run separately from runtime checks. |
| [PostgreSQL documentation](https://www.postgresql.org/docs/), PostgreSQL project | SQL and database programming | PostgreSQL-specific semantics. Existing SQLite examples are explicitly identified by engine. |
| [GNU Bash manual](https://www.gnu.org/software/bash/manual/), GNU | Bash | Builtins, expansions and process behavior for Bash. |
| [Go documentation](https://go.dev/doc/), Go project | Go | Official language, tooling and library curriculum. |
| [The Rust Programming Language](https://doc.rust-lang.org/book/), Rust project | Rust | Official training material, complemented by compiler and standard library references. |
| [GeeksforGeeks](https://www.geeksforgeeks.org/), GeeksforGeeks | Optional reading linked from [programming projects](../curriculum/projects/programming.json) | Secondary educational context and exercises. Technical claims are cross-checked with primary documentation. |

Sources are used as research and linked with attribution. ITVerse publishes original explanations, diagrams, examples, configurations and lab notes.
