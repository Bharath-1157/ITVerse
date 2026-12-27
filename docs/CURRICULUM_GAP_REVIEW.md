# Curriculum gap review

The v0.14 teaching batches added 37 lessons and took 108 topics through explanation, runnable example, visualization, practice, assessment, and source review. Of those, 84 needed a lesson mapping and 24 already had a link. At that release, the checklist had 111 fully reviewed topics, 985 linked topics awaiting review, and 221 topics still without a lesson. It tracks 1,317 records across all 12 programming courses, Networking, and Computer science. [Live checklist](https://itverse-production.up.railway.app/coverage) · [Download checklist data](https://itverse-production.up.railway.app/coverage/checklist.json)

The [programming curriculum audit](curriculum-audit/README.md) records the subsequent topic-tree review and evidence rules.

## Verified teaching batches

| Scope | Previously missing that passed | Previously linked that passed | Example and practice evidence |
| --- | ---: | ---: | --- |
| C, C++, and Python | 13 | 4 | Compiler and interpreter checks cover signed bounds, object lifetime, recursion, iterator behavior and collections. Independent variants exercise off-by-one cases and rejected input. |
| Java and JavaScript | 22 | 13 | Java checks stream results, resource handling, immutable inventory and concurrent updates. JavaScript tests property behavior, modules, collections and async failure handling in native and browser runtimes. |
| HTML and CSS | 8 | 2 | Chromium checks keyboard interaction, form encoding and validation, implicit grid tracks, float containment and overflow. |
| TypeScript and SQL | 19 | 0 | Compiler rejection and runtime checks cover predicates, request states and typed APIs. SQLite cases cover window peers, missing dates, functional dependencies, constraints and generated values. |
| Bash, Go, Rust, and Computer science | 15 | 0 | Shell, Go and Rust fixtures and practice variants cover status and expansion, loop capture, heap and graph traversal, and checked numeric conversion. |
| Networking | 7 | 5 | Forty-six native examples passed. TShark confirmed 20 observations across seven archived captures. Three lab guides cover neighbor discovery, comparing tagged routing views, and a synthetic NTP exchange. |

The [topic evidence records](../curriculum/topic-reviews/) identify the exact lesson section, tested example, diagram, practice result, assessment, and primary reference for every reviewed topic. The [lesson benchmark matrix](LESSON_BENCHMARK_MATRIX.md) records structural checks and remaining depth work. The [networking matrix](NETWORKING_COVERAGE_MATRIX.md) identifies which behaviors were captured or modeled and where live protocol or vendor checks are still open.

## Remaining teaching and review batches

| Scope | Still missing | Linked and awaiting review | Fully reviewed |
| --- | ---: | ---: | ---: |
| C | 0 | 105 | 2 |
| C++ | 22 | 73 | 6 |
| Python | 19 | 74 | 10 |
| Java | 22 | 51 | 21 |
| JavaScript | 22 | 46 | 14 |
| TypeScript | 0 | 72 | 5 |
| HTML | 18 | 54 | 5 |
| CSS | 15 | 71 | 5 |
| SQL | 9 | 88 | 14 |
| Bash | 10 | 68 | 5 |
| Go | 22 | 67 | 2 |
| Rust | 18 | 68 | 6 |
| Networking | 32 | 119 | 14 |
| Computer science | 12 | 29 | 2 |
| **Total** | **221** | **985** | **111** |

Work through the remaining topics in the existing syllabus order where prerequisites are established. Prioritize densely linked lessons in C and TypeScript for individual reviews, applied browser examples for HTML and CSS, and live routing and switching evidence for advanced Networking. [Remaining work](NEXT_TASKS.md)

## v0.13 baseline priorities

| Path | Modules | Linked / tracked | Without a link | Priority and evidence to add |
| --- | ---: | ---: | ---: | --- |
| C | 11 | 107 / 107 | 0 | Start with the densely linked memory lessons. Verify each ownership boundary independently, compare hosted and freestanding targets, and record the compiler and C language mode for each observed difference. [WG14 C standards](https://www.open-std.org/jtc1/sc22/wg14/) · [Clang user manual](https://clang.llvm.org/docs/UsersManual.html) |
| C++ | 10 | 74 / 101 | 27 | Recover sequencing and copy/move basics before coroutine lifetimes or modules. Add a runtime lifetime example with a documented sanitizer outcome and a build fixture for a named toolchain. [C++ working drafts](https://github.com/cplusplus/draft) · [Clang AddressSanitizer manual](https://clang.llvm.org/docs/AddressSanitizer.html) |
| Python | 8 | 76 / 103 | 27 | Cover truth testing, chained comparisons, loop exit behavior, and terminating recursion with short traces. Follow with deque and heap exercises, streaming input limits, and exception chaining. [Python control flow](https://docs.python.org/3.12/tutorial/controlflow.html) · [MIT Introduction to Algorithms](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/) |
| Java | 9 | 61 / 94 | 33 | Add separately checkable target typing, method references, and stream transformations, then collector and resource lifetime cases. Continue with cancellation and retry exercises before the larger concurrent capstone. [Java SE 21 Stream API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html) |
| JavaScript | 8 | 49 / 82 | 33 | Teach descriptors, classes, maps and sets before dependent application examples. Follow with dynamic imports, module resolution, and practical tests for callbacks and promise cancellation. Separate module-emitted source maps from tracing a mixed-source debugging session. [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) · [MDN JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) |
| TypeScript | 8 | 72 / 77 | 5 | Verify user-defined type predicates on both valid and invalid inputs. Model loading, success, and failure with a discriminated union before evaluating variance or generic portfolio helpers. [TypeScript Handbook · Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) |
| HTML | 8 | 55 / 77 | 22 | Add native form encoding and successful-control fixtures. Record keyboard and accessible-name behavior separately for widgets, forms, and localized content. Include one real screen reader trace in the portfolio review. [WHATWG form controls](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html) · [W3C Accessible Name and Description Computation](https://www.w3.org/TR/accname-1.2/) |
| CSS | 8 | 72 / 91 | 19 | Teach formatting contexts, overflow, and writing modes with narrow and translated examples. Follow with actual viewport, zoom, and paint evidence for responsive components. [W3C CSS Containment Level 3](https://www.w3.org/TR/css-contain-3/) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| SQL | 9 | 88 / 111 | 23 | Establish keys and functional dependencies with a decomposed schema. Add window ranking and `LAG`/`LEAD` fixtures with peers and `NULL`, then a transactional migration and restore lab. [PostgreSQL 16 window functions](https://www.postgresql.org/docs/16/functions-window.html) · [PostgreSQL 16 isolation](https://www.postgresql.org/docs/16/transaction-iso.html) |
| Bash | 8 | 68 / 83 | 15 | Pin the interpreter and first cover special parameters, expansion defaults, patterns, and loop status. Follow with safe empty-input, timeout ownership, portable dry-run, and deterministic logging fixtures. [GNU Bash reference manual](https://www.gnu.org/software/bash/manual/bash.html) |
| Go | 9 | 67 / 91 | 24 | Introduce cancellation and the `database/sql` pool with real transaction and rollback checks. Separate C-owned memory lifetime, cgo configuration, and release portability into distinct exercises. [Go database guide](https://go.dev/doc/database/) · [Go memory model](https://go.dev/ref/mem) |
| Rust | 9 | 68 / 92 | 24 | Establish scalar conversions, expression results, and lifetime annotations before unsafe boundaries. Separate move, borrow, and FFI ownership with checked positive examples and compile-failure fixtures. Add procedural macro coverage after declarative macro hygiene. [Rust macros reference](https://doc.rust-lang.org/reference/macros.html) · [Rust FFI guide](https://doc.rust-lang.org/nomicon/ffi.html) |
| Networking | 27 | 126 / 165 | 39 | Put VLSM and IPv6 router/neighbor behavior first. Continue with RIP and IS-IS adjacency/evidence and BGP route reflection and address-family policy, then real EVPN IRB and multivendor failover. Validate observed CLI, state, packet fields, and recovery separately. [IPv6 SLAAC, RFC 4862](https://www.rfc-editor.org/rfc/rfc4862.html) · [FRR 10.7 IS-IS](https://docs.frrouting.org/en/stable-10.7/isisd.html) · [FRR 10.7 BGP](https://docs.frrouting.org/en/stable-10.7/bgp.html) · [EVPN, RFC 7432](https://www.rfc-editor.org/rfc/rfc7432.html) |
| Computer science | 9 | 29 / 43 | 14 | Add dedicated foundations for invariants, breadth- and depth-first traversal, priority queues, scheduling, and address translation. These enable algorithm design, measured system behavior, and distributed recovery work. [MIT Introduction to Algorithms](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/) · [MIT Computation Structures](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/) · [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/) · [MIT Distributed Systems](https://pdos.csail.mit.edu/6.824/) |

The 1,317 combined topics count each curriculum record. Related entries across courses represent different teaching contexts. The Computer science checklist covers selected areas relevant to ITVerse through existing lesson links.

## Mapping and level checks

- Five exact-title pairs occur across modules within the same course. JavaScript lists “Source maps” in modules/tooling and verification, HTML lists “Accessible names” in widgets and accessibility, and CSS repeats “Custom properties,” “Reduced motion,” and “Forced colors.” Give each occurrence a prerequisite and distinct observable outcome, or consolidate it after review.
- C’s pointer address walkthrough is linked by ten topics and CSS’s fluid token lesson by eleven. Establish whether each topic has its own explanation and practice evidence before treating lesson-level fixtures as topic-level proof.
- Java’s compare-and-set lesson belongs to a capstone, while the missing mapping was in concurrency. Link the source-backed capstone and teach the shorter commit-point example first when building a dedicated progression. Arcade CPU scheduling is linked to a Go profile lesson, so the index keeps scheduling unmapped until a dedicated scheduling lesson exists.
- Networking lessons that describe one tested platform need a separate record for vendor behavior or failover measurements. Use the wider [Networking matrix](NETWORKING_COVERAGE_MATRIX.md) for capture, guide, and lab prerequisites.

## v0.13 mapping corrections

- Java compare-and-set now links to the versioned inventory lesson. The OpenJDK 21 lesson checker ran three fixtures. `VersionedInventory.java` and `VersionedRace.java` passed their published expected results. [Java SE 21 AtomicReference](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/atomic/AtomicReference.html)
- CSS container queries now link to the cascade and container lesson. Chromium matched the published fixture at a 320 px shell. With the viewport still at 500 px, widening only the shell to 460 px changed the layout from one 320 px track to two 225 px tracks. [W3C CSS Containment Level 3](https://www.w3.org/TR/css-contain-3/#container-queries)

These two repairs establish the lesson links. Topic-level assessment, independent practice, and review remain separate checklist items.

## v0.13 learning and review evidence

- The [public checklist](https://itverse-production.up.railway.app/coverage) tracks 1,317 records in 141 modules. Three topics have explicit proof for every requirement. Another 1,009 link to teaching material and await topic-level review. The remaining 305 need a lesson or mapping.
- Lessons offer Read, Visual, and Practice links with server-rendered content and stable URLs. The [C++ host-label project](https://itverse-production.up.railway.app/practice/cpp-developer-unique-host-labels?mode=visual#study-mode) has a five-step trace through validation, insertion, duplicate handling, sorted output, and rejection.
- The C++ containers, Python collections, JavaScript promises, TCP, and DNS lessons received shorter worked explanations. The new Python trace shows aliasing and shallow copies. The JavaScript reference runs an asynchronous batch with both success and failure.
- The [offline networking lab](../networking-labs/packet-foundations/TRANSPORT_DNS_WALKTHROUGH.md) reads recorded TCP and DNS frames. The verifier checks 18 observations across seven captures. All 38 networking lesson fixtures passed.
- Browser regressions cover focused modes and playback, native project source download, mobile layout, bookmarks, checklist filters and the JSON export, and navigation with JavaScript disabled.
