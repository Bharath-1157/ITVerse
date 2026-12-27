# ITVerse curriculum and learning audit

The baseline is the published v0.14 revision, `bff38ca`. The structural audit accounts for all 277 programming lessons and all 105 syllabus modules. The three course reports enumerate each module’s unmapped topics, give additional concepts absent from the old inventory, inspect representative lessons by hand, and define practical acceptance checks. Editorial approval applies to the topics with recorded evidence.

- [C, C++, Bash, and Rust](systems.md)
- [Python, Java, Go, and SQL](runtimes-and-sql.md)
- [JavaScript, TypeScript, HTML, and CSS](web.md)

## Programming baseline by course

| Course | Modules | Lessons | Tracked topics | Unmapped | Linked awaiting review | Fully reviewed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| C | 11 | 43 | 107 | 0 | 105 | 2 |
| C++ | 10 | 23 | 101 | 22 | 73 | 6 |
| Python | 8 | 32 | 103 | 19 | 74 | 10 |
| Java | 9 | 23 | 94 | 22 | 51 | 21 |
| JavaScript | 8 | 23 | 82 | 22 | 46 | 14 |
| TypeScript | 8 | 19 | 77 | 0 | 72 | 5 |
| HTML | 8 | 18 | 77 | 18 | 54 | 5 |
| CSS | 8 | 17 | 91 | 15 | 71 | 5 |
| SQL | 9 | 23 | 111 | 9 | 88 | 14 |
| Bash | 8 | 17 | 83 | 10 | 68 | 5 |
| Go | 9 | 20 | 91 | 22 | 67 | 2 |
| Rust | 9 | 19 | 92 | 18 | 68 | 6 |
| **Total** | **105** | **277** | **1,109** | **177** | **837** | **95** |

C and TypeScript demonstrate why scope and editorial review both matter. All their original topics had a lesson link. The source comparison still found C23 checked arithmetic and TypeScript inference controls missing from their inventories. The existing C pointer walkthrough is linked to ten topics, and the existing TypeScript inference lesson is linked to eight. These links warrant separate checks of the individual claims and exercises.

## Application audit

| Area | Evidence and remaining gaps |
| --- | --- |
| Networking | 40 lessons in 27 modules cover 133 linked topics. The baseline has 14 reviewed topics and 32 unmapped ones. Seven archived captures support 20 observation checks. Gaps include comparable STP convergence runs, IS-IS adjacencies and LSPs, and live EVPN IRB and mobility. Protocol models and documented commands require separate lab evidence. [Networking matrix](../NETWORKING_COVERAGE_MATRIX.md) · [Lab evidence](../LAB_VALIDATION_REPORT.md) |
| Computer science | Nine modules track 43 topics. Two have complete evidence, 29 have links, and 12 need mappings. Examples of unlinked areas include invariants, scheduling, virtual address translation, and replication. The inventory is an ITVerse index of selected foundations. [Computer science curriculum](../../curriculum/audit/computer-science.json) · [ACM, IEEE-CS and AAAI CS2023](https://csed.acm.org/knowledge-areas/) |
| Learning navigation and interface | The existing app supplies syllabi, prerequisite links, topic search, Read/Visual/Practice modes, mobile navigation, and next lesson navigation. Chromium regressions cover keyboard use, reduced motion, themes and narrow layouts. Record full learning paths with assistive technologies and test the design with more than one browser before making a conformance claim. [Learning-mode checks](../../scripts/check-learning-modes-ui.mjs) · [Shared UI checks](../../scripts/check-design-system-ui.mjs) · [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| Examples and diagrams | The code workspace supports copy, download and reset. Trusted JavaScript examples can run in a browser worker. HTML/CSS have a static preview and registered Chromium cases. Compiled and other local examples use documented toolchains. Visual mode supports step controls and a no-script trace. Input-driven memory, execution and packet simulations are separate work. [Authoring and runtime details](../content.md) |
| Arcade and assessments | Editable browser and downloadable native projects have dedicated checks. Lesson quizzes offer three difficulties, store attempts by revision, and show explanations. Coding tasks, lab diagnosis and explanation rubrics need separately captured results before they can count toward mastery. [Arcade coverage](../ARCADE_COVERAGE.md) · [Assessment and progress code](../../src/app.mjs) |
| Accounts and recommendations | Integration tests exercise registration, account isolation, notes, bookmarks and persistent progress. The dashboard chooses a low-scoring lesson or the next unfinished lesson in the selected career path. Readiness aggregates quiz attempts by skill. It does not establish topic mastery or verified practical ability. [Learner integration tests](../../tests/learning.test.mjs) · [Progress design](../progress.md) |

## Evidence requirements

The public checklist tests three criteria for each topic.

1. Coverage links the topic to a published lesson and a specific authoritative source.
2. Teaching quality ties an explanation and a visual trace to the topic. The reviewer records when a visual would add no teaching value.
3. Practical learning binds a runnable example, an independently attempted practice task, and a question testing the same decision or mechanism.

The checklist keeps the exact evidence approved with each review. Changed lesson content, test fixtures, practice material, questions, source records or diagrams reopen review. The [authoring rubric](../content.md#topic-review-standard) describes the human checks needed before recording the fingerprint. The baseline reviews retain their original scope and outcome.

## First implementation after the audit

The checklist now explicitly tracks 12 additional scope gaps, one per programming course, with named subtopics and an acceptance task. The Python JSON pilot deepened an existing lesson and verified one previously unmapped topic. Two examples, a six-step diagram, independent practice, and an explained assessment distinguish decoding errors from shape, type, range and valid zero. [Python JSON evidence record](../../curriculum/topic-reviews/python-json-validation.json)

The benchmark now counts independent browser source sections. Runs of one source at several viewport sizes remain valuable browser checks. Removing a duplicate worker run reduced the browser lesson registry from 59 to 58 runs and from 205 to 201 assertions. The corrected benchmark counts 172 lessons with two or more runnable examples across all paths. [Lesson benchmark](../LESSON_BENCHMARK_MATRIX.md)

The programming inventory now contains **1,121 topics**, with **188 unmapped**, **837 linked and awaiting review**, and **96 fully reviewed**. Across the application, the checklist has **1,329 topics**, with **232 unmapped**, **985 linked and awaiting review**, and **112 fully reviewed**.

## Implementation order

1. Add confirmed missing leaves to the relevant course modules. Reuse a current lesson when it can demonstrate the whole scope. Add a later lesson only where the current course lacks an appropriate place.
2. Apply the teaching rubric to each topic. Start with thin demonstrations and many-to-one links, then cover internal workings, boundary behaviors, and applied practice. Report structural fixture counts separately from editorial depth.
3. Test the learner journey across device sizes, keyboard, and assistive technology before changing shared lesson navigation. Carry findings into the design system.
4. Build input-driven traces for specific misconceptions, starting from memory and execution examples and using recorded or explicitly modeled packet evidence for networking.
5. Add scored practical tasks with clear criteria for correct, partially correct, and incorrect submissions. Use these outcomes and learner attempts to validate mastery.
