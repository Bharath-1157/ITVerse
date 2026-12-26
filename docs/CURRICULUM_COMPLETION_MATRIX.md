# Programming completion matrix

Each row is a course. Status is for the requirements in that column. Counts are evidence of activity, not evidence that a module or a course is finished. Examples and guided projects can be tested individually before a course meets its completion gate.

| Course | Published lessons | Modules with lessons / total | Publication gate |
| --- | ---: | ---: | --- |
| C | 13 | 10 / 11 | IN PROGRESS |
| C++ | 3 | 3 / 10 | IN PROGRESS |
| Python | 8 | 5 / 8 | IN PROGRESS |
| Java | 3 | 3 / 9 | IN PROGRESS |
| JavaScript | 3 | 3 / 8 | IN PROGRESS |
| TypeScript | 3 | 3 / 8 | IN PROGRESS |
| HTML | 3 | 3 / 8 | IN PROGRESS |
| CSS | 3 | 3 / 8 | IN PROGRESS |
| SQL | 2 | 2 / 9 | IN PROGRESS |
| Bash | 2 | 2 / 8 | IN PROGRESS |
| Go | 2 | 2 / 9 | IN PROGRESS |
| Rust | 2 | 2 / 9 | IN PROGRESS |

## Gates that currently apply to each of the 12 courses

| Requirement | Status | How to interpret it |
| --- | --- | --- |
| Syllabus | IN PROGRESS | Each path has ordered modules, topic scope and primary references. The scope has not been demonstrated end to end. |
| Beginner lessons | IN PROGRESS | All paths have introductory content. Installation, environments and concept depth vary by language. |
| Intermediate lessons | IN PROGRESS | C and Python have meaningful intermediate material. Most other courses touch only a few topics. |
| Advanced lessons | IN PROGRESS | Isolated subjects and field projects exist. No course has a validated professional sequence. |
| Practical examples | VALIDATION PENDING | Authored examples exist in lessons. Baseline CI ran the standalone CLI projects, not every lesson snippet. |
| Visual diagrams | NOT STARTED | The baseline programming courses do not have a systematic visual layer. |
| Exercises | IN PROGRESS | Each published lesson has practice. Progression and measurement are uneven. |
| Projects | IN PROGRESS | One guided downloadable project per course. Required target is five at each of three levels, plus five interview-oriented challenges. |
| Assessments | IN PROGRESS | Three levels exist with fixed single-choice questions, at baseline one per level in each lesson. |
| Interview questions | IN PROGRESS | Every published lesson has an interview MCQ. Substantial coding and debugging challenge banks remain open. |
| References | IN PROGRESS | Titles and HTTPS URLs exist. Per-entry publisher, access date, authority rationale and live reference checks are incomplete. |
| Content validation | IN PROGRESS | Schema, IDs, lesson placement, question shape, and representative code run in CI. Full topic coverage and execution need evidence. |

The [programming syllabus data](../curriculum/syllabi/programming.json) lists what each path still needs. Closed lessons and test evidence are recorded in the release notes and audit documents.
