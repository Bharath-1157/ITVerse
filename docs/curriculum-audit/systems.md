# Systems programming curriculum audit

Baseline commit `bff38ca`. This audit inspected the topic inventory, syllabus sequence, lesson structure and fixture registrations for all 102 C, C++, Bash and Rust lessons. The selected examples below received closer reading of the explanation, runnable source, practice and assessment. The structural scan does not evaluate every explanation for accuracy or measure learner mastery.

| Course | Modules | Lessons | Topic records | Reviewed | Linked and awaiting review | Unmapped | Lessons with one native fixture |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| C | 11 | 43 | 107 | 2 | 105 | 0 | 4 |
| C++ | 10 | 23 | 101 | 6 | 73 | 22 | 5 |
| Bash | 8 | 17 | 83 | 5 | 68 | 10 | 8 |
| Rust | 9 | 19 | 92 | 6 | 68 | 18 | 10 |
| **Total** | **38** | **102** | **383** | **19** | **314** | **50** | **27** |

Module tables show the complete registered inventory at this baseline. Identical counts in different columns have different meanings. Reviewed records meet the existing six-check gate. Linked records have a lesson mapping and still need topic-level evidence review. Unmapped records lack a linked lesson. The separate recommendations name gaps outside the inventory and do not change the reported counts.

Cross-module lesson links affect 17 C, 13 C++, 20 Bash and 9 Rust topic records. Some links make sense in a deliberate progression, such as prerequisites that are taught earlier and reused later. Check the teaching sequence before moving links. Three published lessons have no incoming topic link in the inventory, `c-pointer-lifetimes`, `bash-tabular-awk` and `rust-ownership-and-borrowing`. Each contains instruction and could serve as a prerequisite or a better teaching anchor for some current mappings. [Structural benchmark](../LESSON_BENCHMARK_MATRIX.md) · [Checklist source](../../curriculum/concepts/)

The repository lesson checker ran 16 native fixtures across eight sampled lessons with no skips. The sample ran on arm64 macOS with Apple Clang 21.0.0, GNU Bash 5.2.37 and rustc 1.101.0. The Rust ABI sample exercised the registered Rust executable. The separate C consumer's build and execution remain a platform-specific check.

## C

| Syllabus module | Lessons | Reviewed | Linked and awaiting review | Unmapped |
| --- | ---: | ---: | ---: | ---: |
| Build and run C programs | 2 | 0 | 9 | 0 |
| Types, operators, and representations | 3 | 1 | 7 | 0 |
| Decisions, loops, and functions | 4 | 0 | 9 | 0 |
| Arrays, strings, and buffers | 4 | 0 | 9 | 0 |
| Headers, linking, and build systems | 3 | 0 | 8 | 0 |
| Pointers, scope, and lifetime | 4 | 1 | 11 | 0 |
| Records, ownership, and allocation | 10 | 0 | 16 | 0 |
| Files, parsing, and errors | 2 | 0 | 9 | 0 |
| Tests, debugging, and performance | 3 | 0 | 8 | 0 |
| Systems interfaces and concurrency | 6 | 0 | 11 | 0 |
| C capstone and interview practice | 2 | 0 | 8 | 0 |

