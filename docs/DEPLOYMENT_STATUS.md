# Deployment status

- **Public app** [ITVerse on Railway](https://itverse-production.up.railway.app/)
- **Source** [Bharath-1157/ITVerse](https://github.com/Bharath-1157/ITVerse)
- **Production build** ITVerse v0.6.0. [Deployed revision 76b2058](https://github.com/Bharath-1157/ITVerse/commit/76b2058f9e3317d3231a08b1440f942eb231c977) · [Railway deployment 59aee5e5](https://railway.com/project/ce089616-4d94-423c-ad54-e343c8434a35/service/220d5bd5-f579-499d-ae20-66f419c48138?id=59aee5e5-60d7-4c1e-8dc4-a8d6da09a731)
- **App and volume** TESTED. Railway reported SUCCESS. The Dockerfile build started without legacy `railway.toml`. The original 500 MB learner volume remained ready at `/app/data`.
- **Public smoke** TESTED. The catalog listed all 132 modules across 13 paths, and all 154 lesson pages rendered their assessment entry. The checks covered 15 packet decoders, seven capture checksums, the CLI search, and all 36 project source downloads. A temporary learner registered, completed a lesson and quiz, saved a note and bookmark, and resumed progress after signing back in. A second temporary learner's note and completion survived the deployment. Both test accounts were deleted.
- **CI** TESTED. All 86 executable lesson fixtures passed with zero skipped, including native PostgreSQL 16. The 36 projects passed their runtime and browser checks. Chromium also verified the seven new HTML/CSS lessons. CI verified account isolation, local SQLite restore, and byte-for-byte decoder provenance with TShark. [Application and capture run 51985253956](https://github.com/Bharath-1157/ITVerse/actions/runs/51985253956) · [Separate lab evidence](LAB_VALIDATION_REPORT.md)

Railway terminates HTTPS and sends requests to one Node.js container. SQLite data and session state live on the mounted volume. The deployment uses the service's health check configuration and the repository Dockerfile. [Deployment setup](deployment.md)

| Remaining production gate | Status |
| --- | --- |
| Scheduled off-instance backup and production restore drill | VALIDATION PENDING. The local online snapshot, integrity check, and restore passed. |
| GitHub-to-Railway deployment automation | IN PROGRESS. CI verified the source. The application was deployed from the exact revision via Railway CLI. |
| Public Mentor inference | BLOCKED. A reachable private Ollama provider, configured model and real-inference evaluation are needed. |
| Load test, error monitoring and long-term host plan | VALIDATION PENDING. |

The [baseline audit](PROJECT_AUDIT.md) and [remaining work](NEXT_TASKS.md) record outstanding course and production gates.
