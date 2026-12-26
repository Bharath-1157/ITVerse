# Deployment status

- **Public app** [ITVerse on Railway](https://itverse-production.up.railway.app/)
- **Source** [Bharath-1157/ITVerse](https://github.com/Bharath-1157/ITVerse)
- **Production build** ITVerse v0.5.1. [Deployed revision f2b702d](https://github.com/Bharath-1157/ITVerse/commit/f2b702d4a4616b573235f1de0f617775ce9afb43) · [Railway deployment 22e4cd07](https://railway.com/project/ce089616-4d94-423c-ad54-e343c8434a35/service/220d5bd5-f579-499d-ae20-66f419c48138?id=22e4cd07-6f64-490b-90f3-84341c3f2610)
- **App and volume** TESTED. Railway reported SUCCESS. The Dockerfile build started without legacy `railway.toml`. The original 500 MB learner volume remained ready at `/app/data`.
- **Public smoke** TESTED. HTTPS health, all 13 paths, eight packet tools, and the checksums of all three downloadable captures passed. A visitor registered, chose a career goal, completed a C lesson and quiz, saved a note, signed out and back in, took the multi-select capture quiz, and verified bookmarks and lesson resume. A second temporary learner's note and completion survived the deployment. Both test accounts were deleted.
- **CI** TESTED for the application and curriculum, including 52 executable lesson fixtures, account isolation, schema and assessment checks, local SQLite restore, guided projects and two Linux labs. [Application CI run 51978239228](https://github.com/Bharath-1157/ITVerse/actions/runs/51978239228) · [Deployment revision CI run 51978454888](https://github.com/Bharath-1157/ITVerse/actions/runs/51978454888) · [Dedicated OSPF run 51977753613](https://github.com/Bharath-1157/ITVerse/actions/runs/51977753613)

Railway terminates HTTPS and sends requests to one Node.js container. SQLite data and session state live on the mounted volume. The deployment uses the service's health check configuration and the repository Dockerfile. [Deployment setup](deployment.md)

| Remaining production gate | Status |
| --- | --- |
| Scheduled off-instance backup and production restore drill | VALIDATION PENDING. The local online snapshot, integrity check, and restore passed. |
| GitHub-to-Railway deployment automation | IN PROGRESS. CI verified the source. The application was deployed from the exact revision via Railway CLI. |
| Public Mentor inference | BLOCKED. A reachable private Ollama provider, configured model and real-inference evaluation are needed. |
| Load test, error monitoring and long-term host plan | VALIDATION PENDING. |

The [baseline audit](PROJECT_AUDIT.md) and [remaining work](NEXT_TASKS.md) record outstanding course and production gates.
