# Staged programming expansion

The baseline [programming expansion audit](PROGRAMMING_EXPANSION_AUDIT.md) records which requested concepts already had instruction at the start. The stage results record changes and the evidence collected at each gate.

| Stage | Result | Evidence or next gate |
| --- | --- | --- |
| 1. Audit all 12 courses | Complete | 141 programming lessons, 105 modules and 1,090 tracked concepts inspected. The audit records direct coverage, partial treatment and gaps. Account flows and representative responsive pages passed before content changes. |
| 2. Expand and validate C | Passed and deployed | 43 chapters and 107 tracked concepts linked to instruction. Native examples, build bundles, responsive lesson controls and account tests passed locally and in CI. Production served all lesson routes. [CI run](https://github.com/Bharath-1157/ITVerse/actions/runs/51992797935) |
| 3. Expand C++, Python and Java | Passed and deployed | 28 new chapters. All 119 group CLI fixtures, CMake/CTest, account tests and Linux CI passed. Production checks reached 225 lessons and walkthroughs. [CI run](https://github.com/Bharath-1157/ITVerse/actions/runs/51994390862) |
| 4. Expand JavaScript, TypeScript, HTML and CSS | Passed and deployed | 27 new chapters, four worked challenges per lesson, 54 JavaScript and TypeScript CLI fixtures, Chromium interactions and layout checks. Production served 252 lessons and walkthroughs. [CI run](https://github.com/Bharath-1157/ITVerse/actions/runs/51995867000) |
| 5. Expand SQL, Bash, Go and Rust | Local gate passed | 27 new chapters, four worked challenges per lesson, 106 native group fixtures and four new guided projects. Linux CI provides the release gate. |
| 6. Cross-course audit | Pending | Compare the revised course coverage, practical work, navigation, assessments and responsive behavior with the baseline. |

## C checkpoint

| Baseline to current | Evidence |
| --- | --- |
| 20 → 43 lessons and walkthroughs | New chapters cover translation, integer and floating-point representation, sequencing, control flow, linkage, matrices and strings, object layout, data structures, binary I/O, generated parser cases, platform adapters, POSIX processes and sockets, threads, embedded fundamentals, and an integrated file-transfer capstone. |
| 63 of 100 → 107 of 107 concepts linked | Links correspond to published explanations and observable exercises. They track the scope of this inventory. |
| 36 → 85 CLI fixtures | Strict C17 examples run from authored snippets. The three-file example and opaque API test compile the companion sources. The separate build checker validates Make and CMake artifacts. |
| 81 → 222 graded questions | Every chapter also has four worked challenges at beginner, intermediate, advanced and interview levels. The first 20 chapters received the new practice structure and objective and prerequisite metadata where needed. |
| 3 → 5 projects | The binary report checks five normal and failure inputs. The request queue checks full and empty states, ordering and usage errors. |
| Navigation and reading | C previous and next agree with the syllabus. The app displays compiler commands, expected output and accessible worked-solution disclosures. The revised C conversion page and the editor passed keyboard and mobile checks. |

Further verification includes Linux debugger and profiling practice on the documented tools, more non-Unix platform testing, hardware-backed embedded work, and additional portfolio projects. The C workspace runs via a local compiler. Learner edits and worked challenges have no hosted execution or automated coding score.

## C++, Python and Java checkpoint

| Course | New chapters and diagrams | Revised existing lessons | Concepts linked / inventoried | Remaining gaps |
| --- | ---: | ---: | ---: | --- |
| C++ | 9 | 11 | 74 / 101 | Wider C++23 library coverage, advanced template/lifetime cases, dependency tooling, platform-specific debugging, and more measured systems exercises. |
| Python | 10 | 16 | 76 / 103 | Additional graph and heap algorithms, richer typing and error contracts, dependency locks and package assets, and production deployment exercises. |
| Java | 9 | 10 | 60 / 94 | More API design, JVM and GC diagnostics across versions, build-tool depth, advanced enterprise integration, and more portfolio work. |

The group adds 112 worked challenges in the new chapters and four challenges in each revised lesson. C++ verifies strict fixtures and an actual multi-file CMake/CTest build. Python verifies interpreter, process, SQLite, and loopback HTTP workflows. Java verifies both JDK release targets, plus separate H2, Maven/JUnit, and Spring Boot exercises. The Stage 3 source check reached all 178 distinct reference endpoints over HTTPS. The project catalog also adds an owning C++ index, a Python incident register, and a beginner Java study budget.

## Web programming checkpoint

| Course | New chapters and diagrams | Revised existing lessons | Concepts linked / inventoried | Remaining gaps |
| --- | ---: | ---: | ---: | --- |
| JavaScript | 8 | 11 | 49 / 82 | Additional syntax and data structures, application architecture, offline services, and larger browser projects. |
| TypeScript | 7 | 10 | 72 / 77 | Deeper variance, reusable type predicates and helper contracts, state pattern tradeoffs, and maintainable abstraction comparisons. |
| HTML | 6 | 11 | 39 / 77 | Additional document metadata and semantics, more assistive technology testing, and advanced form and media cases. |
| CSS | 6 | 10 | 66 / 91 | Wider selector and layout coverage, production design systems, additional browser comparisons, and hardware-backed performance measurements. |

New examples cover ECMAScript value and binding behavior, browser event and worker boundaries, strict inference and JavaScript emit, HTML media and parser behavior, and CSS cascade layers, grid, positioning, and user preferences. The 54 JavaScript and TypeScript CLI fixtures passed, and all 135 course reference endpoints returned HTTPS 2xx. Chromium exercised storage reload, transferred buffers, rendered interactions, forced colors, reduced motion, responsive rules and the isolated lesson editor. The two new projects check keyboard-driven filters and category totals with empty, invalid and out-of-range data.

The editor runs selected JavaScript examples in an isolated browser worker. The HTML and CSS editor previews static layout. Download a source file to run browser scripts, access developer tools, or use another runtime. The displayed output comparison is formative practice.

## Data and systems checkpoint

| Course | New chapters and diagrams | Revised existing lessons | Concepts linked / inventoried | Remaining gaps |
| --- | ---: | ---: | ---: | --- |
| SQL | 7 | 11 | 86 / 109 | More vendor-specific features, partitioning, prepared-query plan comparisons, database operations and performance under sustained load. |
| Bash | 6 | 9 | 68 / 83 | Interactive job control across shells, longer systemd and scheduler workflows, shell lint integration and different operating systems. |
| Go | 8 | 10 | 67 / 91 | Longer service deployment and observability labs, CLI flags, database integration, broader cgo and platform-handling practice. |
| Rust | 6 | 12 | 68 / 92 | More foreign-resource ownership, procedural macros, production async runtimes and profiling on additional hosts. |

The local gate verified 28 SQL, 24 Bash, 28 Go and 26 Rust CLI fixtures. It used SQLite and native PostgreSQL 16, two Bash versions on macOS, and native Go and Rust toolchains. The PostgreSQL row-lock exercise used two simultaneous sessions and observed NOWAIT rejection, a savepoint rollback, a failed second reservation and a deadlock victim. The Bash variants passed both 3.2.57 and 5.2.37. The Go checks included a tested multi-package binary, a race run, real loopback HTTP cancellation and real CPU and heap profiles. The Rust workspace checks used actual Cargo features, integration tests and a doctest. The Rust FFI exercise compiled and linked the C client on arm64 macOS. The four new guided projects added 23 green CLI fixture cases across the group.

Go, Rust, Bash, SQLite and PostgreSQL examples expose runtime-specific local commands and expected output. PostgreSQL commands take a disposable database connection supplied by the learner.
