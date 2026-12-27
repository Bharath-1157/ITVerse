# Lesson-by-lesson benchmark matrix

This evidence audit examines **280 published lessons** across **13 paths**.
The reference is [Choose C types and reason about conversions](https://itverse-production.up.railway.app/lessons/c-types-conversions).

The C reference has 3 objectives, 3 walkthrough steps, 4 visual frames, 4 runnable examples and 4 worked practice levels.
Counts surface the next review target. They do not judge accuracy, teaching depth, or whether the estimate matches observed learner time.
The course gate looks for at least two independently runnable examples. A shared run registered under one source section counts once.
The networking path uses the same evidence rubric. Protocol evidence and hardware validation are tracked in the [networking matrix](NETWORKING_COVERAGE_MATRIX.md).

| Path | Lessons | Declared prerequisites in order | Objectives and trace | Worked tiers | ≥2 runnable examples | ≥4 visual frames | Linked Arcade workspaces |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Python | 26 | 26 | 26 | 26 | 18 | 3 | 2 |
| C | 43 | 43 | 43 | 43 | 39 | 10 | 2 |
| Networking | 33 | 13 | 15 | 2 | 5 | 3 | 2 |
| C++ | 20 | 20 | 20 | 20 | 18 | 10 | 2 |
| Java | 19 | 19 | 19 | 19 | 16 | 2 | 2 |
| JavaScript | 19 | 19 | 19 | 19 | 11 | 2 | 2 |
| TypeScript | 17 | 17 | 17 | 17 | 12 | 9 | 2 |
| HTML | 17 | 17 | 17 | 17 | 4 | 2 | 2 |
| CSS | 16 | 16 | 16 | 16 | 10 | 2 | 2 |
| SQL | 19 | 19 | 19 | 19 | 10 | 2 | 2 |
| Bash | 15 | 15 | 15 | 15 | 9 | 1 | 2 |
| Go | 18 | 18 | 18 | 18 | 10 | 2 | 2 |
| Rust | 18 | 18 | 18 | 18 | 8 | 7 | 2 |
| **Total** | 280 | 260 | 262 | 249 | 170 | 55 | 26 |

In each lesson row, the four evidence counts list objectives, walkthrough steps, visual frames and runnable examples.
The timing column lists study and practice minutes. Text and example counts provide context for a human reader review.

## Python

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Values, variables, and input](https://itverse-production.up.railway.app/lessons/python-values) | 6 + 8 | 3 / 3 / 2 / 2 | 232 | 4 | — | Review trace depth · Add a tested applied task |
| [Decisions and loops](https://itverse-production.up.railway.app/lessons/python-control-flow) | 6 + 9 | 3 / 3 / 2 / 2 | 348 | 4 | — | Review trace depth · Add a tested applied task |
| [Functions and clear contracts](https://itverse-production.up.railway.app/lessons/python-functions) | 6 + 10 | 3 / 3 / 2 / 2 | 192 | 4 | — | Review trace depth · Add a tested applied task |
| [Choose an interpreter, isolate packages, and trace imports](https://itverse-production.up.railway.app/lessons/python-interpreters-environments-imports) | 12 + 20 | 3 / 3 / 3 / 2 | 538 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace function signatures, closure cells, and decorators](https://itverse-production.up.railway.app/lessons/python-signatures-scope-and-decorators) | 14 + 18 | 3 / 3 / 3 / 2 | 580 | 4 | — | Review trace depth · Add a tested applied task |
| [Predict numeric operators, rounding, and conversions](https://itverse-production.up.railway.app/lessons/python-numeric-operators-and-precision) | 12 + 16 | 3 / 3 / 3 / 2 | 459 | 4 | — | Review trace depth · Add a tested applied task |
| [Lists, dictionaries, and sets](https://itverse-production.up.railway.app/lessons/python-collections) | 7 + 10 | 3 / 3 / 2 / 2 | 322 | 4 | — | Review trace depth · Add a tested applied task |
| [Search, queues, and complexity](https://itverse-production.up.railway.app/lessons/python-data-structures) | 7 + 9 | 3 / 3 / 2 / 2 | 165 | 4 | — | Review trace depth · Add a tested applied task |
| [Stream records with iterators and generators](https://itverse-production.up.railway.app/lessons/python-lazy-pipelines) | 12 + 13 | 4 / 4 / 5 / 2 | 711 | 4 | [local](https://itverse-production.up.railway.app/arcade/python-lazy-reading-window#coding-challenge) | Review explanation, diagnostics, and measured practice time |
| [Trace a generator from creation to cleanup](https://itverse-production.up.railway.app/lessons/python-generator-frame-visual) | 13 + 16 | 3 / 4 / 5 / 2 | 662 | 4 | — | Add a tested applied task |
| [Choose collection semantics and validate text records](https://itverse-production.up.railway.app/lessons/python-collections-snapshots-and-text-grammar) | 16 + 19 | 3 / 3 / 3 / 2 | 582 | 4 | — | Review trace depth · Add a tested applied task |
| [Files, JSON, and exceptions](https://itverse-production.up.railway.app/lessons/python-files-errors) | 8 + 11 | 3 / 3 / 2 / 1 | 232 | 4 | — | Add an independent runnable example · Review trace depth |
| [Own resources and publish files with context managers](https://itverse-production.up.railway.app/lessons/python-context-managers) | 11 + 14 | 4 / 4 / 2 / 1 | 420 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Design a command that validates, logs, and repeats predictably](https://itverse-production.up.railway.app/lessons/python-cli-logging-and-repeatable-automation) | 14 + 21 | 3 / 3 / 3 / 2 | 495 | 4 | — | Review trace depth · Add a tested applied task |
| [Design typed Python boundaries with Protocol](https://itverse-production.up.railway.app/lessons/python-structural-typing) | 11 + 15 | 4 / 4 / 2 / 1 | 419 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build object contracts with classes, dunders, and method order](https://itverse-production.up.railway.app/lessons/python-classes-mro-and-dunders) | 16 + 20 | 3 / 3 / 3 / 2 | 536 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace object reachability and measure Python memory](https://itverse-production.up.railway.app/lessons/python-object-lifetime-and-memory-observation) | 13 + 18 | 3 / 3 / 3 / 2 | 477 | 4 | — | Review trace depth · Add a tested applied task |
| [Turn a Python package into an installable command](https://itverse-production.up.railway.app/lessons/python-package-build-release) | 12 + 24 | 3 / 4 / 2 / 1 | 470 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Test behavior and edge cases](https://itverse-production.up.railway.app/lessons/python-testing) | 8 + 11 | 3 / 3 / 2 / 1 | 220 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Test error paths with fakes and scoped mocks](https://itverse-production.up.railway.app/lessons/python-test-doubles) | 10 + 13 | 4 / 4 / 2 / 1 | 421 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Bound asynchronous work with task groups and timeouts](https://itverse-production.up.railway.app/lessons/python-async-task-groups) | 13 + 17 | 4 / 4 / 2 / 1 | 474 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Choose threads, processes, or an event loop](https://itverse-production.up.railway.app/lessons/python-threads-processes-and-event-loops) | 18 + 22 | 3 / 3 / 3 / 3 | 562 | 4 | — | Review trace depth · Add a tested applied task |
| [Measure call cost and retained memory before shipping](https://itverse-production.up.railway.app/lessons/python-profile-memory-and-deployment) | 16 + 22 | 3 / 3 / 3 / 2 | 475 | 4 | — | Review trace depth · Add a tested applied task |
| [Your first backend endpoint](https://itverse-production.up.railway.app/lessons/python-backend) | 10 + 15 | 3 / 3 / 3 / 1 | 192 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Use SQLite transactions behind a bounded JSON endpoint](https://itverse-production.up.railway.app/lessons/python-sqlite-transactions-and-rest-boundaries) | 17 + 25 | 3 / 3 / 3 / 2 | 496 | 4 | — | Review trace depth · Add a tested applied task |
| [Build an atomic reading import](https://itverse-production.up.railway.app/lessons/python-atomic-reading-import) | 16 + 24 | 3 / 4 / 4 / 2 | 608 | 4 | [local](https://itverse-production.up.railway.app/arcade/python-boss-import-rollback#coding-challenge) | Review explanation, diagnostics, and measured practice time |

## C

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Compile a program and write a function](https://itverse-production.up.railway.app/lessons/c-build-functions) | 7 + 9 | 3 / 3 / 2 / 2 | 381 | 4 | — | Review trace depth · Add a tested applied task |
| [Follow C source through preprocessing, compilation, assembly and linking](https://itverse-production.up.railway.app/lessons/c-translation-stages) | 12 + 16 | 3 / 3 / 4 / 2 | 726 | 4 | — | Add a tested applied task |
| [Choose C types and reason about conversions](https://itverse-production.up.railway.app/lessons/c-types-conversions) | 10 + 14 | 3 / 3 / 4 / 4 | 1190 | 4 | — | Add a tested applied task |
| [Trace integer widths, portable masks and byte order](https://itverse-production.up.railway.app/lessons/c-integer-representation) | 13 + 15 | 3 / 3 / 4 / 2 | 819 | 4 | — | Add a tested applied task |
| [Reason about floating-point precision, range and rounding](https://itverse-production.up.railway.app/lessons/c-floating-precision) | 12 + 15 | 3 / 3 / 4 / 2 | 664 | 4 | — | Add a tested applied task |
| [Trace choices, loops, and early returns](https://itverse-production.up.railway.app/lessons/c-control-flow) | 7 + 8 | 3 / 3 / 2 / 2 | 409 | 4 | — | Review trace depth · Add a tested applied task |
| [Separate operator grouping from execution order](https://itverse-production.up.railway.app/lessons/c-expression-sequencing) | 12 + 15 | 3 / 3 / 4 / 2 | 705 | 4 | — | Add a tested applied task |
| [Choose a switch, a loop boundary or a shared cleanup path](https://itverse-production.up.railway.app/lessons/c-control-dispatch-cleanup) | 12 + 15 | 3 / 3 / 4 / 2 | 709 | 4 | — | Add a tested applied task |
| [Trace recursive calls, static helpers, inline linkage and varargs](https://itverse-production.up.railway.app/lessons/c-function-linkage-varargs) | 13 + 16 | 3 / 3 / 4 / 2 | 830 | 4 | — | Add a tested applied task |
| [Pass arrays with an explicit length](https://itverse-production.up.railway.app/lessons/c-arrays-pointers) | 8 + 8 | 3 / 3 / 2 / 2 | 350 | 4 | [local](https://itverse-production.up.railway.app/arcade/c-calibrate-sample-window#coding-challenge) | Review trace depth |
| [Trace matrix rows, strides, and allocation bounds](https://itverse-production.up.railway.app/lessons/c-matrix-layout-and-strides) | 15 + 23 | 3 / 3 / 3 / 3 | 793 | 4 | — | Review trace depth · Add a tested applied task |
| [Work with strings, capacity, and truncation](https://itverse-production.up.railway.app/lessons/c-strings-text) | 8 + 8 | 3 / 3 / 2 / 2 | 428 | 4 | — | Review trace depth · Add a tested applied task |
| [Check string lengths, copies, comparisons, and overlap](https://itverse-production.up.railway.app/lessons/c-string-library-contracts) | 14 + 18 | 3 / 3 / 3 / 2 | 633 | 4 | — | Review trace depth · Add a tested applied task |
| [Build a module with a header and separate compilation](https://itverse-production.up.railway.app/lessons/c-translation-units) | 9 + 12 | 3 / 3 / 2 / 2 | 452 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace C preprocessing and generic selection](https://itverse-production.up.railway.app/lessons/c-macros-and-conditional-compilation) | 13 + 15 | 3 / 3 / 3 / 2 | 410 | 4 | — | Review trace depth · Add a tested applied task |
| [Build a library with Make and CMake](https://itverse-production.up.railway.app/lessons/c-build-graphs-and-libraries) | 17 + 22 | 3 / 3 / 3 / 1 | 492 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Trace pointers, bounds, and object lifetime](https://itverse-production.up.railway.app/lessons/c-pointer-lifetimes) | 8 + 8 | 3 / 3 / 2 / 2 | 433 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace C addresses, array bounds, and double pointers](https://itverse-production.up.railway.app/lessons/c-pointer-address-walk) | 12 + 12 | 3 / 4 / 5 / 2 | 920 | 4 | — | Add a tested applied task |
| [Visualize stack frames, static objects, and heap ownership](https://itverse-production.up.railway.app/lessons/c-storage-duration-map) | 12 + 13 | 3 / 4 / 5 / 2 | 806 | 4 | — | Add a tested applied task |
| [Use C function pointers and explicit callback state](https://itverse-production.up.railway.app/lessons/c-callback-contracts) | 10 + 11 | 4 / 4 / 2 / 1 | 475 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Model records and manage allocated memory](https://itverse-production.up.railway.app/lessons/c-structs-ownership) | 8 + 9 | 3 / 3 / 2 / 2 | 395 | 4 | — | Review trace depth · Add a tested applied task |
| [Model records with structs and named states](https://itverse-production.up.railway.app/lessons/c-records-enums) | 8 + 9 | 3 / 3 / 2 / 2 | 409 | 4 | — | Review trace depth · Add a tested applied task |
| [Grow a heap array without losing its owner](https://itverse-production.up.railway.app/lessons/c-dynamic-arrays) | 9 + 11 | 3 / 3 / 2 / 2 | 407 | 4 | — | Review trace depth |
| [Model alternatives with a tagged union](https://itverse-production.up.railway.app/lessons/c-tagged-unions) | 10 + 10 | 4 / 4 / 2 / 1 | 458 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Preserve heap ownership when a buffer grows](https://itverse-production.up.railway.app/lessons/c-buffer-owner-resize) | 10 + 12 | 3 / 4 / 2 / 2 | 401 | 4 | — | Review trace depth · Add a tested applied task |
| [Walk through malloc, calloc, realloc, and free](https://itverse-production.up.railway.app/lessons/c-allocation-lifecycle) | 14 + 16 | 3 / 4 / 5 / 2 | 871 | 4 | — | Add a tested applied task |
| [Read object representations without inventing a type](https://itverse-production.up.railway.app/lessons/c-object-alignment-and-aliasing) | 17 + 19 | 3 / 3 / 3 / 2 | 621 | 4 | — | Review trace depth · Add a tested applied task |
| [Separate record ownership, bit fields, and wire layout](https://itverse-production.up.railway.app/lessons/c-record-layout-and-opaque-types) | 18 + 26 | 3 / 3 / 3 / 3 | 856 | 4 | — | Review trace depth · Add a tested applied task |
| [Build and test linked queues and bounded stacks](https://itverse-production.up.railway.app/lessons/c-linked-lists-stacks-and-queues) | 16 + 18 | 3 / 3 / 3 / 2 | 608 | 4 | — | Review trace depth |
| [Measure search paths in trees and hash tables](https://itverse-production.up.railway.app/lessons/c-search-trees-and-hash-tables) | 17 + 20 | 3 / 3 / 3 / 2 | 602 | 4 | — | Review trace depth · Add a tested applied task |
| [Read files and distinguish end of input from error](https://itverse-production.up.railway.app/lessons/c-files-errors) | 9 + 12 | 3 / 3 / 2 / 2 | 450 | 4 | — | Review trace depth |
| [Read and update binary streams, then publish safely](https://itverse-production.up.railway.app/lessons/c-binary-streams-and-publication) | 16 + 20 | 3 / 3 / 3 / 2 | 816 | 4 | — | Review trace depth |
| [Test boundary cases and read compiler diagnostics](https://itverse-production.up.railway.app/lessons/c-testing-checks) | 8 + 10 | 3 / 3 / 2 / 2 | 387 | 4 | — | Review trace depth · Add a tested applied task |
| [Investigate a C regression with debugger and timing evidence](https://itverse-production.up.railway.app/lessons/c-debugger-and-performance-workflow) | 16 + 21 | 3 / 3 / 3 / 2 | 548 | 4 | — | Review trace depth · Add a tested applied task |
| [Test a bounded parser with generated cases](https://itverse-production.up.railway.app/lessons/c-parser-generated-cases) | 13 + 19 | 3 / 3 / 3 / 2 | 428 | 4 | — | Review trace depth · Add a tested applied task |
| [Handle partial reads and writes at a POSIX boundary](https://itverse-production.up.railway.app/lessons/c-posix-descriptor-io) | 12 + 13 | 4 / 4 / 2 / 1 | 510 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Start a process, carry its output, and request shutdown](https://itverse-production.up.railway.app/lessons/c-posix-process-and-signals) | 15 + 18 | 3 / 3 / 3 / 2 | 515 | 4 | — | Review trace depth · Add a tested applied task |
| [Frame messages on local sockets and bound the wait](https://itverse-production.up.railway.app/lessons/c-socket-framing-and-deadlines) | 16 + 18 | 3 / 3 / 3 / 2 | 465 | 4 | [local](https://itverse-production.up.railway.app/arcade/c-boss-framed-batch#coding-challenge) | Review trace depth |
| [Join C workers and publish a result safely](https://itverse-production.up.railway.app/lessons/c-pthreads-and-atomic-publication) | 17 + 17 | 3 / 3 / 3 / 2 | 495 | 4 | — | Review trace depth · Add a tested applied task |
| [Model device register access and volatile observations](https://itverse-production.up.railway.app/lessons/c-embedded-register-simulation) | 13 + 15 | 3 / 3 / 3 / 2 | 415 | 4 | — | Review trace depth · Add a tested applied task |
| [Probe platform features and preserve a portable contract](https://itverse-production.up.railway.app/lessons/c-platform-adapters) | 12 + 16 | 3 / 3 / 3 / 2 | 595 | 4 | — | Review trace depth · Add a tested applied task |
| [Project: build a reliable study log command](https://itverse-production.up.railway.app/lessons/c-project-study-log) | 12 + 18 | 3 / 3 / 2 / 2 | 511 | 4 | — | Review trace depth · Add a tested applied task |
| [Build a typed file intake over a framed local stream](https://itverse-production.up.railway.app/lessons/c-network-file-capstone) | 19 + 30 | 3 / 3 / 3 / 2 | 842 | 4 | — | Review trace depth · Add a tested applied task |

## Networking

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Your first network diagnosis, from computer to service](https://itverse-production.up.railway.app/lessons/network-first-offline-diagnosis) | 11 + 9 | 3 / 4 / 2 / 1 | 856 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Follow a packet across the network](https://itverse-production.up.railway.app/lessons/network-packet-journey) | 7 + 8 | 0 / 0 / 2 / 1 | 400 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Use the OSI model to isolate a fault](https://itverse-production.up.railway.app/lessons/network-osi-troubleshooting) | 7 + 8 | 0 / 0 / 2 / 1 | 414 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Layer 1 link negotiation and physical diagnostics](https://itverse-production.up.railway.app/lessons/network-l1-links) | 8 + 8 | 0 / 0 / 2 / 1 | 456 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Diagnose Wi-Fi with signal, airtime, and retry evidence](https://itverse-production.up.railway.app/lessons/network-wifi-radio-evidence) | 12 + 9 | 3 / 4 / 2 / 1 | 1020 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Ethernet, switching, and VLANs](https://itverse-production.up.railway.app/lessons/network-ethernet) | 7 + 8 | 0 / 0 / 2 / 1 | 382 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Read Ethernet frames and frame errors](https://itverse-production.up.railway.app/lessons/network-ethernet-wire) | 15 + 14 | 3 / 4 / 4 / 2 | 849 | 4 | [local](https://itverse-production.up.railway.app/arcade/net-ipv4-capture-lengths#coding-challenge) | Review explanation, diagnostics, and measured practice time |
| [Predict Ethernet switch forwarding](https://itverse-production.up.railway.app/lessons/network-switch-forwarding) | 9 + 9 | 0 / 0 / 2 / 1 | 480 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [VLAN access ports, trunks, and 802.1Q tags](https://itverse-production.up.railway.app/lessons/network-vlan-trunks) | 9 + 9 | 0 / 0 / 2 / 1 | 493 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Spanning Tree elections, BPDUs, and port states](https://itverse-production.up.railway.app/lessons/network-stp) | 10 + 10 | 0 / 0 / 2 / 1 | 528 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Rapid and Multiple Spanning Tree](https://itverse-production.up.railway.app/lessons/network-rstp-mstp) | 9 + 9 | 0 / 0 / 2 / 1 | 451 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [LACP negotiation and port-channel forwarding](https://itverse-production.up.railway.app/lessons/network-lacp) | 9 + 8 | 0 / 0 / 2 / 1 | 474 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [LLDP and CDP neighbor discovery](https://itverse-production.up.railway.app/lessons/network-lldp-cdp) | 8 + 8 | 0 / 0 / 2 / 1 | 458 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Frame-size limits, VLAN overhead, and Q-in-Q](https://itverse-production.up.railway.app/lessons/network-l2-mtu-qinq) | 8 + 8 | 0 / 0 / 2 / 1 | 474 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Diagnose and protect an enterprise Layer 2 segment](https://itverse-production.up.railway.app/lessons/network-l2-troubleshooting) | 9 + 9 | 0 / 0 / 2 / 1 | 495 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Read Wi-Fi, EAPOL, PPPoE, and switched link state](https://itverse-production.up.railway.app/lessons/network-access-link-protocols) | 13 + 10 | 3 / 4 / 2 / 1 | 1015 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [IP subnets and forwarding](https://itverse-production.up.railway.app/lessons/network-ipv4) | 7 + 8 | 0 / 0 / 2 / 1 | 300 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Route between VLANs and prove the forwarding decision](https://itverse-production.up.railway.app/lessons/network-vlan-routing-fib) | 20 + 19 | 3 / 4 / 5 / 2 | 1514 | 4 | [local](https://itverse-production.up.railway.app/arcade/net-vlan-pmtu-evidence-boss#coding-challenge) | Review explanation, diagnostics, and measured practice time |
| [OSPF neighbors and shortest paths](https://itverse-production.up.railway.app/lessons/network-ospf) | 9 + 10 | 0 / 0 / 2 / 1 | 335 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build and diagnose an OSPFv3 adjacency over IPv6](https://itverse-production.up.railway.app/lessons/network-ospfv3-ipv6-adjacency) | 17 + 12 | 3 / 4 / 5 / 2 | 1441 | 0 | — | Add worked practice at each tier · Add a tested applied task |
| [BGP sessions and routing policy](https://itverse-production.up.railway.app/lessons/network-bgp) | 9 + 10 | 0 / 0 / 2 / 1 | 313 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Trace multicast membership, forwarding, and gateway failover](https://itverse-production.up.railway.app/lessons/network-multicast-gateway-state) | 13 + 11 | 3 / 4 / 2 / 1 | 1104 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [TCP, UDP, and packet traces](https://itverse-production.up.railway.app/lessons/network-transport) | 8 + 8 | 0 / 0 / 2 / 1 | 316 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [DHCP, DNS, and HTTP](https://itverse-production.up.railway.app/lessons/network-services) | 9 + 8 | 0 / 0 / 2 / 1 | 465 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Use a real capture to diagnose TCP connection refusal](https://itverse-production.up.railway.app/lessons/network-capture-failure-triage) | 12 + 11 | 3 / 5 / 2 / 1 | 947 | 0 | — | Declare or correct prerequisite sequence · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Separate TCP window limits, loss, and reordering](https://itverse-production.up.railway.app/lessons/network-tcp-flow-loss) | 13 + 11 | 3 / 4 / 2 / 1 | 1075 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Measure connection, session, and request lifetimes](https://itverse-production.up.railway.app/lessons/network-session-lifetimes) | 13 + 10 | 3 / 4 / 2 / 2 | 1015 | 0 | — | Declare or correct prerequisite sequence · Add worked practice at each tier · Review trace depth · Add a tested applied task |
| [Read application bytes and verify a TLS channel](https://itverse-production.up.railway.app/lessons/network-bytes-and-tls) | 12 + 9 | 3 / 4 / 2 / 2 | 988 | 0 | — | Add worked practice at each tier · Review trace depth · Add a tested applied task |
| [Diagnose web, remote access, mail, and management conversations](https://itverse-production.up.railway.app/lessons/network-application-evidence) | 13 + 11 | 3 / 4 / 2 / 1 | 1054 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build an underlay-to-overlay evidence chain for VXLAN and EVPN](https://itverse-production.up.railway.app/lessons/network-underlay-overlay-evpn) | 14 + 12 | 3 / 4 / 2 / 1 | 1084 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [SONiC control and forwarding planes](https://itverse-production.up.railway.app/lessons/network-sonic) | 8 + 9 | 0 / 0 / 2 / 1 | 324 | 0 | — | Declare or correct prerequisite sequence · Add measurable objectives and a guided trace · Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Validate network changes and defend an incident diagnosis](https://itverse-production.up.railway.app/lessons/network-change-evidence-capstone) | 14 + 13 | 3 / 4 / 2 / 1 | 1121 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Defend a multi-site design with routing and overlay evidence](https://itverse-production.up.railway.app/lessons/network-multisite-evidence-design) | 14 + 14 | 3 / 4 / 2 / 1 | 849 | 0 | — | Add worked practice at each tier · Add an independent runnable example · Review trace depth · Add a tested applied task |

## C++

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Compile C++ and pass values clearly](https://itverse-production.up.railway.app/lessons/cpp-build-values) | 7 + 8 | 3 / 2 / 2 / 2 | 330 | 4 | — | Review trace depth · Add a tested applied task |
| [Choose C++ initialization and trace an overload](https://itverse-production.up.railway.app/lessons/cpp-initialization-and-overloads) | 12 + 15 | 3 / 3 / 4 / 2 | 704 | 4 | — | Add a tested applied task |
| [Own resources with RAII](https://itverse-production.up.railway.app/lessons/cpp-raii-streams) | 9 + 11 | 3 / 2 / 2 / 3 | 436 | 4 | — | Review trace depth · Add a tested applied task |
| [See RAII transfer ownership and unwind a failed operation](https://itverse-production.up.railway.app/lessons/cpp-raii-unwinding-visual) | 12 + 14 | 3 / 4 / 5 / 2 | 603 | 4 | — | Add a tested applied task |
| [Read streams, classify exceptions and commit valid C++ state](https://itverse-production.up.railway.app/lessons/cpp-stream-validation-and-commit) | 12 + 17 | 3 / 3 / 4 / 2 | 570 | 4 | — | Add a tested applied task |
| [Reason about ownership, copies, and moves](https://itverse-production.up.railway.app/lessons/cpp-move-ownership) | 9 + 11 | 3 / 4 / 2 / 2 | 425 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace shared ownership, weak observers and special member choices](https://itverse-production.up.railway.app/lessons/cpp-owners-and-special-members) | 13 + 16 | 3 / 3 / 4 / 2 | 621 | 4 | — | Add a tested applied task |
| [Work with vectors and standard algorithms](https://itverse-production.up.railway.app/lessons/cpp-vectors-algorithms) | 8 + 9 | 3 / 2 / 2 / 2 | 352 | 4 | — | Review trace depth · Add a tested applied task |
| [Choose containers by ordering, lookup and iterator contracts](https://itverse-production.up.railway.app/lessons/cpp-container-choice-and-iterators) | 13 + 17 | 3 / 3 / 4 / 2 | 553 | 4 | — | Review explanation, diagnostics, and measured practice time |
| [Build a reusable algorithm with templates and projections](https://itverse-production.up.railway.app/lessons/cpp-generic-projections) | 10 + 12 | 3 / 4 / 2 / 2 | 455 | 4 | — | Review trace depth · Add a tested applied task |
| [Constrain a generic function and trace a lazy range pipeline](https://itverse-production.up.railway.app/lessons/cpp-constraints-and-lazy-ranges) | 13 + 18 | 3 / 3 / 4 / 2 | 540 | 4 | — | Add a tested applied task |
| [Choose a template specialization and forward the caller's value category](https://itverse-production.up.railway.app/lessons/cpp-specialization-and-forwarding) | 13 + 17 | 3 / 3 / 4 / 2 | 598 | 4 | — | Add a tested applied task |
| [Choose values, interfaces, and polymorphism](https://itverse-production.up.railway.app/lessons/cpp-invariants-polymorphism) | 11 + 13 | 3 / 3 / 2 / 2 | 392 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace object construction, slicing and virtual dispatch](https://itverse-production.up.railway.app/lessons/cpp-class-lifetime-and-dispatch) | 13 + 17 | 3 / 3 / 4 / 2 | 642 | 4 | — | Add a tested applied task |
| [Test a parser at numeric and lexical boundaries](https://itverse-production.up.railway.app/lessons/cpp-boundary-tests) | 10 + 12 | 3 / 4 / 2 / 2 | 414 | 4 | [local](https://itverse-production.up.railway.app/arcade/cpp-read-service-port#coding-challenge) | Review trace depth |
| [Build a C++ library boundary and test its link contract](https://itverse-production.up.railway.app/lessons/cpp-project-linkage-and-cmake) | 13 + 18 | 3 / 3 / 4 / 1 | 663 | 4 | — | Add an independent runnable example · Add a tested applied task |
| [Coordinate worker threads without races](https://itverse-production.up.railway.app/lessons/cpp-safe-worker-counts) | 10 + 12 | 3 / 4 / 2 / 2 | 431 | 4 | — | Review trace depth · Add a tested applied task |
| [Design bounded workers, atomic publication and measured concurrency](https://itverse-production.up.railway.app/lessons/cpp-worker-queues-and-publication) | 15 + 19 | 3 / 3 / 4 / 3 | 782 | 4 | — | Add a tested applied task |
| [Sort records with ranges and handle invalidation](https://itverse-production.up.railway.app/lessons/cpp-ranges-invalidation) | 10 + 12 | 3 / 4 / 2 / 2 | 422 | 4 | [local](https://itverse-production.up.railway.app/arcade/cpp-boss-stable-dispatch#coding-challenge) | Review trace depth |
| [Build a streaming inventory audit](https://itverse-production.up.railway.app/lessons/cpp-streaming-inventory-capstone) | 12 + 15 | 3 / 4 / 2 / 1 | 408 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |

## Java

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Compile Java and call your first method](https://itverse-production.up.railway.app/lessons/java-build-methods) | 8 + 9 | 3 / 3 / 2 / 2 | 347 | 4 | — | Review trace depth |
| [Predict Java conversions, equality, and control flow](https://itverse-production.up.railway.app/lessons/java-conversions-and-control-flow) | 12 + 13 | 3 / 3 / 3 / 2 | 449 | 4 | — | Review trace depth · Add a tested applied task |
| [Protect data with a class](https://itverse-production.up.railway.app/lessons/java-classes-invariants) | 8 + 9 | 3 / 3 / 2 / 2 | 333 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace Java constructors and dynamic method dispatch](https://itverse-production.up.railway.app/lessons/java-construction-and-dispatch) | 13 + 14 | 3 / 3 / 3 / 2 | 399 | 4 | — | Review trace depth · Add a tested applied task |
| [Count with maps and handle input errors](https://itverse-production.up.railway.app/lessons/java-maps-input-errors) | 8 + 10 | 3 / 3 / 2 / 2 | 366 | 4 | — | Review trace depth · Add a tested applied task |
| [Use generic variance and choose predictable collections](https://itverse-production.up.railway.app/lessons/java-generics-collections-contracts) | 12 + 16 | 3 / 3 / 3 / 2 | 425 | 4 | [local](https://itverse-production.up.railway.app/arcade/java-summarize-service-warnings#coding-challenge) | Review trace depth |
| [Process a stream while its source is open](https://itverse-production.up.railway.app/lessons/java-streams-resource-lifetime) | 10 + 12 | 3 / 4 / 2 / 2 | 427 | 4 | — | Review trace depth · Add a tested applied task |
| [Read Java files and HTTP responses within explicit contracts](https://itverse-production.up.railway.app/lessons/java-files-and-http-client-contracts) | 14 + 17 | 3 / 3 / 3 / 2 | 396 | 4 | — | Review trace depth · Add a tested applied task |
| [Build a table-driven test for a Java contract](https://itverse-production.up.railway.app/lessons/java-parser-test-matrix) | 10 + 12 | 3 / 4 / 2 / 2 | 405 | 4 | — | Review trace depth · Add a tested applied task |
| [Build, test and run a packaged Java utility](https://itverse-production.up.railway.app/lessons/java-maven-packaged-verification) | 15 + 20 | 3 / 3 / 3 / 1 | 526 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Return worker results and failures with futures](https://itverse-production.up.railway.app/lessons/java-executors-futures) | 10 + 13 | 3 / 4 / 2 / 2 | 427 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace JVM frames, heap references, and a worker handoff](https://itverse-production.up.railway.app/lessons/java-jvm-frames-publication-visual) | 12 + 14 | 3 / 4 / 5 / 2 | 608 | 4 | — | Add a tested applied task |
| [Bound Java work with monitors, queues and virtual threads](https://itverse-production.up.railway.app/lessons/java-monitors-and-virtual-workers) | 17 + 19 | 3 / 3 / 3 / 2 | 412 | 4 | — | Review trace depth · Add a tested applied task |
| [Test a loopback HTTP service contract](https://itverse-production.up.railway.app/lessons/java-loopback-http-service) | 11 + 13 | 3 / 4 / 2 / 2 | 438 | 4 | — | Review trace depth · Add a tested applied task |
| [Validate a JDBC transaction and its resource lifetimes](https://itverse-production.up.railway.app/lessons/java-jdbc-transaction-lab) | 13 + 16 | 3 / 3 / 3 / 1 | 440 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Wire a read-only Spring Boot endpoint with constructor injection](https://itverse-production.up.railway.app/lessons/java-spring-boot-constructor-injection) | 16 + 21 | 3 / 3 / 3 / 1 | 578 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Trace what triggers JVM class initialization](https://itverse-production.up.railway.app/lessons/java-class-initialization) | 10 + 12 | 3 / 4 / 2 / 2 | 413 | 4 | — | Review trace depth · Add a tested applied task |
| [Read Java bytecode and gather JIT and GC evidence](https://itverse-production.up.railway.app/lessons/java-bytecode-jit-and-gc-evidence) | 15 + 19 | 3 / 3 / 3 / 3 | 589 | 4 | — | Review trace depth · Add a tested applied task |
| [Build a versioned Java inventory store](https://itverse-production.up.railway.app/lessons/java-versioned-inventory-capstone) | 15 + 19 | 3 / 4 / 4 / 3 | 633 | 4 | [local](https://itverse-production.up.railway.app/arcade/java-boss-versioned-reservation#coding-challenge) | Review explanation, diagnostics, and measured practice time |

## JavaScript

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Values and functions](https://itverse-production.up.railway.app/lessons/js-values-functions) | 6 + 10 | 3 / 3 / 3 / 2 | 404 | 4 | — | Review trace depth · Add a tested applied task |
| [Predict JavaScript values, conversions and host support](https://itverse-production.up.railway.app/lessons/js-ecmascript-values-and-hosts) | 11 + 13 | 3 / 3 / 3 / 2 | 350 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace JavaScript bindings, closures and call-site this](https://itverse-production.up.railway.app/lessons/js-bindings-closures-and-this) | 12 + 14 | 3 / 3 / 3 / 2 | 316 | 4 | — | Review trace depth · Add a tested applied task |
| [Arrays and objects](https://itverse-production.up.railway.app/lessons/js-array-objects) | 7 + 10 | 3 / 3 / 3 / 2 | 360 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace property lookup and callback identity](https://itverse-production.up.railway.app/lessons/js-prototype-and-function-identity) | 9 + 12 | 3 / 4 / 4 / 2 | 446 | 4 | — | Add a tested applied task |
| [Promises and async functions](https://itverse-production.up.railway.app/lessons/js-promises) | 8 + 12 | 3 / 3 / 3 / 2 | 296 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace promise reactions and cancel obsolete work](https://itverse-production.up.railway.app/lessons/js-microtask-cancellation) | 10 + 14 | 3 / 4 / 3 / 2 | 522 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace closures, promise jobs, and a timer](https://itverse-production.up.railway.app/lessons/js-event-loop-closure-trace) | 9 + 12 | 3 / 4 / 4 / 2 | 493 | 4 | — | Add a tested applied task |
| [Use closures to keep and release listener state](https://itverse-production.up.railway.app/lessons/js-closure-listeners) | 10 + 13 | 3 / 4 / 3 / 2 | 559 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace DOM event propagation and delegate dynamic controls](https://itverse-production.up.railway.app/lessons/js-dom-delegation-and-defaults) | 12 + 16 | 3 / 3 / 3 / 1 | 367 | 4 | — | Add an independent runnable example · Review trace depth |
| [Batch browser DOM updates and restore view state with History](https://itverse-production.up.railway.app/lessons/js-rendering-batches-and-history) | 12 + 15 | 3 / 3 / 3 / 1 | 391 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Validate Fetch responses and keep only the newest result](https://itverse-production.up.railway.app/lessons/js-fetch-json-replacement) | 15 + 17 | 3 / 3 / 3 / 2 | 466 | 4 | — | Review trace depth · Add a tested applied task |
| [Use browser storage with origin, validation and failure contracts](https://itverse-production.up.railway.app/lessons/js-origin-storage-contracts) | 11 + 14 | 3 / 3 / 3 / 1 | 419 | 4 | [browser](https://itverse-production.up.railway.app/arcade/js-settings-recovery-project#coding-challenge) | Add an independent runnable example · Review trace depth |
| [Send work to a dedicated worker and transfer byte ownership](https://itverse-production.up.railway.app/lessons/js-workers-and-transfer-ownership) | 12 + 16 | 3 / 3 / 3 / 3 | 447 | 4 | — | Review trace depth · Add a tested applied task |
| [Build a JavaScript package with an explicit boundary](https://itverse-production.up.railway.app/lessons/js-module-contracts) | 11 + 13 | 3 / 5 / 3 / 1 | 430 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build a bounded Node HTTP handler](https://itverse-production.up.railway.app/lessons/js-stream-service) | 11 + 16 | 3 / 5 / 3 / 1 | 418 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Test cancellation and time without sleep-based assertions](https://itverse-production.up.railway.app/lessons/js-test-observable-boundaries) | 10 + 13 | 3 / 5 / 3 / 1 | 373 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Decode split Node.js buffers and verify stream behavior](https://itverse-production.up.railway.app/lessons/js-node-utf8-stream-tests) | 14 + 17 | 3 / 3 / 3 / 1 | 432 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Deliver a tested searchable catalog](https://itverse-production.up.railway.app/lessons/js-search-delivery) | 11 + 16 | 3 / 5 / 3 / 1 | 416 | 4 | [browser](https://itverse-production.up.railway.app/arcade/js-catalog-release-boss#coding-challenge) | Add an independent runnable example · Review trace depth |

## TypeScript

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Types and object shapes](https://itverse-production.up.railway.app/lessons/ts-types-objects) | 7 + 11 | 3 / 3 / 3 / 2 | 362 | 4 | — | Review trace depth · Add a tested applied task |
| [Model object shapes, literal intent and inferred callbacks](https://itverse-production.up.railway.app/lessons/ts-structural-models-and-inference) | 12 + 15 | 3 / 3 / 4 / 2 | 607 | 4 | — | Review explanation, diagnostics, and measured practice time |
| [Union types and narrowing](https://itverse-production.up.railway.app/lessons/ts-narrowing-state) | 7 + 12 | 3 / 3 / 3 / 2 | 297 | 4 | — | Review trace depth · Add a tested applied task |
| [Follow TypeScript narrowing across control flow](https://itverse-production.up.railway.app/lessons/ts-narrowing-control-flow) | 9 + 12 | 3 / 4 / 4 / 2 | 470 | 4 | — | Add a tested applied task |
| [Generics and reusable functions](https://itverse-production.up.railway.app/lessons/ts-generics) | 7 + 11 | 3 / 3 / 3 / 2 | 324 | 4 | — | Review trace depth · Add a tested applied task |
| [Choose overloads and preserve a type relationship through a registry](https://itverse-production.up.railway.app/lessons/ts-overloads-and-constrained-registries) | 12 + 16 | 3 / 3 / 4 / 2 | 547 | 4 | — | Add a tested applied task |
| [Preserve property types through generic projections](https://itverse-production.up.railway.app/lessons/ts-generic-key-projections) | 10 + 13 | 3 / 4 / 3 / 2 | 509 | 4 | — | Review trace depth · Add a tested applied task |
| [Build mapped and conditional TypeScript types](https://itverse-production.up.railway.app/lessons/ts-mapped-conditional-types) | 10 + 12 | 3 / 4 / 4 / 2 | 467 | 4 | — | Add a tested applied task |
| [Derive event names and payloads from one model](https://itverse-production.up.railway.app/lessons/ts-derived-event-contracts) | 13 + 17 | 3 / 4 / 4 / 2 | 404 | 4 | — | Add a tested applied task |
| [Design TypeScript classes and package boundaries](https://itverse-production.up.railway.app/lessons/ts-class-module-boundaries) | 10 + 14 | 3 / 5 / 3 / 1 | 412 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Design class boundaries and inspect enum output](https://itverse-production.up.railway.app/lessons/ts-class-enum-lowering) | 12 + 15 | 3 / 4 / 4 / 2 | 393 | 4 | — | Add a tested applied task |
| [Publish an ESM package with checked declarations](https://itverse-production.up.railway.app/lessons/ts-module-package-and-declarations) | 14 + 20 | 3 / 4 / 4 / 1 | 538 | 4 | — | Add an independent runnable example · Add a tested applied task |
| [Decode unknown input into an exhaustive result](https://itverse-production.up.railway.app/lessons/ts-runtime-status-decoding) | 11 + 14 | 3 / 4 / 3 / 2 | 515 | 4 | [local](https://itverse-production.up.railway.app/arcade/ts-unknown-job-project#coding-challenge) | Review trace depth |
| [Decode versioned payloads and classify promise failures](https://itverse-production.up.railway.app/lessons/ts-versioned-decoder-and-promises) | 14 + 21 | 3 / 4 / 4 / 2 | 385 | 4 | — | Add a tested applied task |
| [Verify TypeScript source, declarations and emitted JavaScript](https://itverse-production.up.railway.app/lessons/ts-compiler-contracts) | 10 + 14 | 3 / 5 / 3 / 1 | 404 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Migrate a JavaScript module with a strict compiler project](https://itverse-production.up.railway.app/lessons/ts-js-migration-and-tsconfig) | 12 + 18 | 3 / 4 / 4 / 1 | 406 | 4 | — | Add an independent runnable example · Add a tested applied task |
| [Build a typed event boundary and consumer tests](https://itverse-production.up.railway.app/lessons/ts-validated-events) | 11 + 16 | 3 / 5 / 3 / 1 | 394 | 4 | [local](https://itverse-production.up.railway.app/arcade/ts-versioned-intake-boss#coding-challenge) | Add an independent runnable example · Review trace depth |

## HTML

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Document structure and semantics](https://itverse-production.up.railway.app/lessons/html-document-structure) | 7 + 10 | 3 / 3 / 3 / 1 | 394 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Trace HTML bytes into a DOM and painted page](https://itverse-production.up.railway.app/lessons/html-dom-rendering-trace) | 9 + 12 | 3 / 4 / 4 / 2 | 494 | 4 | — | Add a tested applied task |
| [Data tables and disclosures](https://itverse-production.up.railway.app/lessons/html-tables-disclosure) | 7 + 10 | 3 / 3 / 3 / 1 | 342 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Embed an accessible technical diagram with SVG](https://itverse-production.up.railway.app/lessons/html-accessible-svg) | 10 + 12 | 3 / 4 / 3 / 1 | 593 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Responsive media and captions](https://itverse-production.up.railway.app/lessons/html-responsive-media) | 12 + 13 | 3 / 3 / 3 / 2 | 218 | 4 | — | Review trace depth · Add a tested applied task |
| [Canvas, SVG, and accessible interaction](https://itverse-production.up.railway.app/lessons/html-canvas-svg-access) | 12 + 13 | 3 / 3 / 3 / 1 | 178 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Forms and input labels](https://itverse-production.up.railway.app/lessons/html-forms) | 8 + 11 | 3 / 4 / 3 / 1 | 388 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Give a form accessible validation feedback](https://itverse-production.up.railway.app/lessons/html-form-feedback) | 10 + 13 | 3 / 4 / 3 / 1 | 649 | 4 | [browser](https://itverse-production.up.railway.app/arcade/html-validation-feedback-project#coding-challenge) | Add an independent runnable example · Review trace depth |
| [Trace an accessible form through validation and submission](https://itverse-production.up.railway.app/lessons/html-form-constraint-flow) | 9 + 12 | 3 / 4 / 4 / 2 | 468 | 4 | — | Add a tested applied task |
| [Connect scripts and styles with progressive enhancement](https://itverse-production.up.railway.app/lessons/html-progressive-assets) | 10 + 13 | 3 / 5 / 3 / 1 | 405 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Metadata, headings, and link previews](https://itverse-production.up.railway.app/lessons/html-metadata-previews) | 12 + 13 | 3 / 3 / 3 / 1 | 171 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Templates, slots, and custom elements](https://itverse-production.up.railway.app/lessons/html-custom-elements) | 13 + 18 | 3 / 3 / 3 / 2 | 547 | 4 | — | Review trace depth · Add a tested applied task |
| [Drag, storage, and location fallbacks](https://itverse-production.up.railway.app/lessons/html-browser-capabilities) | 12 + 13 | 3 / 3 / 3 / 1 | 179 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build accessible navigation and mixed-language text](https://itverse-production.up.railway.app/lessons/html-language-bidi-navigation) | 10 + 13 | 3 / 5 / 3 / 1 | 335 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Validate source, rendered DOM and browser behavior](https://itverse-production.up.railway.app/lessons/html-validate-rendered-documents) | 10 + 13 | 3 / 5 / 3 / 1 | 364 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Parsing, responsive layout, and trust boundaries](https://itverse-production.up.railway.app/lessons/html-parser-responsive-boundaries) | 12 + 13 | 3 / 3 / 3 / 1 | 165 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Publish and verify an accessible service handoff](https://itverse-production.up.railway.app/lessons/html-handoff-document) | 11 + 15 | 3 / 5 / 3 / 1 | 362 | 4 | [browser](https://itverse-production.up.railway.app/arcade/html-operations-handoff-boss#coding-challenge) | Add an independent runnable example · Review trace depth |

## CSS

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Stylesheets, cascade, and the box model](https://itverse-production.up.railway.app/lessons/css-cascade-box) | 8 + 11 | 3 / 3 / 3 / 2 | 326 | 4 | — | Review trace depth · Add a tested applied task |
| [Control selectors, state and specificity](https://itverse-production.up.railway.app/lessons/css-selector-cascade-contracts) | 13 + 16 | 3 / 3 / 3 / 1 | 466 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Flexbox and Grid layout](https://itverse-production.up.railway.app/lessons/css-flex-grid) | 8 + 11 | 3 / 3 / 3 / 2 | 341 | 4 | — | Review trace depth · Add a tested applied task |
| [Calculate box sizes in Flexbox and Grid](https://itverse-production.up.railway.app/lessons/css-flex-grid-sizing-trace) | 10 + 13 | 3 / 4 / 4 / 2 | 506 | 4 | — | Add a tested applied task |
| [Positioning, containing blocks, and stacking](https://itverse-production.up.railway.app/lessons/css-positioning-stacking-contexts) | 13 + 14 | 3 / 3 / 3 / 1 | 226 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Implicit grid, named areas, and subgrid](https://itverse-production.up.railway.app/lessons/css-grid-implicit-subgrid) | 13 + 14 | 3 / 3 / 3 / 1 | 216 | 4 | [browser](https://itverse-production.up.railway.app/arcade/css-service-grid-project#coding-challenge) | Add an independent runnable example · Review trace depth |
| [Responsive design and visible focus](https://itverse-production.up.railway.app/lessons/css-responsive-focus) | 8 + 11 | 3 / 3 / 3 / 2 | 367 | 4 | — | Review trace depth · Add a tested applied task |
| [Design readable typography and surface treatments](https://itverse-production.up.railway.app/lessons/css-readable-type-surfaces) | 10 + 13 | 3 / 5 / 3 / 1 | 398 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Paint surface layers and preserve visible focus](https://itverse-production.up.railway.app/lessons/css-paint-layers-and-visible-focus) | 13 + 16 | 3 / 3 / 3 / 2 | 393 | 4 | — | Review trace depth · Add a tested applied task |
| [Design interaction states that work without motion](https://itverse-production.up.railway.app/lessons/css-reduced-motion-states) | 10 + 13 | 3 / 4 / 3 / 2 | 545 | 4 | — | Review trace depth · Add a tested applied task |
| [Transforms, keyframes, and reduced motion](https://itverse-production.up.railway.app/lessons/css-transform-keyframes-reduced) | 14 + 19 | 3 / 3 / 3 / 4 | 513 | 4 | — | Review trace depth · Add a tested applied task |
| [Build responsive cards with a deliberate cascade](https://itverse-production.up.railway.app/lessons/css-layered-responsive-cards) | 10 + 14 | 3 / 4 / 3 / 3 | 504 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace cascade layers and container queries](https://itverse-production.up.railway.app/lessons/css-cascade-container-trace) | 10 + 13 | 3 / 4 / 4 / 2 | 473 | 4 | — | Add a tested applied task |
| [Build fluid type and sizing with design tokens](https://itverse-production.up.railway.app/lessons/css-fluid-tokens-and-relative-type) | 13 + 18 | 3 / 3 / 3 / 3 | 414 | 4 | — | Review trace depth · Add a tested applied task |
| [Debug responsive layout with computed evidence](https://itverse-production.up.railway.app/lessons/css-debug-layout-evidence) | 10 + 14 | 3 / 5 / 3 / 1 | 378 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build a responsive operations review interface](https://itverse-production.up.railway.app/lessons/css-shift-review-interface) | 11 + 15 | 3 / 5 / 3 / 1 | 359 | 4 | [browser](https://itverse-production.up.railway.app/arcade/css-shift-console-boss#coding-challenge) | Add an independent runnable example · Review trace depth |

## SQL

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Select and filter rows](https://itverse-production.up.railway.app/lessons/sql-select-filter) | 7 + 9 | 3 / 3 / 2 / 1 | 220 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Join tables and count related rows](https://itverse-production.up.railway.app/lessons/sql-joins-grouping) | 8 + 11 | 3 / 3 / 2 / 1 | 230 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Read SQL groups, NULLs, and measured values](https://itverse-production.up.railway.app/lessons/sql-grouping-null-and-having) | 13 + 18 | 3 / 3 / 3 / 2 | 393 | 4 | — | Review trace depth |
| [Predict join multiplicity and preserve unmatched rows](https://itverse-production.up.railway.app/lessons/sql-join-cardinality-and-row-preservation) | 15 + 20 | 3 / 3 / 3 / 2 | 433 | 4 | [local](https://itverse-production.up.railway.app/arcade/sql-active-service-checks#coding-challenge) | Review trace depth |
| [Model keys, relationships and generated values](https://itverse-production.up.railway.app/lessons/sql-relational-invariants) | 10 + 16 | 3 / 5 / 2 / 1 | 288 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build per-queue metrics with CTEs and window functions](https://itverse-production.up.railway.app/lessons/sql-cte-window-metrics) | 12 + 14 | 3 / 4 / 2 / 2 | 638 | 4 | [local](https://itverse-production.up.railway.app/arcade/sql-incident-review-boss#coding-challenge) | Review trace depth |
| [Choose subqueries, set operators, and bounded recursion](https://itverse-production.up.railway.app/lessons/sql-subqueries-sets-and-recursive-paths) | 17 + 23 | 3 / 3 / 3 / 2 | 475 | 4 | — | Review trace depth · Add a tested applied task |
| [Keep a capacity limit correct with transactions and constraints](https://itverse-production.up.railway.app/lessons/sql-transactions-invariants) | 13 + 16 | 3 / 5 / 2 / 1 | 688 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Trace transactions, snapshots and savepoint recovery](https://itverse-production.up.railway.app/lessons/sql-mvcc-snapshot-workflow) | 14 + 24 | 3 / 4 / 4 / 1 | 419 | 4 | — | Add an independent runnable example · Add a tested applied task |
| [Trace row locks, deadlocks, and complete transaction retries](https://itverse-production.up.railway.app/lessons/sql-row-locks-and-retry-workflows) | 17 + 24 | 3 / 3 / 3 / 2 | 687 | 4 | — | Review trace depth · Add a tested applied task |
| [Make SQL writes and schema migrations recoverable](https://itverse-production.up.railway.app/lessons/sql-additive-data-migrations) | 11 + 22 | 3 / 5 / 2 / 1 | 301 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Roll out constraints and enforce a least-privilege view](https://itverse-production.up.railway.app/lessons/sql-constraint-rollouts-and-reader-roles) | 16 + 22 | 3 / 3 / 3 / 2 | 467 | 4 | — | Review trace depth · Add a tested applied task |
| [Verify a multicolumn index and interpret EXPLAIN](https://itverse-production.up.railway.app/lessons/sql-index-explain) | 10 + 16 | 3 / 4 / 2 / 1 | 541 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Trace joins, selectivity and execution plans](https://itverse-production.up.railway.app/lessons/sql-join-index-plan-trace) | 13 + 22 | 3 / 4 / 4 / 2 | 447 | 4 | — | Add a tested applied task |
| [Measure selective indexes and physical join plans](https://itverse-production.up.railway.app/lessons/sql-measured-plans-and-selective-indexes) | 17 + 24 | 3 / 3 / 3 / 2 | 552 | 4 | — | Review trace depth · Add a tested applied task |
| [Distinguish partition pruning from replica replay](https://itverse-production.up.railway.app/lessons/sql-partition-pruning-and-replay-boundaries) | 17 + 23 | 3 / 3 / 3 / 2 | 582 | 4 | — | Review trace depth · Add a tested applied task |
| [Design views, materialized views and trigger contracts](https://itverse-production.up.railway.app/lessons/sql-reporting-objects) | 11 + 20 | 3 / 5 / 2 / 1 | 275 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Distinguish functions, procedures, triggers, and writable views](https://itverse-production.up.railway.app/lessons/sql-functions-procedures-and-trigger-contracts) | 15 + 22 | 3 / 3 / 3 / 3 | 500 | 4 | — | Review trace depth · Add a tested applied task |
| [Build and defend a PostgreSQL reporting pipeline](https://itverse-production.up.railway.app/lessons/sql-latency-report-review) | 10 + 22 | 3 / 5 / 2 / 1 | 245 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |

## Bash

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Arguments and quoting](https://itverse-production.up.railway.app/lessons/bash-arguments-and-quoting) | 7 + 9 | 3 / 3 / 2 / 2 | 249 | 4 | — | Review trace depth · Add a tested applied task |
| [Trace Bash expansion and verify the argument vector](https://itverse-production.up.railway.app/lessons/bash-expansion-and-glob-boundaries) | 16 + 21 | 3 / 3 / 3 / 2 | 566 | 4 | — | Review trace depth · Add a tested applied task |
| [Read lines and return useful status](https://itverse-production.up.railway.app/lessons/bash-read-input-and-status) | 8 + 11 | 3 / 3 / 2 / 1 | 269 | 4 | [local](https://itverse-production.up.railway.app/arcade/bash-forward-records#coding-challenge) | Add an independent runnable example · Review trace depth |
| [Validate and aggregate tab-separated metrics with awk](https://itverse-production.up.railway.app/lessons/bash-tabular-awk) | 11 + 14 | 3 / 5 / 2 / 1 | 543 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Trace pipe descriptors, process scope, and stage results](https://itverse-production.up.railway.app/lessons/bash-pipe-descriptors-visual) | 14 + 17 | 3 / 4 / 5 / 2 | 598 | 4 | — | Add a tested applied task |
| [Route file descriptors and check the producer before using its output](https://itverse-production.up.railway.app/lessons/bash-redirect-and-check-producers) | 17 + 22 | 3 / 3 / 3 / 2 | 570 | 4 | — | Review trace depth |
| [Process text records and filenames without losing boundaries](https://itverse-production.up.railway.app/lessons/bash-portable-text-and-filename-pipelines) | 18 + 26 | 3 / 3 / 3 / 2 | 610 | 4 | — | Review trace depth · Add a tested applied task |
| [Control Bash scope, quoting and argument arrays](https://itverse-production.up.railway.app/lessons/bash-scope-and-expansion) | 10 + 14 | 3 / 5 / 2 / 1 | 290 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Parse Bash options and validate values before arithmetic](https://itverse-production.up.railway.app/lessons/bash-parse-options-and-bounded-values) | 18 + 23 | 3 / 3 / 3 / 2 | 627 | 4 | — | Review trace depth · Add a tested applied task |
| [Stage a report safely and clean up with EXIT traps](https://itverse-production.up.railway.app/lessons/bash-traps-atomic-output) | 12 + 16 | 3 / 5 / 2 / 2 | 587 | 4 | — | Review trace depth · Add a tested applied task |
| [Supervise background jobs and preserve signal outcomes](https://itverse-production.up.railway.app/lessons/bash-own-and-reap-background-jobs) | 17 + 24 | 3 / 3 / 3 / 2 | 691 | 4 | — | Review trace depth · Add a tested applied task |
| [Inspect every Bash pipeline stage before trusting its output](https://itverse-production.up.railway.app/lessons/bash-pipeline-stage-status) | 10 + 13 | 3 / 4 / 2 / 2 | 481 | 4 | — | Review trace depth · Add a tested applied task |
| [Write idempotent and observable Bash automation](https://itverse-production.up.railway.app/lessons/bash-bounded-automation) | 8 + 12 | 3 / 5 / 2 / 1 | 269 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Publish an idempotent report under a scheduler-like environment](https://itverse-production.up.railway.app/lessons/bash-schedule-idempotent-publication) | 21 + 31 | 3 / 3 / 3 / 1 | 667 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build a validated operational handoff reconciler](https://itverse-production.up.railway.app/lessons/bash-reconcile-handoffs) | 12 + 24 | 3 / 5 / 2 / 1 | 308 | 4 | [local](https://itverse-production.up.railway.app/arcade/bash-review-handoff-boss#coding-challenge) | Add an independent runnable example · Review trace depth |

## Go

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Build and test a first Go module](https://itverse-production.up.railway.app/lessons/go-modules-build-and-release) | 12 + 18 | 3 / 3 / 3 / 1 | 522 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Functions, types, and explicit errors](https://itverse-production.up.railway.app/lessons/go-functions-and-errors) | 7 + 9 | 3 / 3 / 2 / 2 | 343 | 4 | — | Review trace depth · Add a tested applied task |
| [Group data with slices and maps](https://itverse-production.up.railway.app/lessons/go-slices-and-maps) | 8 + 9 | 3 / 3 / 2 / 2 | 320 | 4 | — | Review trace depth · Add a tested applied task |
| [Count Go values, array copies and UTF-8 runes](https://itverse-production.up.railway.app/lessons/go-values-arrays-and-runes) | 13 + 16 | 3 / 3 / 3 / 2 | 432 | 4 | [local](https://itverse-production.up.railway.app/arcade/go-message-width#coding-challenge) | Review trace depth |
| [Small Go interfaces and test doubles](https://itverse-production.up.railway.app/lessons/go-interface-boundaries) | 10 + 12 | 4 / 4 / 2 / 1 | 364 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Trace receiver methods, embedding and typed errors](https://itverse-production.up.railway.app/lessons/go-methods-embedding-and-errors) | 14 + 18 | 3 / 4 / 4 / 2 | 443 | 4 | — | Add a tested applied task |
| [Design generic operations with explicit constraints](https://itverse-production.up.railway.app/lessons/go-generic-keys-and-constraints) | 13 + 17 | 3 / 3 / 3 / 2 | 414 | 4 | — | Review trace depth · Add a tested applied task |
| [Read bounded streams and validate serialized records](https://itverse-production.up.railway.app/lessons/go-strict-stream-contracts) | 10 + 12 | 3 / 3 / 2 / 2 | 412 | 4 | — | Review trace depth · Add a tested applied task |
| [Handle partial Go reads and verify file cleanup](https://itverse-production.up.railway.app/lessons/go-files-partial-reads-and-cleanup) | 12 + 17 | 3 / 3 / 3 / 2 | 455 | 4 | — | Review trace depth · Add a tested applied task |
| [Cancelable Go pipelines and worker shutdown](https://itverse-production.up.railway.app/lessons/go-cancellable-channel) | 11 + 14 | 4 / 4 / 2 / 1 | 352 | 4 | [local](https://itverse-production.up.railway.app/arcade/go-probe-pipeline-boss#coding-challenge) | Add an independent runnable example · Review trace depth |
| [Trace channel handoff, buffering, and sender shutdown](https://itverse-production.up.railway.app/lessons/go-channel-handoff-visual) | 11 + 13 | 3 / 4 / 5 / 2 | 591 | 4 | — | Add a tested applied task |
| [Protect a shared invariant and join Go workers](https://itverse-production.up.railway.app/lessons/go-mutexes-joins-and-race-checking) | 15 + 20 | 3 / 3 / 3 / 1 | 489 | 4 | — | Add an independent runnable example · Review trace depth |
| [Test boundaries and measure Go performance](https://itverse-production.up.railway.app/lessons/go-tests-benchmarks-observability) | 11 + 15 | 3 / 3 / 2 / 1 | 389 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Measure Go allocation, retention and blocking](https://itverse-production.up.railway.app/lessons/go-gc-profiles-and-runtime-metrics) | 15 + 23 | 3 / 3 / 3 / 1 | 434 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Go HTTP handlers and in-process contract tests](https://itverse-production.up.railway.app/lessons/go-http-handler-contracts) | 11 + 13 | 4 / 4 / 2 / 1 | 348 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Verify a Go HTTP client on a real loopback connection](https://itverse-production.up.railway.app/lessons/go-http-client-deadlines-and-streams) | 16 + 22 | 3 / 3 / 3 / 2 | 424 | 4 | — | Review trace depth · Add a tested applied task |
| [Design safe Go interoperation boundaries](https://itverse-production.up.railway.app/lessons/go-reflection-abi-boundaries) | 10 + 12 | 3 / 3 / 2 / 2 | 378 | 4 | — | Review trace depth · Add a tested applied task |
| [Build a bounded HTTP measurement service](https://itverse-production.up.railway.app/lessons/go-bounded-http-capstone) | 12 + 15 | 3 / 4 / 2 / 1 | 405 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |

## Rust

| Lesson | Study + practice | Evidence counts | Instruction words | Worked tiers | Arcade workspace | Next editorial checks |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| [Build a first Rust program with Cargo](https://itverse-production.up.railway.app/lessons/rust-cargo-types-control-flow) | 10 + 17 | 3 / 3 / 2 / 2 | 366 | 4 | — | Review trace depth · Add a tested applied task |
| [Ownership and string borrowing](https://itverse-production.up.railway.app/lessons/rust-ownership-and-borrowing) | 8 + 11 | 3 / 3 / 2 / 2 | 252 | 4 | — | Review trace depth · Add a tested applied task |
| [Return borrowed text with precise lifetimes](https://itverse-production.up.railway.app/lessons/rust-borrowed-lifetimes) | 11 + 13 | 4 / 4 / 2 / 1 | 462 | 4 | [local](https://itverse-production.up.railway.app/arcade/rust-borrowed-budget#coding-challenge) | Add an independent runnable example · Review trace depth |
| [See a borrow end before an owner changes](https://itverse-production.up.railway.app/lessons/rust-borrow-regions-visual) | 14 + 16 | 3 / 4 / 5 / 2 | 580 | 4 | — | Add a tested applied task |
| [Validate input with Result](https://itverse-production.up.railway.app/lessons/rust-result-and-input) | 8 + 12 | 3 / 3 / 2 / 1 | 233 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Preserve the meaning of Rust parser errors](https://itverse-production.up.railway.app/lessons/rust-typed-error-boundaries) | 11 + 14 | 4 / 4 / 2 / 1 | 420 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Model state transitions and preserve error causes](https://itverse-production.up.railway.app/lessons/rust-model-patterns-and-error-conversion) | 13 + 18 | 3 / 4 / 4 / 2 | 412 | 4 | — | Add a tested applied task |
| [Choose Rust trait bounds and dynamic dispatch](https://itverse-production.up.railway.app/lessons/rust-trait-dispatch) | 12 + 17 | 4 / 4 / 2 / 1 | 446 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build an ordered collection report with borrowing and closures](https://itverse-production.up.railway.app/lessons/rust-owned-collections-and-closure-capture) | 13 + 18 | 3 / 4 / 4 / 2 | 440 | 4 | — | Review explanation, diagnostics, and measured practice time |
| [Connect associated types, dispatch, and shared ownership](https://itverse-production.up.railway.app/lessons/rust-associated-types-and-dispatch) | 13 + 18 | 3 / 4 / 4 / 2 | 426 | 4 | — | Add a tested applied task |
| [Write Rust tests around boundaries and invariants](https://itverse-production.up.railway.app/lessons/rust-test-boundaries) | 11 + 13 | 4 / 4 / 2 / 1 | 434 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build a Cargo workspace and test its feature and public API contracts](https://itverse-production.up.railway.app/lessons/rust-cargo-workspace-and-feature-contracts) | 15 + 23 | 3 / 4 / 4 / 1 | 459 | 4 | — | Add an independent runnable example · Add a tested applied task |
| [Use Rust channels for bounded work and clean shutdown](https://itverse-production.up.railway.app/lessons/rust-bounded-channels) | 13 + 17 | 4 / 4 / 2 / 1 | 477 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Share state safely and give worker threads a shutdown path](https://itverse-production.up.railway.app/lessons/rust-shared-state-and-thread-lifetimes) | 13 + 19 | 3 / 4 / 4 / 2 | 400 | 4 | — | Add a tested applied task |
| [Follow a Rust future from pinning to wake-up and cancellation](https://itverse-production.up.railway.app/lessons/rust-future-polling-and-pinning) | 15 + 20 | 3 / 4 / 4 / 2 | 446 | 4 | — | Add a tested applied task |
| [Read binary records and define a Rust ABI boundary](https://itverse-production.up.railway.app/lessons/rust-binary-layout-and-ffi) | 12 + 23 | 3 / 3 / 2 / 1 | 459 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Design Rust macros with explicit expansion rules](https://itverse-production.up.railway.app/lessons/rust-checked-declarative-macros) | 12 + 16 | 3 / 3 / 2 / 1 | 391 | 4 | — | Add an independent runnable example · Review trace depth · Add a tested applied task |
| [Build a bounded Rust state report](https://itverse-production.up.railway.app/lessons/rust-bounded-state-import) | 13 + 20 | 3 / 4 / 2 / 1 | 380 | 4 | [local](https://itverse-production.up.railway.app/arcade/rust-inventory-import-boss#coding-challenge) | Add an independent runnable example · Review trace depth |

Regenerate with `node scripts/audit-lessons.mjs --matrix`. Use `--all --json` for underlying evidence, including assessment tiers, references, lesson links, and registered fixtures.