**Strong evidence.** `c-types-conversions` gives different outputs for converting before and after division, rejects signed bounds without changing the output argument, and measures target type widths without assuming one architecture. The exact-boundary practice changes the result from acceptance at `INT_MAX` to rejection one larger. This is a useful model for pairing a visible invariant with learner-produced evidence. [Types and conversions](https://itverse-production.up.railway.app/lessons/c-types-conversions)

**Review first.** Ten topics attach to `c-pointer-address-walk`. Its two native fixtures support walking a 1-D array and reselecting the caller's pointer, and its independent tasks cover a rejected index and an empty span. Review `sizeof` decay exceptions, const qualification, 2-D row types and portable `%p` formatting against distinct examples and assessments. `c-matrix-layout-and-strides` has a registered pointer-to-row fixture worth checking first. The multi-standard topic mapped to `c-translation-stages` describes editions and hosted versus freestanding scope, while its fixtures test build stages and the hosted harness. A feature matrix needs a separate compiler proof. [Pointer lesson](https://itverse-production.up.railway.app/lessons/c-pointer-address-walk) · [Matrix strides](https://itverse-production.up.railway.app/lessons/c-matrix-layout-and-strides) · [Translation stages](https://itverse-production.up.railway.app/lessons/c-translation-stages)

### Missing or under-specified branches

| Domain → Module | Proposed topic and subtopics | Practical implementation and acceptance evidence |
| --- | --- | --- |
| Fundamentals → Types and representations | **C23 checked integer arithmetic.** `ckd_add`, `ckd_mul`, destination type limits, and compiler and library support as separate checks. Track `_BitInt` widths and `<stdbit.h>` separately because they address different problems. | Build a field-size calculator and exercise accepted and rejected size calculations. Run boundary inputs on named C23 toolchains, probe header availability, and compare a tested C17 fallback. Trace how the status directs the next calculation. [WG14 N3096, §7.20](https://open-std.org/jtc1/sc22/wg14/www/docs/n3096.pdf#page=330) |
| Core implementation → Arrays and text | **Character encoding and locale.** Bytes, multibyte state, incomplete and invalid sequences, and locale-dependent conversion. The existing buffer lessons cover capacity and NUL termination. | Decode a fixed byte sequence incrementally with `mbrtowc`, then distinguish success, incomplete input and an invalid sequence under named locales. Use only machine-available locales and report any unmet prerequisites. [WG14 N1570, §7.29.6](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf) |
| Core implementation → Numeric representation | **Floating-point environment.** Classification, rounding modes, exception flags and operation ordering as a separate question from displaying decimals or parsing. | Predict when a controlled operation rounds and what flag it raises, run at named optimization settings and verify guard conditions before making a portability claim. [WG14 N1570, §7.6](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf) |
| Systems → Concurrency | **Condition-variable queues and bounded shutdown.** Predicate under lock, empty and full transitions, absolute deadlines and selected clock, broadcast on close. The current pthread lesson exercises a lock-protected counter and atomic publication. | Build a bounded queue with deterministic barriers supporting empty, full and closed cases. Capture that notification alone does not change the predicate. Distinguish a timed wait from proven completion and use the fixture check time limit. [C atomics lesson](https://itverse-production.up.railway.app/lessons/c-pthreads-and-atomic-publication) · [POSIX condition-wait interface](https://man7.org/linux/man-pages/man3/pthread_cond_wait.3p.html) |

Proposed order. Review the dense pointer clusters and map the two-dimensional fixture first, then develop numeric and encoding branches, followed by the new queue work.

## C++

| Syllabus module | Lessons | Reviewed | Linked and awaiting review | Unmapped |
| --- | ---: | ---: | ---: | --- |
| Toolchain, types, and control flow | 4 | 3 | 7 | — |
| RAII, I/O, and error handling | 3 | 0 | 10 | Scoped locks and cleanup on early returns |
| Objects and value semantics | 3 | 3 | 6 | Automatic, static, thread and dynamic storage duration |
| Standard containers, iterators, and algorithms | 2 | 0 | 11 | — |
| Templates and generic programming | 3 | 0 | 10 | — |
| Class design and polymorphism | 2 | 0 | 8 | Value-like operator overloads · Static versus dynamic polymorphism tradeoffs |
| Project builds, tests, and debugging | 2 | 0 | 6 | Static versus dynamic linking · AddressSanitizer and UndefinedBehaviorSanitizer · Debugger stack and variable inspection · Cross-platform toolchains and reproducible builds |
| Concurrency and performance | 2 | 0 | 7 | False sharing and data locality · Allocation costs and move-aware storage · Sampling profiles and meaningful benchmark boundaries |
| Modern C++ language and library features | 1 | 0 | 3 | Modules and header-unit build requirements · Coroutine frames and suspension lifetime · C++20 three-way comparison · C++23 expected and explicit error results · C++23 mdspan and multidimensional access · Feature-test macros and library availability · Version migration and compatibility choices |
| C++ project and interview practice | 1 | 0 | 5 | Container choice and measured complexity · Copy and move contract documentation · Polymorphic extension design · Algorithm and memory debugging interviews |

**Strong evidence.** `cpp-raii-unwinding-visual` exercises two separate failure paths. The ownership fixture observes move and guard destruction after an exception, while an independent constructor fixture records the reverse release of completed subobjects. The practice changes the failure point and asks for a new predicted trace. [RAII unwinding](https://itverse-production.up.railway.app/lessons/cpp-raii-unwinding-visual) · [C++ working draft on constructor failures](https://eel.is/c++draft/except.ctor)

**Review first.** Eight topics share `cpp-container-choice-and-iterators`. It has direct evidence for ordered lookup, collisions, a consumed stream, transformation and list erase. The same examples do less for callable lifetime, allocation analysis and comparative list operation costs. Make those separate practice targets. `cpp-worker-queues-and-publication` discusses false sharing and paragraph-level measurement controls but its three fixtures check behavior, so retain the current gap pending actual experimental evidence. [Container choices](https://itverse-production.up.railway.app/lessons/cpp-container-choice-and-iterators) · [Worker queues](https://itverse-production.up.railway.app/lessons/cpp-worker-queues-and-publication)

### Missing or under-specified branches

| Domain → Module | Proposed topic and subtopics | Practical implementation and acceptance evidence |
| --- | --- | --- |
| Core implementation → Standard containers | **Borrowed buffer and text APIs.** Span extent, `string_view` length versus terminator, subview boundaries and retained-view lifetime. Several lessons use `string_view` without an inventory topic for its ownership contract. | Trace a bounded field first by view and then via an owning copy. Check a zero-length view and an interior substring without a terminator at its boundary. Make long-lived storage an explicit API decision. [C++ draft on spans](https://eel.is/c++draft/views.span) · [C++ draft on string views](https://eel.is/c++draft/string.view) |
| Core implementation → Standard library | **Allocation resources and container ownership.** Resource lifetime, `pmr::memory_resource` versus container storage, upstream allocations and release phases. The broader allocation-cost topic is already registered. | Compare a standard vector and a scoped arena-backed vector sourced from an instrumented resource. Assert equal outputs and count requests across a controlled workload and capacity change. [Allocator-aware containers](https://eel.is/c++draft/container.alloc.reqmts) · [Memory resource classes](https://eel.is/c++draft/mem.res) |
| Systems → Concurrency | **Cooperative cancellation.** `jthread`, `stop_token`, blocking wake-up and lifetime-safe cleanup. The current worker examples mention `jthread` and exercise C++17 `thread` paths. | Use a latch or predicate to request stop during idle and active phases and check notification and join outcomes under an explicit timeout. Require a supporting standard library for the C++20 fixture. [Worker counts](https://itverse-production.up.railway.app/lessons/cpp-safe-worker-counts) · [C++ draft on joining threads](https://eel.is/c++draft/thread.jthread.class) |
| Professional → Modern C++ | **Edition and toolchain compatibility.** The seven registered gaps need separate fixtures for the compiler, standard library and build system. Include named edition and version as fixture inputs. | Start with comparison and explicit failure values, then pair a multidimensional view with row and column traversals. Use a generated configuration check and tested module or coroutine lifecycle fixture before making a portability claim. [WG21 C++23 draft and editors' report](https://github.com/cplusplus/draft/blob/main/papers/n4951.md) |

Proposed order. Resolve storage duration, scoped locks and value-like operators before modern language features. Require debugger transcripts and controlled measurements for the deeper tooling and performance tasks.

## Bash

| Syllabus module | Lessons | Reviewed | Linked and awaiting review | Unmapped |
| --- | ---: | ---: | ---: | --- |
| Bash scripts, arguments, and quoting | 2 | 1 | 9 | — |
| Control flow, input, and status | 2 | 2 | 8 | — |
| Redirection, pipelines, and text processing | 4 | 0 | 13 | — |
| Expansion, arrays, and reusable script structure | 3 | 2 | 7 | Sourcing libraries and configuration execution |
| Jobs, processes, and cleanup | 2 | 0 | 9 | Timeout ownership and process termination |
| Reliability, portability, and tests | 1 | 0 | 7 | Bash syntax versus POSIX shell syntax · bash -n syntax checks · ShellCheck findings and suppressions · xtrace destinations and sensitive values |
| Operations automation and logging | 2 | 0 | 7 | Dry-run representation of intended changes · Structured logs and deterministic timestamps · Service supervision and restart policy |
| Bash project and interview practice | 1 | 0 | 8 | Dry-run and change review output |

**Strong evidence.** `bash-status-case-and-loop-exits` demonstrates word boundaries, `case` no-match behavior, loop break and numeric exit status in a running shell. Its review records bind the selected explanation, diagram step and assessment to the exercised command. `bash-pipe-descriptors-visual` gives useful existing unreviewed evidence by emitting rows from a failed producer, tracking descriptor destinations and preserving both stage statuses before another command replaces them. [Loop exits](https://itverse-production.up.railway.app/lessons/bash-status-case-and-loop-exits) · [Pipeline descriptors](https://itverse-production.up.railway.app/lessons/bash-pipe-descriptors-visual)

**Review first.** Ten topics attach to `bash-parse-options-and-bounded-values`. It checks short options, arrays, empty values, and numeric and exit-status boundaries. Version-sensitive nounset behavior and associative-array ordering need independent fixtures before credit. Bash `getopts` handling of an option-like token as a required argument is itself a test case. `bash-scope-and-expansion` already describes why sourcing executes in the current shell and why external configuration should be parsed as data. The missing sourcing mapping calls for a fixture that observes the exact variable, working-directory and return-status effects in a controlled shell. [Options and values](https://itverse-production.up.railway.app/lessons/bash-parse-options-and-bounded-values) · [Scope and expansion](https://itverse-production.up.railway.app/lessons/bash-scope-and-expansion)

### Missing or under-specified branches

| Domain → Module | Proposed topic and subtopics | Practical implementation and acceptance evidence |
| --- | --- | --- |
| Fundamentals → Bash scripts | **Bash startup profiles and non-interactive BASH_ENV.** Interactive versus non-interactive, login profiles, controlled `BASH_ENV`, and inherited environment. The cron example models a sparse environment. | Run controlled children with a temporary home and known startup fixtures. Compare the expected marker and local settings in clean interactive, login and non-interactive modes on a named Bash version. [GNU Bash manual, Invocation](https://man7.org/linux/man-pages/man1/bash.1.html#INVOCATION) |
| Core implementation → Reliability and tests | **Command substitution failure semantics.** `inherit_errexit`, default handling in substitution, POSIX mode, conditional context, and assigning stdout separately from exit status. The current content already introduces the two output channels. | Use a harmless local producer that fails before another command. Record stdout, stderr and status for default Bash, Bash POSIX mode, and an explicit status-checking design. Keep `bash -n` and ShellCheck assertions separate from runtime behavior. [GNU Bash manual, POSIX Mode](https://www.gnu.org/software/bash/manual/bash.pdf#page=125) |
| Systems → Jobs and cleanup | **Owning the lifetime of a timed command.** Child vs group ownership, cleanup and reaping, grace-period policy and explicit external timeout dependencies. The existing background-worker example demonstrates collecting worker statuses and trap cleanup. | Launch only a fixture-owned child, test normal exit and deadline expiry, verify both the returned policy status and absence of the owned child, and record Bash and platform utility versions. [Background workers](https://itverse-production.up.railway.app/lessons/bash-own-and-reap-background-jobs) · [GNU Bash manual, Job Control](https://www.gnu.org/software/bash/manual/bash.html#Job-Control) |
| Professional → Operations automation | **Structured plans and supervised execution.** Stable fields and timestamps, dry-run equivalence, bounded restart policy and observable status. These are inventoried separately in automation and portfolio. | Compare a fixed-clock plan to the actual applied manifest, including rejected partial input and retry after termination. Check log structure and verify the dry-run made no changes to target files. [Scheduling and publication lesson](https://itverse-production.up.railway.app/lessons/bash-schedule-idempotent-publication) · [systemd service documentation](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html) |

Proposed order. Add a distinct source-versus-execute exercise and a versioned shell portability lab, then extend status handling to subprocess supervision and dry-run parity.

## Rust

| Syllabus module | Lessons | Reviewed | Linked and awaiting review | Unmapped |
| --- | ---: | ---: | ---: | --- |
| Cargo, types, and control flow | 2 | 6 | 4 | — |
| Ownership, borrowing, and lifetimes | 3 | 0 | 11 | Lifetime elision and annotations |
| Structs, enums, and recoverable errors | 3 | 0 | 10 | — |
| Collections, traits, and generic APIs | 3 | 0 | 10 | — |
| Crates, dependencies, tests, and documentation | 2 | 0 | 9 | cargo fmt and Clippy checks |
| Threads, shared state, and async tasks | 3 | 0 | 11 | — |
| Systems programming and interoperability | 1 | 0 | 3 | Unsafe function preconditions and safety invariants · Borrowed buffers across a C interface · CString and CStr ownership and termination · Foreign resource cleanup and Drop · OS error translation and partial I/O · Cross-platform compilation constraints · Safe wrappers and boundary documentation |
| Macros and compile-time patterns | 1 | 0 | 2 | Macro hygiene and identifier lookup · Expression and statement expansion contexts · Derive procedural macro roles · Attribute and function-like procedural macros · Generated API visibility and documentation · Error messages and span quality · Compile-fail fixtures for invalid expansions · Choosing traits and functions before a macro |
| Rust project and interview practice | 1 | 0 | 8 | Allocation and throughput measurement |

**Strong evidence.** `rust-checked-bytes-and-expressions` uses distinct examples for checked narrowing and expression return values, and the practice pairs boundary inputs with an intentional compile diagnostic when a tail expression becomes a statement. `rust-future-polling-and-pinning` has two runnable traces for wake and drop and is a strong candidate for topic review. Cover the single-future contract before jumping to task supervision or runtime-specific cancellation claims. [Checked bytes and expressions](https://itverse-production.up.railway.app/lessons/rust-checked-bytes-and-expressions) · [Future polling and pinning](https://itverse-production.up.railway.app/lessons/rust-future-polling-and-pinning)

**Review first.** Nine topic records link to `rust-cargo-workspace-and-feature-contracts`. The registered standalone fixture checks a module boundary. Teaching workspace feature selection, lockfiles and doctests also uses a multi-file command sequence. Bind the workspace topics to their actual feature and docs checks instead of the standalone output. `rust-binary-layout-and-ffi` includes a scalar C consumer and explicit byte decoding, while the pointer-and-length portion is a forward-looking explanation. `rust-checked-declarative-macros` already describes declarative hygiene and shows evaluation count, but procedural macro roles are introductory prose. Keep the distinct proof requirements and avoid merging these gaps into a single broad topic. [Cargo workspace](https://itverse-production.up.railway.app/lessons/rust-cargo-workspace-and-feature-contracts) · [Binary layout and FFI](https://itverse-production.up.railway.app/lessons/rust-binary-layout-and-ffi) · [Declarative macros](https://itverse-production.up.railway.app/lessons/rust-checked-declarative-macros)

### Missing or under-specified branches

| Domain → Module | Proposed topic and subtopics | Practical implementation and acceptance evidence |
| --- | --- | --- |
| Core implementation → Ownership, borrowing, and lifetimes | **Lifetime relationships for inputs and outputs.** Elision for one versus multiple inputs, method receiver rule and explicit lifetime relationships. Follow with higher-ranked callback bounds as a separate advanced topic. | Compile a valid parser borrowing from one chosen input and reject an unrelated field that outlives its buffer. Add a higher-ranked consumer that can accept independently scoped references. Check stable diagnostic categories with passing controls. [Lifetime elision](https://doc.rust-lang.org/reference/lifetime-elision.html) · [Trait and lifetime bounds](https://doc.rust-lang.org/stable/reference/trait-bounds.html) |
| Core implementation → Collections, traits and generic APIs | **Trait coherence and extension.** Orphan rules, overlapping implementations, locally defined traits and local wrapper types. The current dispatch lessons address associated types and static versus dynamic calls. | Demonstrate an accepted local wrapper implementation and reject a conflicting blanket implementation with a compiler check and passing counterpart. Explain which crate owns each type and trait in the diagram. [Rust Reference on coherence](https://doc.rust-lang.org/reference/items/implementations.html#trait-implementation-coherence) |
| Systems → Interoperability | **Edition-aware foreign boundaries and platform scope.** Rust 2024 unsafe attributes and extern blocks, explicit C string ownership, documented reachable buffers, `core` and `alloc` separation. Existing FFI examples are Rust 2021. | Compile and link a pinned C consumer with fixed-width types for one known target and record producer/consumer ownership through a full lifetime. Test a malformed input through a safe public wrapper and use a separate `no_std` library target to show the platform dependency boundary. [Rust 2024 external blocks](https://doc.rust-lang.org/stable/edition-guide/rust-2024/unsafe-extern.html) · [Rust 2024 unsafe attributes](https://doc.rust-lang.org/stable/edition-guide/rust-2024/unsafe-attributes.html) · [Rust no_std](https://doc.rust-lang.org/std/attribute.no_std.html) |
| Professional → Crates, dependencies and verification | **Minimum supported Rust version and resolver policy.** Workspace toolchain choice, declared `rust-version`, resolver edition and features across dependency contexts. | Use an offline workspace with a locked resolution and local test dependencies. Compare compiler and resolver configurations, verify deliberate feature and toolchain failures, and run named formatting and Clippy checks on the same workspace. [Cargo dependency resolution](https://doc.rust-lang.org/cargo/reference/resolver.html) |

Proposed order. Start with lifetime annotation and the existing Cargo workspace evidence, then take the distinct macro and FFI gaps in separate batches. Record edition, target and actual ABI fixture outcomes before promoting FFI topics.
