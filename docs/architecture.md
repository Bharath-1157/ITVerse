# Architecture

ITVerse uses a single Node.js process that renders HTML and accepts ordinary browser forms. Validated curriculum JSON lives separately from application code. A migration-managed SQLite database stores accounts and learning data. The initial stack keeps a fresh clone runnable with Node.js alone. The original blueprint proposes Next.js and PostgreSQL for a larger deployment. Revisit that decision when concurrent writes or multi-replica deployment justify it.

```mermaid
flowchart LR
    Browser --> HTTP[Node.js routes and HTML]
    HTTP --> Content[Validated curriculum JSON]
    HTTP --> Store[User scoped SQLite store]
    Lab[Containerlab and FRRouting] --- Host[Separate learner lab host]
```

Virtual labs run on their own host. The web process scores multiple-choice submissions and renders code examples as text. Later public code execution and hosted labs require separate workers and their own authorization, quotas, and isolation.

## Data model

| Entity | Owner and purpose |
| --- | --- |
| Users | Unique email, password verification fields, and selected career goal |
| Sessions | Account foreign key, digest of the browser token, and expiry |
| Lesson completions | One completion per account and stable lesson ID |
| Bookmarks and notes | Account and lesson ID pairs, with note content isolated per account |
| Lesson resume | The most recently opened lesson for an authenticated learner |
| Attempts | Account, lesson revision, score, difficulty, timestamp, and skill |
| Authentication limits | Key digests and expiration times |

The initial schema is in [001-initial.sql](../database/migrations/001-initial.sql). Public content has a separate lifecycle. Account deletion cascades to personal learning records and sessions. Database mutations derive the account ID from a verified session.

## Web routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/`, `/learn`, `/tracks/:id`, `/lessons/:id` | Public catalog and lessons |
| GET | `/curriculum-map`, `/glossary`, `/protocols/:id` | Scope filters, term lookup, and technical guides |
| GET | `/start`, `/concept-map`, `/language-reference` | Guided goals, prerequisite graph, and language scope |
| GET | `/c-workshop`, `/studio/network`, `/visual-inventory`, `/interview` | Source and packet simulations, visual inventory, and interview practice |
| GET | `/language-workshops`, `/practice-lab` | Runtime exercises and case-based practice with browser-local evidence |
| GET/HEAD | `/labs/network-studio/itverse-protocol-worksheet.py` | Offline WebSocket, PPP, and RIPv2 worksheet |
| GET/HEAD | `/robots.txt`, `/sitemap.xml` | Indexable learning routes and crawler rules for the configured origin |
| GET/POST | `/register`, `/login` | Account forms |
| GET | `/dashboard`, `/profile` | Private learner views |
| GET/POST | `/lessons/:id/quiz` | Difficulty selection and server scoring |
| GET | `/tools/osi`, `/tools/packet/:id`, `/captures` | Interactive wire tools and a downloadable capture library |
| GET | `/configurations`, `/practice` | Filterable network command and programming project catalogs |
| GET/POST | `/mentor` | Optional course-grounded explanations for signed-in learners |
| POST | `/dashboard/goal` | Change career goal |
| POST | `/lessons/:id/complete`, `/lessons/:id/bookmark`, `/lessons/:id/note` | Save learning records |
| POST | `/logout`, `/profile/delete` | End session or delete account |
| GET | `/healthz` | Process health |

Write requests use URL encoded forms and a CSRF token. Passwords use Node's scrypt KDF. The server stores only digests of session tokens and rotates the token on sign-in. Readiness uses the latest attempt for each topic and difficulty from recent history and weights evidence by difficulty and age. The dashboard reports practice evidence.

[Node.js SQLite API](https://nodejs.org/api/sqlite.html) · [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · [OWASP CSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
