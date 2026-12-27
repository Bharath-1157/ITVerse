# Curriculum authoring

Track files live in `curriculum/`. The server validates them as it starts, and CI checks the same schema. The catalog order defines each path's recommended sequence.

Syllabi live in `curriculum/syllabi/`. Each track has one syllabus, with ordered modules, their scope, primary references, and any published lesson IDs. Every published lesson belongs to exactly one module. An empty lesson list displays as **Planned** and has no effect on progress. Add or move the lesson ID in the syllabus whenever you publish or reorganize a lesson.

The inventories in `curriculum/concepts/` list named topics for every syllabus module. Add a `lessonId` when a chapter directly teaches the concept, or leave it open for mapping. A cross-module lesson from the same course can provide that evidence. A source for the whole course guides the inventory. A concept-specific source or a dated lesson reference indicates research evidence for the listed topic. See the [research method](CURRICULUM_RESEARCH.md).

## Topic review standard

Review one topic at a time. Inspect the named subtopics and the linked lesson before recording a result. A course page, syllabus row, example count, or passing fixture alone gives no editorial rating.

| Area | Evidence to record |
| --- | --- |
| Coverage | Identify a published lesson and the exact authoritative source supporting the topic. Check the entire stated scope against the lesson and identify any remaining subtopics. |
| Teaching quality | Name the section that explains how and why the behavior occurs. Check the mental model, boundary case, and appropriate diagram or trace. Explain any decision to omit the visual. |
| Practical learning | Run the exact registered example. Attempt the exercise with a separate input or failure case and record the observed outcome. Identify a question that tests the same decision, and verify its answer and explanation. |

Add the review to `curriculum/topic-reviews/` after checking the evidence. A complete record supplies notes for `explanation`, `example`, `diagram`, `exercise`, `assessment`, and `reference`. Name the specific section, native filename or browser section, visual ID, question ID, and source URL. The exercise binds to the lesson’s main practice and worked cases. Keep independent evidence with the review, including the runtime or browser, the input, and the expected and observed result when execution is relevant.

After the editorial and execution checks, run the command below and set the record’s `fingerprint` to the printed value.

```sh
node scripts/fingerprint-topic-review.mjs curriculum/topic-reviews/programming.json "List mutation and aliasing"
```

The fingerprint records the exact evidence reviewed. It includes the explanation, example, companion sources or browser assertions, visualization, practice, assessment and reference. Editing any of that evidence returns the topic to review. Recheck the affected topic before updating its fingerprint. The command confirms that the review points to current evidence. It cannot decide whether the teaching is accurate, accessible or thorough.

## Lesson and practice implementation

Original walkthroughs live in `curriculum/lesson-visuals/`. Use one ordered frame per meaningful change. Give every frame a caption, named diagram nodes, relationships, and meaningful text descriptions. The renderer provides a keyboard sequence and an ordinary HTML fallback with all frames. Keep the SVG node coordinates within 800 by 330, and document simplifications such as symbolic memory addresses or a trace that starts after convergence.

Each programming lesson needs a registered runnable example and at least one trace step linked to lesson source. Put explicit source links in `curriculum/visual-trace-sources/` using the visual ID, one-based step, exact section title, and one-based start and optional end line. Use `snippet` for an exact subset of a long line. The player also resolves a unique literal line marker. Use a descriptive marker or leave the source blank for a hypothetical branch outside the fixture.

Each networking lesson needs at least one connected flow. Use frame evidence kind `capture` to identify a measured packet observation and link to the published capture when available. Label assumed topologies and diagnostic checkpoints as `model`. Network Studio connects to lessons through its prerequisite IDs.

Protocol field guides live in `curriculum/protocols/`. Each guide explains the mechanism, follows a concrete exchange, distinguishes field widths from full frames or packets, provides platform specific CLI examples, and gives learners a lab with expected results. Connect it to published lessons and cite the relevant RFC sections, IEEE documents, or product manuals. Label illustrative output and distinguish output verified with a packet capture or a live lab from output reviewed against documentation.

For a new protocol guide, use the [SCTP example](../curriculum/protocols/sctp.json) to record its family, how it fits the layer model, standards status, lifecycle, review date, and related guides. Add explained knowledge checks and record exactly which parts of the exercise ran. Put a corresponding entry in [the protocol register](../curriculum/scope/protocols.json) and connect a relevant [RFC reading record](../curriculum/standards/rfc-index.json) where applicable. The register can link a guide that is still in progress. Planned records should name the next teaching task and an existing prerequisite.

Use [the glossary records](../curriculum/glossary/terms.json) for terms that recur across courses. Each term needs plain-language meaning, a brief example, an existing lesson link, and a reference. Run `node scripts/index-sources.mjs` after editing glossary, guide, or lesson references.

## Author a mission, simulation, or interview prompt

