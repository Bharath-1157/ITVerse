# Deployment and operations

The default app binds to loopback. For a hosted instance, run Node.js 24 behind an HTTPS reverse proxy. Configure `ITVERSE_ORIGIN` as the exact public origin, and preserve the original Host header. With an HTTPS origin, the app issues Secure cookies and sends HSTS. Keep the Node listener behind the proxy.

Run one application instance with a durable local volume for the database. `ITVERSE_DB_PATH` controls where migrations and learning data are applied. Keep the database and SQLite companion files on the same disk. For a simple offline backup, stop the app cleanly and copy the database plus any remaining WAL file together. Validate backups by restoring into a separate directory and checking that the copy starts and contains the expected records. Keep backup access restricted and expire backups according to your learner data policy.

Use `node scripts/backup-sqlite.mjs /path/to/live.sqlite /private-backups/itverse-YYYY-MM-DD.sqlite` to write an online SQLite snapshot including committed state from WAL. The destination directory must already exist and the filename must be unused. The script verifies the snapshot and publishes it with owner-only permissions. Keep a copy on separate storage with the same access controls and run the documented restore against an isolated service before relying on it. The tool does not schedule a production backup on its own.

The current app applies account and source address limits to auth requests. Behind a generic reverse proxy the app sees the proxy address, so configure appropriate request limits at the edge before a broad launch. Account recovery, service monitoring, and a scheduled production restore drill remain operational work.

The repository can be public independently of the web deployment. The app health endpoint is `GET /healthz`.

## Deploy a single instance on Railway

Use a Railway workspace that permits public networking and persistent volumes. Review the [Free plan limits](https://docs.railway.com/pricing/free-plan) before opening registration. The free plan can sleep when idle or suspend when its resource allowance is used.

1. Create an empty Railway project and add a service named `itverse`.
2. Attach a [persistent volume](https://docs.railway.com/volumes/reference) at `/app/data`. Set the service variables `PORT=3000` and `RAILWAY_RUN_UID=0`. The entry point creates a private directory on the mounted volume and drops to the unprivileged Docker user before opening the database or serving requests.
3. Generate a [public service domain](https://docs.railway.com/networking/domains/working-with-domains) targeting port 3000. Railway supplies the HTTPS hostname and volume mount path. The app uses these settings for Secure cookies and durable records.
4. In the service settings, select the Dockerfile builder and set the health check path to `/healthz` with a 90-second timeout. From a clean checkout of the verified commit, link the Railway project and service, then run `railway up --service itverse`.
5. Confirm that the public `/healthz` returns 200. Register a test account, save progress, log out and back in, and delete the test account after verification.

Railway deployments require a volume to start. Keep one replica and schedule backups appropriate to your plan. Manage account recovery expectations in the registration form until email verification and password recovery ship.

## Review the existing production configuration

The production [Railway authoring file](../.railway/railway.ts) names the existing Amsterdam service and volume. It keeps Railway service variables managed outside the file. Use it with the linked ITVerse production environment. Install the [Railway configuration SDK](https://docs.railway.com/infrastructure-as-code) in a separate working copy and run `railway config plan` before any infrastructure change. Verify that the plan keeps the existing `/app/data` attachment and all persistent resources. The build and health settings are on the Railway service and are independent of the retired `railway.toml` mechanism.
