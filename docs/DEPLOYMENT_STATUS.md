# Deployment status

- **Public app** [ITVerse on Railway](https://itverse-production.up.railway.app/)
- **Source** [Bharath-1157/ITVerse](https://github.com/Bharath-1157/ITVerse)
- **Audited build** [8a083cf](https://github.com/Bharath-1157/ITVerse/commit/8a083cf6156bcb79b5f123a22f0a79180bd4d927), Railway deployment 9eb510eb-4433-4740-907b-237741cab0de
- **App and volume status** TESTED. Railway reported SUCCESS. The existing 500 MB learner volume is ready and mounted at /app/data.
- **Public smoke** TESTED. HTTP health, full protocol index and source downloads returned. A temporary learner registered, chose a path, completed a C lesson and quiz, saved a note, signed out and back in, retrieved the note, and deleted the test account.
- **CI** TESTED on [run 51975188613](https://github.com/Bharath-1157/ITVerse/actions/runs/51975188613). Curriculum import, Node integration, language sample execution, TypeScript strict checks and the VLAN lab passed.

Railway terminates HTTPS and sends requests to one Node.js container. SQLite data and session state live on the mounted volume. [Deployment setup](deployment.md) describes the expected variables and startup checks. The authenticated app uses the configured origin and secure cookies.

| Remaining production gate | Status |
| --- | --- |
| Automated and tested off-instance backup and restore | VALIDATION PENDING |
| GitHub-managed deployment workflow and non-legacy Railway settings | IN PROGRESS |
| Public AI inference, model settings, and realistic model evaluation | NOT STARTED |
| Load test, error monitoring and long-term host plan | VALIDATION PENDING |

The audit verified the currently running service. It does not imply that the curriculum, hosting operations, or AI work meets the final release gates.
