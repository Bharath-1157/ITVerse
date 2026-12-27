# ITVerse Arcade audit and design

The baseline has 247 programming lessons in 12 languages, 33 networking lessons, 280 walkthroughs and an existing practice editor. Programming chapters carry study and practice estimates, executable evidence, references, three quiz levels and four worked challenges. The Arcade adds a route through those same chapters.

| Existing component | Arcade integration |
| --- | --- |
| Curriculum IDs and syllabi | Each mission points to an existing lesson. The catalog adds a learning objective, difficulty, game format and author-reviewed rounds. |
| Cookie sessions, CSRF and SQLite | Signed-in learners use the existing account. A migration adds Arcade records and account deletion cascades to these records. |
| Quizzes and readiness | Arcade scores measure game objectives. The course dashboard shows demonstrated game concepts alongside lesson completion. Interview readiness continues to use scored quizzes. |
| Code workspace and reference fixture checks | Reuse the browser worker and native commands for verified lesson examples. Arcade scoring compares structured answers. Submitted code stays data in the app. |
| Packet tools, guides and traces | Networking missions use published RFC-linked chapters, diagram steps and bounded model assumptions. |

## First release coverage plan

| Path | Beginner | Intermediate | Advanced | Professional |
| --- | --- | --- | --- | --- |
| C | Types and integer division | Arrays and address arithmetic | Failure-safe file handling | Framed transfer and ownership |
| C++ | Value and alias decisions | Container and iterator behavior | Forwarding and ownership | Safe worker handoff |
| Python | Branch ordering | Generator state | Method resolution | Transaction and API behavior |
| Java | Calls and primitive values | Generic collections | Initialization and dispatch | Versioned publication |
| JavaScript | Values and scope | DOM and events | Asynchronous control flow | Bounded stream or service behavior |
| TypeScript | Typed values and narrowing | Generics and inferred shape | Strict external contracts | Package or runtime boundaries |
| HTML | Document structure | Forms and keyboard interaction | Accessible media or components | Browser rendering and validation |
| CSS | Cascade and computed values | Grid and flex | Motion and browser preferences | Responsive layout diagnosis |
| SQL | Select and filter | Join and aggregate | Plans or transactions | Database consistency and failure handling |
| Bash | Arguments and expansion | Pipeline and status | Process cleanup | Repeatable automation |
| Go | Values and control flow | Collections and interfaces | Goroutine synchronization | Service deadlines and profiling |
| Rust | Borrowing and ownership | Collections and errors | Threads and channels | Future polling and shutdown |
| Networking | Layers, ARP and prefixes | Handshakes, VLANs and DNS | Routing and adjacency | Overlay forwarding and fault isolation |
| Computer science | Stack, queue and scheduling foundations | Data representations | Execution and memory | Bounded reasoning and tradeoffs |

The generated coverage index records exact missions and lessons. The curriculum inventory remains the source of truth for other lesson and concept coverage.

## Scoring and learning evidence

A mission presents a series of authored rounds. Round inputs include selecting a line, typing a prediction or patch, arranging a program, and matching state to its owner. Game feedback shows the causal trace. Native outputs reference verified snippets or author-provided fixtures run by the development test suite. Browser execution uses the existing isolated worker for supported verified JavaScript.

A successful first response without a hint earns independent credit for that round. A clean full run opens the next difficulty in that path. A clean first run or a clean fresh transfer case contributes course evidence. Combined progress counts each lesson once, using lesson completion or Arcade evidence. Retrying is useful practice. XP follows the best independent result for a mission, with a fixed ceiling. Account data tracks attempts, mistakes, hints, rounds, active runs, best scores and completion time. Weekly missions count distinct game completions. Daily challenges and play streaks use UTC calendar days. Competitive ranking is opt-in and displays a generated alias.

## Editable projects

Each course has a project and a professional boss, stored with lesson-linked mission metadata, an editable starter, a reference solution and acceptance cases. Open the workspace from a mission or the Arcade catalog. Workspaces remain available for practice while scored difficulty unlocks follow the skill tree.

JavaScript receives fixture input and runs in a time-limited worker in a sandboxed frame. The HTML and CSS checks inspect the rendered document at authored widths inside the frame. The other runtimes use a downloadable Node.js checker that prepares a scratch directory, invokes the learner’s installed compiler or interpreter, and compares exit status and outputs. Source stays in the tab or on the learner’s computer. The server scores the separate reasoning rounds and records qualifying first runs or transfer evidence.

To add a workspace, use a `challenges-<group>.json` catalog with matching `challenges/<group>/<mission-id>/starter` and `solution` directories. Supply a usable starter, meaningful acceptance cases, an explicit input and output contract, and a worked solution the learner can explain. A transfer pack should change the input and decision while exercising the same skill. See the [lesson benchmark matrix](LESSON_BENCHMARK_MATRIX.md).

## Lesson quality benchmark

Use C Types and Conversions as an example of an explanation, worked trace, runnable code, boundary case, practice and references. Group depth checks into foundation, technical proficiency and professional application. The catalog audit checks structure across all published programming lessons. Technical review samples arguments, failure cases and expected outputs. A linked lesson or a passed game provides evidence for a specific objective, while a full course proficiency claim requires broader projects and decisions under realistic conditions.

## Verification

`node scripts/audit-lessons.mjs` checks every programming lesson against the observable benchmark structure. Use `--json` to inspect the evidence for individual lesson IDs. Pacing and technical depth also need editorial review.

Run `node --test tests/arcade.test.mjs` for scoring, persistence and account behavior. Run `node scripts/check-arcade-fixtures.mjs` for the standalone code proofs. Linked references run through the existing lesson and project fixture commands. `node scripts/check-arcade-ui.mjs` uses Playwright Chromium to exercise the assembled program, keyboard moves, timer, CSS breakpoints and script-free forms. Regenerate the [mission-to-concept coverage matrix](ARCADE_COVERAGE.md) with `node scripts/index-arcade.mjs` after content changes.

Run `npm run check:arcade-projects` to execute the native solutions and grade the editable browser projects. The browser test also downloads the actual checker, initializes its starter, observes an incomplete check and passes all cases with the reference solution.

## Review follow-up

The ARP mission distinguishes the Ethernet broadcast from the target address carried inside ARP. Its revised graded case opens a new run. Canvas scenes show changing state after a round, with the same content available in text. Guests can resume a saved run in the same browser tab. Signed-in progress continues through the existing account. Draft answers stay in the current browser tab.

A timed run records the last answer or solution reveal. Reading the final explanation leaves that result unchanged. After the limit, learners can finish as untimed practice. Two misses open the authored hint automatically. An earned three-day badge remains in the account’s achievements after a break in activity. [Requirements review](ARCADE_REVIEW.md)
