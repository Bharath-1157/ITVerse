# Curriculum authoring

Track files live in `curriculum/`. The server validates them as it starts, and CI checks the same schema. The catalog order defines each path's recommended sequence.

Syllabi live in `curriculum/syllabi/`. Each track has one syllabus, with ordered modules, their scope, primary references, and any published lesson IDs. Every published lesson belongs to exactly one module. An empty lesson list displays as **Planned** and has no effect on progress. Add or move the lesson ID in the syllabus whenever you publish or reorganize a lesson.

Protocol field guides live in `curriculum/protocols/`. Each guide explains the mechanism, follows a concrete exchange, distinguishes field widths from full frames or packets, provides platform specific CLI examples, and gives learners a lab with expected results. Connect it to published lessons and cite the relevant RFC sections, IEEE documents, or product manuals. Label illustrative output and distinguish output verified with a packet capture or a live lab from output reviewed against documentation.

The selected RFC reading index lives in `curriculum/standards/`. Download the [RFC Editor index](https://www.rfc-editor.org/rfc-index.xml) and run `python3 scripts/refresh-rfc-index.py /path/to/rfc-index.xml` to refresh publication status, dates and related documents while keeping editorial notes. Link to external learning resources for further practice. ITVerse explanations, examples and reference implementations should be written independently.

Guided programming projects live in `curriculum/projects/`. Each has a course, a difficulty level, steps, an original downloadable solution, expected output, failure checks and further reading. Give a new CLI project fixture cases with exact output, exit status, optional supplied input and arguments. Browser projects use selectors, keyboard or click actions and text, count or computed-style assertions. For browser lesson examples, link assertions to the exact section in [the browser fixture catalog](../curriculum/verification/browser-lessons.json).

Run `npm run check:projects` to check installed runtimes, or use `npm run check:projects -- --require-all` to require every CLI, compiler and Chromium check. [CI](../.github/workflows/ci.yml) shows the pinned Chromium tooling and isolated PostgreSQL settings. `python3 scripts/check-wire-captures.py` checks each capture-backed decoder with TShark.

Each track has a stable identifier, title, summary and ordered lessons. Each lesson includes its ID, title, estimated minutes, skill label, structured body, exercise, sources, and questions. Follow an existing track file when adding a lesson. IDs must stay stable after publication because learners' progress and bookmarks refer to them. Increment the lesson revision when you edit assessment questions or answers.

Write specific objectives and prerequisites, teach the mental model, then show a worked example and measurable practice. Include beginner, advanced, and interview questions, with explanations for each answer. Quiz options are zero indexed in source. Single-choice questions use `answer`. Questions with `"type": "multi-select"` use an `answers` array and award credit only for the exact selection. Keep the answer keys on the server.

For deterministic executable examples, add an `example` object alongside the section's `code`. Provide `runtime`, `filename` and exact `expected` output. Include `standard`, `testCount` or input fields when the runtime and fixture require them. See [the fixture runner](../scripts/check-lessons.mjs) for supported runtimes and [CI](../.github/workflows/ci.yml) for the PostgreSQL test service.

Cite issuing standards bodies, official documentation and exact sections. Record the publisher, publication revision or date when known, the date you consulted it, and why it supports the lesson. Check current status and amendments with the standards body. [RFC Editor](https://www.rfc-editor.org/)

```sh
npm run validate:content
node --test
npm run check:lessons
node scripts/index-sources.mjs
```
