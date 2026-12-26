# Curriculum authoring

Track files live in `curriculum/`. The server validates them as it starts, and CI checks the same schema. The catalog order defines each path's recommended sequence.

Syllabi live in `curriculum/syllabi/`. Each track has one syllabus, with ordered modules, their scope, primary references, and any published lesson IDs. Every published lesson belongs to exactly one module. An empty lesson list displays as **Planned** and has no effect on progress. Add or move the lesson ID in the syllabus whenever you publish or reorganize a lesson.

The inventories in `curriculum/concepts/` list named topics for every syllabus module. Add a `lessonId` when a chapter directly teaches the concept, or leave it open for mapping. A cross-module lesson from the same course can provide that evidence. A source for the whole course guides the inventory. A concept-specific source or a dated lesson reference indicates research evidence for the listed topic. See the [research method](CURRICULUM_RESEARCH.md).

Original walkthroughs live in `curriculum/lesson-visuals/`. Use one ordered frame per meaningful change. Give every frame a caption, named diagram nodes, relationships, and meaningful text descriptions. The renderer provides a keyboard sequence and an ordinary HTML fallback with all frames. Keep the SVG node coordinates within 800 by 330, and document simplifications such as symbolic memory addresses or a trace that starts after convergence.

Protocol field guides live in `curriculum/protocols/`. Each guide explains the mechanism, follows a concrete exchange, distinguishes field widths from full frames or packets, provides platform specific CLI examples, and gives learners a lab with expected results. Connect it to published lessons and cite the relevant RFC sections, IEEE documents, or product manuals. Label illustrative output and distinguish output verified with a packet capture or a live lab from output reviewed against documentation.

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
