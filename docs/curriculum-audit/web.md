# Web curriculum topic audit

This audit covers every module, topic record, and published lesson structure in JavaScript, TypeScript, HTML, and CSS in the v0.14 curriculum. It cross-checks the syllabus, topic mappings, lesson sections, fixture registrations, visual assets, and question prompts. The accompanying editorial checks inspected the examples and exercises named below against primary sources. The native and browser counts describe registered evidence, and the status counts describe the published checklist at this baseline. Learner mastery and editorial approval for every mapped topic require additional evidence.

| Course | Modules | Lessons | Topics | Missing mapping | Linked, review pending | Checklist complete | Registered runs | Lessons with two or more example sources |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| JavaScript | 8 | 23 | 82 | 22 | 46 | 14 | 33 native, 6 browser cases | 14 |
| TypeScript | 8 | 19 | 77 | 0 | 72 | 5 | 31 native | 12 |
| HTML | 8 | 18 | 77 | 18 | 54 | 5 | 22 browser cases | 3 |
| CSS | 8 | 17 | 91 | 15 | 71 | 5 | 31 browser cases | 4 |
| **Total** | **32** | **77** | **327** | **55** | **243** | **29** | **64 native, 59 browser cases** | **33** |

The browser registry covers 47 distinct lesson source sections with 205 assertions. The two-example column counts distinct source sections, so additional viewports and preference settings of the same source count once. Many viewport and preference cases intentionally share a fixture. The JavaScript worker registers an exact duplicate case under renamed assertions. Treat this single worker example as one source with one unique browser case. The published C benchmark compares objectives, trace steps, examples, and worked practice tiers. This audit uses those as review leads. A short accurate trace can teach effectively and a long trace can still miss the mechanism. [Concept inventories](../../curriculum/concepts/web-data.json) · [Syllabus](../../curriculum/syllabi/programming.json) · [Browser fixtures](../../curriculum/verification/browser-lessons.json) · [Lesson benchmark](../LESSON_BENCHMARK_MATRIX.md)

## JavaScript

JavaScript’s topic tree separates ECMAScript behavior from host behavior. Validate language rules in the runtime and browser APIs in the host that provides them. Browser event-loop ordering and Node callback or stream behavior need different examples.

| Domain and module | Tracked | Topics without a mapping | Next observable exercise |
| --- | ---: | --- | --- |
| Language · Foundations | 12 | None | Compare primitive inputs, object identity, and closure state using a second test case. Add Unicode text units after values. |
| Language · Objects and collections | 12 | None | Extend keyed collections with a missing, present-undefined, and deleted/reinserted key before introducing iterator cleanup. |
| Runtime · Async | 10 | Callbacks and asynchronous results, Promise chaining, Timeouts and cleanup | Trace callback error-first completion, returned and missing-return promises, and explicit timeout plus resource cleanup under both completion orders. |
| Host APIs · Browser | 11 | Performance profiling | Measure attributable style, layout, and render work in an interaction trace. Compare a burst of updates before and after batching. |
| Delivery · Modules and tooling | 10 | npm scripts, Dependency lockfiles, Bundling, Source maps | Run build and test through clean npm installs, reject lockfile drift, inspect emitted chunks, and symbolicate one intentional application exception. |
| Host APIs · Server JavaScript | 10 | Worker boundaries, Storage transactions, Configuration, Structured logs | Start, reject work, and close a bounded worker. Use an atomic local storage write across success and rollback. Validate config before start and record one correlated request without exposing sensitive data. |
| Verification · Tests and diagnostics | 9 | Unit testing, Browser integration tests, Fixture isolation, Source maps, Event-loop stalls, Memory leak investigation | Separate runner isolation, browser assertions, production source-map diagnosis, event-loop delay, and retained-object evidence into independently reproducible checks. |
| Delivery · Portfolio | 8 | Loading states, Error states, Cancellation, Closure and prototype interview explanations | Keep the newest search state during cancel, error, and overlapping success cases. Explain which lexical reference and prototype supply the behavior. |

