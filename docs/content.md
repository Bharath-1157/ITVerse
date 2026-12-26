# Curriculum authoring

Track files live in `curriculum/`. The server validates them as it starts, and CI checks the same schema. The catalog order defines each path's recommended sequence.

Syllabi live in `curriculum/syllabi/`. Each track has one syllabus, with ordered modules, their scope, primary references, and any published lesson IDs. Every published lesson belongs to exactly one module. An empty lesson list displays as **Planned** and has no effect on progress. Add or move the lesson ID in the syllabus whenever you publish or reorganize a lesson.

Protocol field guides live in `curriculum/protocols/`. Each guide explains the mechanism, follows a concrete exchange, distinguishes field widths from full frames or packets, provides platform specific CLI examples, and gives learners a lab with expected results. Connect it to published lessons and cite the relevant RFC sections, IEEE documents, or product manuals. Label illustrative output and distinguish output verified with a packet capture or a live lab from output reviewed against documentation.

The selected RFC reading index lives in `curriculum/standards/`. Download the [RFC Editor index](https://www.rfc-editor.org/rfc-index.xml) and run `python3 scripts/refresh-rfc-index.py /path/to/rfc-index.xml` to refresh publication status, dates and related documents while keeping editorial notes. Link to external learning resources for further practice. ITVerse explanations, examples and reference implementations should be written independently.

Guided programming projects live in `curriculum/projects/`. Each one includes steps learners can follow, an original downloadable solution, expected output, failure checks and further reading. Run `npm run check:projects` to execute the installed language runtimes or `npm run check:projects -- --require-all` to require all CLI and compiler checks.

Each track has a stable identifier, title, summary and ordered lessons. Each lesson includes its ID, title, estimated minutes, skill label, structured body, exercise, sources, and questions. Follow an existing track file when adding a lesson. IDs must stay stable after publication because learners' progress and bookmarks refer to them. Increment the lesson revision when you edit assessment questions or answers.

Write a concrete objective, then explain the concept and show an example before asking learners to practice. Include beginner, advanced, and interview questions, and explain each correct answer. Quiz options are zero indexed in source. Keep the answer keys on the server. Use official documentation or RFC paragraphs and sections as references where appropriate. Check a standard's current status and updates against [RFC Editor](https://www.rfc-editor.org/) or the issuing standards body before adding it.

```sh
npm run validate:content
node --test
```
