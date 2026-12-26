# Curriculum research and coverage

GeeksforGeeks separates C into foundations, functions, arrays and strings, pointers, user-defined types, memory, files and errors, and advanced systems topics. Individual lessons distinguish pointer arithmetic, double pointers, function pointers, and memory allocation. Projects and interview prep have their own entry points. ITVerse uses that progression to identify gaps and independently authors its examples and visuals. [C curriculum](https://www.geeksforgeeks.org/c/c-programming-language/) · [Pointer arithmetic](https://www.geeksforgeeks.org/c/pointer-arithmetics-in-c-with-examples/) · [Programiz C pointers](https://www.programiz.com/c-programming/c-pointers) · [W3Schools C pointers](https://www.w3schools.com/c/c_pointers.php)

The C memory sequence first traces the address stored by a pointer, then follows array elements and double indirection. A separate walkthrough compares object lifetime with a conceptual storage layout. The allocator chapter follows success, failure, ownership transfer, and aliases using original C17 examples. Stack, heap, register placement and concrete addresses in the diagrams describe a teaching model. The language rules come from the C standard draft. [WG14 C17 ballot draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n2176.pdf) · [C concept checklist](https://itverse-production.up.railway.app/tracks/c-developer/coverage)

## Sources by course

| Course | Primary source for technical semantics |
| --- | --- |
| C | [WG14 C draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n2176.pdf) |
| C++ | [C++ working draft](https://eel.is/c++draft/) |
| Python | [Python language reference](https://docs.python.org/3/reference/) |
| Java | [Java Language Specification](https://docs.oracle.com/javase/specs/jls/se17/html/index.html) and [JVM specification](https://docs.oracle.com/javase/specs/jvms/se17/html/index.html) |
| JavaScript | [ECMAScript specification](https://tc39.es/ecma262/) and [HTML event loop](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops) |
| TypeScript | [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) |
| HTML | [HTML Living Standard](https://html.spec.whatwg.org/) |
| CSS | [CSS specifications](https://www.w3.org/Style/CSS/current-work) and [MDN learning modules](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core) |
| SQL | [PostgreSQL documentation](https://www.postgresql.org/docs/current/) |
| Bash | [GNU Bash reference manual](https://www.gnu.org/software/bash/manual/bash.html) |
| Go | [Go language specification](https://go.dev/ref/spec) and [Go memory model](https://go.dev/ref/mem) |
| Rust | [Rust Reference](https://doc.rust-lang.org/reference/) and [The Rust Programming Language](https://doc.rust-lang.org/book/) |
| Networking | [RFC Editor](https://www.rfc-editor.org/), [IEEE 802](https://www.ieee802.org/), [FRRouting documentation](https://docs.frrouting.org/), and the [lab evidence](LAB_VALIDATION_REPORT.md) |

## How to read the checklist

- The denominator is the named concepts in the current [inventory](../curriculum/concepts/). It grows when additional scope is identified. Each numerator entry links to a lesson that teaches that concept. A module with a lesson may still contain many topics awaiting their own coverage.
- The inventory records research references for the course and optional direct evidence for a concept. A reference access date records a review, and the [source index](SOURCE_REFERENCE_INDEX.md) shows the relevant chapter or scope page.
- Visuals, exercises, quiz questions, executable examples, and network lab evidence are displayed separately. A fixture is counted when a lesson defines a test case. Actual test outcomes appear in CI.
- A release of a course as complete requires topic depth, verified examples, meaningful progression in exercises and projects, assessment across levels, and appropriate visuals. [Programming matrix](CURRICULUM_COMPLETION_MATRIX.md) · [Networking matrix](NETWORKING_COVERAGE_MATRIX.md)
