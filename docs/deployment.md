# Deployment and operations

The default app binds to loopback. For a hosted instance, run Node.js 24 behind an HTTPS reverse proxy. Configure `ITVERSE_ORIGIN` as the exact public origin, and preserve the original Host header. With an HTTPS origin, the app issues Secure cookies and sends HSTS. Keep the Node listener behind the proxy.

Run one application instance with a durable local volume for the database. `ITVERSE_DB_PATH` controls where migrations and learning data are applied. Keep the database and SQLite companion files on the same disk. For a simple offline backup, stop the app cleanly and copy the database plus any remaining WAL file together. Validate backups by restoring into a separate directory and checking that the copy starts and contains the expected records. Keep backup access restricted and expire backups according to your learner data policy.

The current app applies account and source address limits to auth requests. Behind a reverse proxy the app sees the proxy address, so configure appropriate request limits at the edge before a multi-user launch. Add appropriate account recovery, service monitoring, and tested restore procedures before a public learner rollout.

The repository can be public independently of the web deployment. The app health endpoint is `GET /healthz`.