Strong example. [Keyed collections and iterator contracts](https://itverse-production.up.railway.app/lessons/js-map-set-and-iterator-contracts) uses two runnable examples and lets the learner vary key presence, insertion order, iteration completion, and destructuring defaults. [Worker transfer ownership](https://itverse-production.up.railway.app/lessons/js-workers-and-transfer-ownership) also provides observable browser and Node evidence of buffer detachment.

Gaps in mapped lessons. [Module contracts](https://itverse-production.up.railway.app/lessons/js-module-contracts) demonstrates live binding and module identity with a data URL. Its build, lockfile, and source-map advice lacks a clean install, transformed artifact, or failure fixture. The same topic label for source maps should have distinct outcomes in tooling and verification. [Observable boundaries](https://itverse-production.up.railway.app/lessons/js-test-observable-boundaries) checks reversed requests. Real browser behavior and test fixture isolation still need independent checks. [UTF-8 stream tests](https://itverse-production.up.railway.app/lessons/js-node-utf8-stream-tests) gives a useful entry point for the existing unit-test and fixture-isolation gaps. Verify the built-in runner invocation, teardown, and failing path independently before using that link as evidence. [Node test runner](https://nodejs.org/docs/latest-v24.x/api/test.html) · [npm clean install behavior](https://docs.npmjs.com/cli/v11/commands/npm-ci) · [Node performance measurement APIs](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html)

High-value topics absent as distinct records.

| Domain and module | Topic and subtopics | Practical implementation and verification |
| --- | --- | --- |
| Language · Foundations | Unicode text units, code-point iteration, grapheme segments | Build a text-length inspector. Compare UTF-16 length, string iteration, and `Intl.Segmenter` with ASCII, a non-BMP symbol, and a combining mark. Verify rendered text remains intact after truncation. [ECMAScript string type](https://tc39.es/ecma262/2025/#sec-ecmascript-language-types-string-type) · [ECMA-402 Segmenter](https://tc39.es/ecma402/#segmenter-objects) |
| Runtime · Async | Async iteration and early cleanup, async generator `finally`, asynchronous iterator return | Read a bounded async sequence. Compare complete consumption, an early break, and failure. Assert close occurs exactly once and record when the producer has released its resource. [ECMAScript async iterator interface](https://tc39.es/ecma262/2025/#sec-async-iterator-interface) |
| Host APIs · Browser | Structured clone and transferable ownership, copy vs transfer, rejected input | Reuse the worker example as a prerequisite. Compare copying state to transferring an ArrayBuffer, test sender detachment for transfer, and check a rejected non-cloneable value. [HTML structured data](https://html.spec.whatwg.org/multipage/structured-data.html) · [Node worker threads](https://nodejs.org/docs/latest-v24.x/api/worker_threads.html) |

## TypeScript

A fully linked inventory still leaves 72 topic reviews and gaps in the inventory itself. Focus on evidence at the boundary where types disappear, on inference inputs, and on the relationship between compiler modes and emitted artifacts.

| Domain and module | Tracked | Topics without a mapping | Next observable exercise |
| --- | ---: | --- | --- |
| Type system · Setup and models | 12 | None | Compile the same valid and misspelled object through contextual typing, excess-property checks, and the runtime JSON boundary. |
| Type system · Narrowing and state | 8 | None | Add a cancelled state and fail the missing branch. Compare a strict guard and a predicate that accepts too much or too little. |
| Type system · Generics and inference | 11 | None | Capture positive inferred types and a rejected call with separately controlled inference sources. |
| Type system · Type composition | 10 | None | Compare distributive and whole-union checks. Show a bad inferred result with a compile-time check rather than a printed value. |
| Runtime · Classes and modules | 11 | None | Compile three small consumer combinations and run emitted artifacts, including a declaration/value mismatch. |
| Runtime · Runtime boundaries | 8 | None | Test both versioned inputs, an unsupported version, and a rejected asynchronous source with explicit recovery. |
| Delivery · Build and verification | 10 | None | Pin a compiler, check cold and incremental builds, exercise a clean consumer, and assert a source-mapped stack frame. |
| Delivery · Portfolio | 7 | None | Print and verify a typed client’s validated event, rejected payload, and typed error branch using an independent consumer. |

Strong example. [Predicate and request-state review](https://itverse-production.up.railway.app/lessons/ts-review-predicates-and-request-states) handles both valid boolean values and invalid input. Its exercise adds a state that the compiler flags until the renderer handles it. [Derived event contracts](https://itverse-production.up.railway.app/lessons/ts-derived-event-contracts) has separate source fixtures for event keys and conditional payload extraction.

Gaps in mapped lessons. [JS migration and tsconfig](https://itverse-production.up.railway.app/lessons/ts-js-migration-and-tsconfig) discusses real configuration and includes supporting JavaScript and JSON snippets. The registered runnable example is a configured region decoder. Compiling the actual multi-file project, asserting optional-property and unchecked-index diagnostics, and checking the emitted map should be explicit fixture steps before crediting those outcomes. Active compile flags and the version belong in the proof. [Exact optional properties](https://www.typescriptlang.org/tsconfig/#exactOptionalPropertyTypes) · [Unchecked indexed access](https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess)

High-value topics absent as distinct records.

| Domain and module | Topic and subtopics | Practical implementation and verification |
| --- | --- | --- |
| Type system · Generics and inference | `const` type parameters and `NoInfer`, literal preservation, control of inference sources | Build a typed command selector where choices supply the source type and the default must come from those choices. Compile one preserved tuple and one widened input. Reject an out-of-list default. [TypeScript 5.0 const inference](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#const-type-parameters) · [NoInfer utility](https://www.typescriptlang.org/docs/handbook/utility-types.html#noinfertype) |
| Runtime · Classes and modules | Standard decorators and legacy compiler mode, context and instance initialization | Make a method wrapper that preserves receiver, arguments, and result. Test the emitted JavaScript and one type mismatch. Document the legacy mode separately and show where compilation diverges. [TypeScript decorator semantics and differences](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#decorators) |
| Delivery · Build and verification | Isolated declaration emit, exported type annotations, declaration-only consumption | Emit declarations from a public module, check a consumer in isolation, and provoke a compiler diagnostic by removing a required annotation. Test emitted JavaScript separately if the build also promises behavior. [Isolated declarations](https://www.typescriptlang.org/tsconfig/#isolatedDeclarations) |

## HTML

HTML exercises need browser outcomes and real semantic evidence. Screen reader outcomes require evidence from the assistive technology. Test keyboard behavior and the accessible tree as applicable. Reserve pronunciation and actual announcements for named manual assistive technology checks.

| Domain and module | Tracked | Topics without a mapping | Next observable exercise |
| --- | ---: | --- | --- |
| Semantics · Document foundations | 10 | Lists | Pick ordered, unordered, or description semantics for distinct data and inspect the accessible structure and nesting. |
| Content · Media and embeds | 10 | Decorative image alternatives, Audio and video, Iframe titles, Embed permissions | Check name behavior for redundant decoration, media track and transcript availability, named frames, and a local permitted versus blocked capability. |
| Interaction · Tables and widgets | 10 | Grouped tables, Lists versus tables, Dialog semantics, Accessible names, Live announcements, ARIA limits | Build a two-level table and native dialog. Demonstrate when list or native heading semantics are sufficient. Check name, focus, and announcement behavior independently. |
| Interaction · Forms | 11 | Autocomplete, Server-side validation | Verify autocomplete tokens plus visible labels and post the same suite through native submit and a local handler that rejects an invalid body. |
| Delivery · Integration | 10 | None | Capture the actual classic, deferred, module, and progressive-enhancement paths using local assets and no-script navigation. |
| Semantics · Language and accessibility | 10 | Skip links, Accessible names, Localized form labels, Screen reader checks | Assert skip-link focus and distinguish a visible name, description, spoken language switch, and unknown-direction inline name. |
| Verification · Validation and compatibility | 9 | None | Compare source, parsed DOM, and rendering across engines, including invalid table or paragraph nesting. |
| Delivery · Portfolio | 7 | Screen reader test evidence | Record the browser and assistive technology versions, steps, expected utterances, and observed results for the handoff flow. |

Strong example. [Form entries and encoding](https://itverse-production.up.railway.app/lessons/html-form-entries-and-encoding) checks valid and invalid native constraints, named entries, distinct submitters, a disabled group, and URL-encoded output. Its text preview supports encoding and successful-control instruction. A local receiving handler is a separate proof for the server-side validation topic.

Gaps in mapped lessons. [Tables and disclosure](https://itverse-production.up.railway.app/lessons/html-tables-disclosure) checks caption, scoped row/column headers, and keyboard disclosure, leaving grouped headers and their association untested. [Language and bidirectional navigation](https://itverse-production.up.railway.app/lessons/html-language-bidi-navigation) has an authored skip link and asks for a screen reader trial, while its recorded case asserts document language, embedded direction, `bdi`, and the timestamp. Add a real focus assertion, computed name checks, and a separate screen reader record. Distinguish the widget label and description case from the localized visible-name and pronunciation case where “Accessible names” appears in both modules. [HTML table associations](https://html.spec.whatwg.org/multipage/tables.html#attr-tdth-headers) · [HTML autofill](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill) · [Accessible Name and Description Computation](https://www.w3.org/TR/accname-1.2/)

High-value topics absent as distinct records.

| Domain and module | Topic and subtopics | Practical implementation and verification |
| --- | --- | --- |
| Interaction · Tables and widgets | Popover, modal dialog and inertness, top-layer participation | Teach the existing dialog gap first. Follow with a nonmodal popover and a modal confirmation. Assert dismissal, active element before and after closing, and whether controls outside the overlay stay reachable. Record unsupported engines separately. [HTML dialog](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element) · [HTML popover](https://html.spec.whatwg.org/multipage/popover.html) |
| Delivery · Integration | Form-associated custom elements, `ElementInternals`, participation and reset | Extend the existing custom-element lesson with an original form control that sets its submitted value. Verify label association, validity, reset behavior, and named value serialization using native form submission semantics. [WHATWG form-associated custom elements](https://html.spec.whatwg.org/multipage/custom-elements.html#custom-elements-face-example) |

## CSS

CSS lessons need observations of computed values and used geometry in addition to authored declarations. Use a viewport or input change to expose failure and measure the effect of the fix. Prefer independent examples when a lesson maps to several mechanisms.

| Domain and module | Tracked | Topics without a mapping | Next observable exercise |
| --- | ---: | --- | --- |
| Rendering model · Cascade and values | 13 | None | Contrast cascade order, inherited tokens, computed-value invalidation, and used geometry with individually varied inputs. |
| Rendering model · Flow and layout | 16 | None | Measure an implicit vs explicit track and a flex automatic minimum with a long unbroken text variant. |
| Adaptation · Responsive and focus | 12 | Breakpoint ranges, Writing modes, Hover, Target sizes | Sweep breakpoint values and input modes. Compare axis changes in vertical and RTL layouts, and verify keyboard focus, hit area, and spacing separately. |
| Adaptation · Type and surface | 12 | Variable fonts, Fallback metrics | Use a licensed local test font with a known axis and controlled fallback. Compare width, line wraps, and measured shift with and without metric adjustments. |
| Adaptation · Interaction and motion | 8 | None | Record feedback with motion enabled and reduced. Use computed endpoints and confirm that reduced motion preserves functional state feedback. |
| Delivery · Architecture | 11 | CSS nesting, Build processing tradeoffs | Predict nested selector specificity and compare native CSS and built output under a supported and constrained browser configuration. |
| Verification · Debugging | 10 | Flex overlay, Zoom checks, Browser comparison, Paint profiling | Save one DevTools flex trace, verify actual page zoom/reflow, compare engines, and show which measured stage changes after a paint adjustment. |
| Delivery · Portfolio | 9 | Spacing scale, Color scale, Layout stability | Add independently tested token steps, contrast pairs, and stability checks to the existing responsive interface. |

Strong example. [Flow roots and overflow](https://itverse-production.up.railway.app/lessons/css-flow-roots-and-overflow) checks actual block and inline positions, float containment, and scroll offsets. Changing `clip` to `hidden` gives learners a separate prediction to test. [Cascade and container queries](https://itverse-production.up.railway.app/lessons/css-cascade-container-trace) separates a named-layer winner from a measured narrow container.

Gaps in mapped lessons. [Fluid tokens and relative type](https://itverse-production.up.railway.app/lessons/css-fluid-tokens-and-relative-type) carries 11 topic links. Its registered cases measure a single fixture across three sizes and themes. Add independent cases for computed-value invalidation, relative units in media queries, and axes in vertical writing. [Readable type and surfaces](https://itverse-production.up.railway.app/lessons/css-readable-type-surfaces) describes variable axes and fallback metrics but its teaching fixture starts with a system stack. Supply an actual face, deterministic blocking, and corresponding measurements before claiming font-loading depth. Distinguish custom properties as computed-value rules from design token architecture, motion preference in single components from an interaction-flow audit, and forced-colors styling from a system-level verification workflow. [CSS Writing Modes Level 4](https://www.w3.org/TR/css-writing-modes-4/) · [CSS Nesting Level 1](https://www.w3.org/TR/css-nesting-1/) · [CSS Fonts metric overrides](https://drafts.csswg.org/css-fonts-5/#font-metrics-override-desc) · [WCAG 2.2 target size](https://www.w3.org/TR/WCAG22/#target-size-minimum)

High-value topics absent as distinct records.

| Domain and module | Topic and subtopics | Practical implementation and verification |
| --- | --- | --- |
| Delivery · Architecture | Native `@scope`, boundaries, and proximity at equal specificity | Build overlapping component scopes. Verify computed styles inside the shared subtree, at an exclusion boundary, and under an unscoped fallback. State which versions ran the standards-based case. [CSS Cascade Level 6 scoping draft](https://www.w3.org/TR/css-cascade-6/#scoped-styles) |
| Rendering model · Flow and layout | Containment and offscreen rendering, `content-visibility`, and placeholder size | Create a long article index with and without containment. Inspect initial geometry, after-scroll rendering, and accessible navigation. Compare traces under the same environment and report measured changes. [CSS Containment Level 2 content visibility](https://www.w3.org/TR/css-contain-2/#content-visibility) |

## Verification order

1. Keep the current topic records as the audit baseline. Add the missing named concepts to their course modules first and record prerequisites. Reconcile repeated labels by writing distinct learning outcomes and checking which lesson sections support each one.
2. Close existing priority gaps in small sets. Start with JavaScript lifecycle and reproducible builds, TypeScript compiler proof and inference, HTML native widgets and semantics, and CSS layout and writing-mode diagnostics. Give each topic a standards or version-specific contract, one prediction diagram, a runnable valid and failure case, and a transfer exercise with an observable result.
3. Run native examples with `node scripts/check-lessons.mjs --track=<track-id> --require-all` and browser examples with `node scripts/check-projects.mjs --require-all` under the repository’s documented runtime setup. Pin the compiler or record browser version and settings. Exercise Chromium plus Firefox or WebKit where compatibility is part of the lesson. Verify viewport and actual zoom separately. Add manual keyboard or assistive technology checks for claims involving real focus, pronunciation, or announcements.
4. Use each topic’s binding to an exact section, example, diagram, exercise proof, question, and primary reference. Keep editorial dimensions such as clarity, internal mechanism, and applied transfer separate from raw fixture counts. Only promote a topic when its scope and verified outcomes match. [Topic review records](../../curriculum/topic-reviews/) · [Topic coverage implementation](../../src/curriculum-coverage.mjs)