- A [guided concept](../curriculum/guided-learning/concepts.json) names a canonical lesson, short outcome, and earlier prerequisite IDs. Use the concept in an ordered path and link any prediction to a source and a specific concept. Wrong options need corrective feedback.
- A [network scenario](../curriculum/network-studio/events.json) declares schema version 1, devices, interfaces, connected pairs, and primary references. Each event names an actor, endpoints, an active layer, the message, field values, before and after device state, duration, and a source. Use the same event sequence for topology, playback, inspection, and transcript. Record what is synthetic, and add a modeled failure only when its behavior follows the cited protocol.
- A [C Workshop lab](../curriculum/c-workshop/README.md) ties each frame to an actual source range and an observed or justified state. Verify tool output and name the compiler, flags, and assumptions. Include an alternate case and a prediction that precedes the observed outcome.
- An [interview prompt](../curriculum/interviews/) needs a role, level, approximate duration, prerequisite lesson, primary source, short answer, reasoning, hints, rubric, and follow-up. A coding prompt needs a fixture. Keep answer text available in ordinary HTML and keep any review metadata private to the learner’s browser.
- Run `npm run validate:content` and `node --test`. The Chromium checks for guided learning, interviews, and the network studio cover interactive controls and the text fallback.

The selected RFC reading index lives in `curriculum/standards/`. Download the [RFC Editor index](https://www.rfc-editor.org/rfc-index.xml) and run `python3 scripts/refresh-rfc-index.py /path/to/rfc-index.xml` to refresh publication status, dates and related documents while keeping editorial notes. Link to external learning resources for further practice. ITVerse explanations, examples and reference implementations should be written independently.

Guided programming projects live in `curriculum/projects/`. Each has a course, a difficulty level, steps, an original downloadable solution, expected output, failure checks and further reading. Give a new CLI project fixture cases with exact output, exit status, optional supplied input and arguments. Browser projects use selectors, keyboard or click actions and text, count or computed-style assertions. For browser lesson examples, link assertions to the exact section in [the browser fixture catalog](../curriculum/verification/browser-lessons.json).

Run `npm run check:projects` to check installed runtimes, or use `npm run check:projects -- --require-all` to require every CLI, compiler and Chromium check. [CI](../.github/workflows/ci.yml) shows the pinned Chromium tooling and isolated PostgreSQL settings. `python3 scripts/check-wire-captures.py` checks each capture-backed decoder with TShark.

Each track has a stable identifier, title, summary and ordered lessons. Each lesson includes its ID, title, estimated minutes, skill label, structured body, exercise, sources, and questions. Follow an existing track file when adding a lesson. IDs must stay stable after publication because learners' progress and bookmarks refer to them. Increment the lesson revision when you edit assessment questions or answers.

For each lesson, set `timing.study` to the estimated reading and tracing time and `timing.practice` to the estimated hands-on time. Use whole minutes that add up to `minutes`. Estimate from the tasks on the page and exclude initial tool setup and quizzes. Include a walkthrough that traces a concrete case and a practice task with an observable result.

Use the syllabus for study order and place explicit prerequisites before their dependent chapters. Give substantial chapters a `challenges` list with `beginner`, `intermediate`, `advanced` and `interview` levels. Each challenge supplies a title, a prompt and a worked solution. Use the four activities to test prediction, diagnosis, implementation and design with concrete inputs or acceptance criteria. Keep lengthy project extensions separate from the core lesson estimate.

Write specific objectives and prerequisites, teach the mental model, then show a worked example and measurable practice. Include beginner, advanced, and interview questions, with explanations for each answer. Quiz options are zero indexed in source. Single-choice questions use `answer`. Questions with `"type": "multi-select"` use an `answers` array and award credit only for the exact selection. Keep the answer keys on the server.

For deterministic executable examples, add an `example` object alongside the section's `code`. Provide `runtime`, `filename` and exact `expected` output. Use `args` for command-line arguments and `stdin` for console input. Include `standard` or `testCount` when the runtime requires them. For a downloadable browser document or companion source file, put its basename in `section.filename`. The CLI and browser fixtures together cover every lesson. See [the fixture runner](../scripts/check-lessons.mjs) and [CI](../.github/workflows/ci.yml) for available runtimes.

Use `node scripts/check-lessons.mjs --track=c-developer --require-all` to check a track or `--lesson=c-types-conversions` to check one lesson. C examples that use POSIX threads set `threaded: true` to include the thread compiler flag. For a multi-file C or C++ example, name the other source files and headers in `example.companions`. These names resolve to code sections in the same chapter. Java fixtures default to release 17. Set `standard: "21"` when a fixture explicitly requires JDK 21. The website displays matching local commands and expected output.

The lesson editor makes a local copy of authored source and offers copy, download, and restore. Set `example.browser` for JavaScript examples that use worker-compatible APIs and produce deterministic console output. Learners can compare their output with the reference result. The browser worker has no network access and a two-second execution budget. Node-specific and DOM-dependent code runs in its documented local environment. HTML and CSS documents have a static preview. Download them for script execution, browser developer tools and responsive viewport checks.

Set `example.emit` only for TypeScript examples that need JavaScript emitted by the compiler. The fixture compiles in strict mode for ES2022 CommonJS and runs the emitted file. Other TypeScript fixtures use strict type checking, followed by Node's type stripping. Use `relatedLessonIds` for cross-course reading; prerequisites describe the current course's study order.

Cite issuing standards bodies, official documentation and exact sections. Record the publisher, publication revision or date when known, the date you consulted it, and why it supports the lesson. Check current status and amendments with the standards body. [RFC Editor](https://www.rfc-editor.org/)

```sh
npm run validate:content
node --test
npm run check:lessons
node scripts/index-sources.mjs
```
