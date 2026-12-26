# Staged programming expansion

The baseline [programming expansion audit](PROGRAMMING_EXPANSION_AUDIT.md) records which requested concepts already had instruction at the start. The stage results record changes and the evidence collected at each gate.

| Stage | Result | Evidence or next gate |
| --- | --- | --- |
| 1. Audit all 12 courses | Complete | 141 programming lessons, 105 modules and 1,090 tracked concepts inspected. The audit records direct coverage, partial treatment and gaps. Account flows and representative responsive pages passed before content changes. |
| 2. Expand and validate C | Passed and deployed | 43 chapters and 107 tracked concepts linked to instruction. Native examples, build bundles, responsive lesson controls and account tests passed locally and in CI. Production served all lesson routes. [CI run](https://github.com/Bharath-1157/ITVerse/actions/runs/51992797935) |
| 3. Expand C++, Python and Java | Local gate passed | 28 new chapters. All 119 CLI fixtures in this group passed on the local C++, Python and Java toolchains. CMake/CTest and the account tests passed. Linux CI provides the release gate. |
| 4. Expand JavaScript, TypeScript, HTML and CSS | Pending | Verify browser rendering and interactions, language fixtures and strict type checks. |
| 5. Expand SQL, Bash, Go and Rust | Pending | Verify the actual database, shell, Go and Rust runtime behavior. |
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
