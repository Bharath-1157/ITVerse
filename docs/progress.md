# ITVerse progress

## 0.4.0 protocol field guides and programming projects

- Added 38 protocol guides with 172 explanatory sections, 61 wire-format tables, 155 configuration or verification steps, and a lab for each guide.
- Added a searchable reading index of 76 RFC Editor records, with publication status and links to updates and replacements.
- Added a downloadable project for each of the 12 programming paths. Projects include original examples, expected output, exercises and open reading from primary docs and GeeksforGeeks.
- Added an Ethernet size calculator and a runnable Linux bridge lab that checks VLAN forwarding before and after a port membership change.
- Verified the guide schema, selected packet and header examples with offline decodes, and documented CLI behavior against primary sources. Some device-specific labs require switch hardware or a Linux virtual lab.

## 0.3.0 curriculum and study experience

- Introduced 132 mapped syllabus modules. Every published lesson belongs to one module, and modules with no lessons show their planned scope without adding to progress.
- Expanded C to 13 lessons, ending in a tested file-processing project. Expanded Networking Engineer to 19 lessons, including nine new Layer 2 lessons, a physical link lesson, and cross-layer troubleshooting.
- Reworked the home page, searchable catalog, syllabus navigation and lesson table of contents. Added a switch forwarding exercise with an accessible static trace.
- Verified the new C examples with strict C17 compiler flags, tested the capstone against normal and malformed files, and checked desktop and mobile layouts and the four switch simulation steps.

## 0.2.0 expanded catalog and hosting setup

- Added starter paths for C, C++, Java, JavaScript, TypeScript, HTML, CSS, SQL, Bash, Go, and Rust. Learners can browse all 13 paths, choose one as a goal, and track lesson progress and quizzes.
- Added a Railway Docker deployment configuration with a required persistent volume and a public health check.
- Added a privacy page, bounded concurrent password verification, and persisted the form protection key across server restarts.

## 0.1.0 local MVP

The initial development phase covers the first learner journey on one application instance.

| Area | Status |
| --- | --- |
| Repository and setup | Local Git repository and public GitHub remote created. The repo includes a license, contribution guides, CI workflow, schema migration and container configuration. |
| Foundation | Responsive landing page, keyboard accessible navigation, light and dark themes, registration, sign-in, session management and account deletion. |
| Learning | Python Developer and Networking Engineer paths with 16 lessons, 16 exercises and 48 questions. Lessons live in schema-validated JSON. |
| Personal identity | Dashboard, selected career goal, per-account completion, notes, bookmarks, assessment history and activity streaks. |
| Assessments and roadmaps | Server scoring at three difficulty levels, answer review, recommendations for the next lesson or recent weak topics, and readiness summaries for assessed skills. |
| Practical labs | Two FRRouting configs, an isolated Containerlab topology, an OSPF exercise and an offline sample capture. |

## Verification

- Ran Node integration tests against a temporary SQLite file and loopback server. Verified registration, login, logout, account isolation, CSRF checks, quiz scoring, note escaping, persistence and account deletion.
- Loaded all curriculum files with the same validation used at startup. Compiled the Python snippets and checked representative behavior.
- Checked the landing page in Chrome at desktop and narrow mobile widths, and toggled both themes.
- Parsed the lab YAML and decoded the bundled sample with `tcpdump`. Running the live topology and Docker build requires the relevant tooling on another host.

## Decisions

- Started with Node's HTTP server and SQLite migrations so a fresh clone runs with Node alone. For deployment requirements and later database options, see [architecture](architecture.md).
- Readiness summarizes observed practice. A new skill appears only after a learner takes an assessment tagged for it.
- The OSPF lab uses a separate lab host. Hosted sandboxes require a separate infrastructure phase.

## Next development milestones

1. Add verified email and password recovery, broaden accessibility checks, and validate the backup and deployment workflow before public learner enrollment.
2. Expand the curriculum into Linux, operating systems, DSA, and networking automation. Add assessment banks with more than one question at each level.
3. Add interactive networking tools, more runnable lab templates, and evaluate isolated execution for learner code.
4. Add a lesson-grounded AI Mentor with reviewed sources, opt-in retention settings, and tutor quality evaluation.
