# Curriculum authoring

Track files live in `curriculum/`. The server validates them as it starts, and CI checks the same schema. The catalog order defines each path's recommended sequence.

Syllabi live in `curriculum/syllabi/`. Each track has one syllabus, with ordered modules, their scope, primary references, and any published lesson IDs. Every published lesson belongs to exactly one module. An empty lesson list displays as **Planned** and has no effect on progress. Add or move the lesson ID in the syllabus whenever you publish or reorganize a lesson.

Each track has a stable identifier, title, summary and ordered lessons. Each lesson includes its ID, title, estimated minutes, skill label, structured body, exercise, sources, and questions. Follow an existing track file when adding a lesson. IDs must stay stable after publication because learners' progress and bookmarks refer to them. Increment the lesson revision when you edit assessment questions or answers.

Write a concrete objective, then explain the concept and show an example before asking learners to practice. Include beginner, advanced, and interview questions, and explain each correct answer. Quiz options are zero indexed in source. Keep the answer keys on the server. Use official documentation or RFC paragraphs and sections as references where appropriate. Check a standard's current status and updates against [RFC Editor](https://www.rfc-editor.org/) or the issuing standards body before adding it.

```sh
npm run validate:content
node --test
```
