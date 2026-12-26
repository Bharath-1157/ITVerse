# Deployment status

- **Public app** [ITVerse on Railway](https://itverse-production.up.railway.app/)
- **Source** [Bharath-1157/ITVerse](https://github.com/Bharath-1157/ITVerse)
- **Stage 5 production checkpoint** ITVerse v0.9.3. Railway reported SUCCESS. [Deployed revision 39c6c7c](https://github.com/Bharath-1157/ITVerse/commit/39c6c7c79a860dafeb0382380e7d0a7533d04cf4) · [Railway deployment 913d7284](https://railway.com/project/ce089616-4d94-423c-ad54-e343c8434a35/service/220d5bd5-f579-499d-ae20-66f419c48138?id=913d7284-e81b-49fc-984f-40455e1a8b37)
- **Public lessons** TESTED. Production served 279 lessons and 279 walkthroughs, 13 syllabi and coverage pages, signup, and the DNS lab link.
- **CI** TESTED. Linux verified 400 lesson fixtures, Chromium checks, C, C++ and Go build exercises, and the recorded and live packet exercises. [Exact revision CI run 51996996215](https://github.com/Bharath-1157/ITVerse/actions/runs/51996996215) · [Course stage results](PROGRAMMING_EXPANSION_STATUS.md) · [Lab evidence](LAB_VALIDATION_REPORT.md)

## v0.7.0 baseline checks

- **App and volume** TESTED. Railway reported SUCCESS. The Dockerfile build started without legacy `railway.toml`. The original 500 MB learner volume remained ready at `/app/data`.
- **Public smoke** TESTED. All 174 lesson pages rendered an assessment entry. Production checks covered the 13 course checklists, 21 visual walkthroughs, 16 packet decoders, eight capture checksums, CLI search, and 36 project downloads. A visitor registered, completed a lesson and quiz, saved a note and a bookmark, and resumed progress after signing back in. A second temporary learner's note and completion survived the deployment. Both test accounts were deleted.
- **CI** TESTED. All 116 executable lesson fixtures passed, including native PostgreSQL 16. Chromium checked the project and lesson examples, mobile diagram layout, keyboard and no-script walkthroughs, edit/copy/download/restore, and quiz progress. TShark verified ten packet decoders against their original frames, including the full OSPFv3 Hello. [Exact revision CI run 51987273444](https://github.com/Bharath-1157/ITVerse/actions/runs/51987273444) · [Separate lab evidence](LAB_VALIDATION_REPORT.md)

Railway terminates HTTPS and sends requests to one Node.js container. SQLite data and session state live on the mounted volume. The deployment uses the service's health check configuration and the repository Dockerfile. [Deployment setup](deployment.md)

| Remaining production gate | Status |
| --- | --- |
| Scheduled off-instance backup and production restore drill | VALIDATION PENDING. The local online snapshot, integrity check, and restore passed. |
| GitHub-to-Railway deployment automation | IN PROGRESS. CI verified the source. The application was deployed from the exact revision via Railway CLI. |
| Public Mentor inference | BLOCKED. A reachable private Ollama provider, configured model and real-inference evaluation are needed. |
| Load test, error monitoring and long-term host plan | VALIDATION PENDING. |

The [baseline audit](PROJECT_AUDIT.md) and [remaining work](NEXT_TASKS.md) record outstanding course and production gates.
