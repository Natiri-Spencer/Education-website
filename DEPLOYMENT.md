# Deploy CBE STEM ACADEMY on Hetzner

Prepared 4 December 2026 for the current Django and Docker Compose deployment. This guide prepares the project for a Hetzner Cloud server; it does not create a server, register a domain, or publish the site.

## Recommended domain

**`cbestemacademy.co.ke`** is the recommended address. A Kenyan domain checker reported it available from the registries on 4 December 2026. Availability can change before purchase, so confirm it with a KeNIC-accredited registrar and register it in the academy owner's name before putting it in production configuration. KeNIC's registration steps are at <https://kenic.or.ke/ke-domain-registration-process/>; the checker used was <https://tasflex.co.ke/tools/domain-checker/>.

After registration, add an `A` record for the root (`@`) pointing to the Hetzner server's public IPv4 address. Add an `AAAA` record only if you have configured the server's IPv6 address and firewall. Wait for DNS to resolve before starting Caddy so it can obtain the HTTPS certificate.

## Deployment shape and launch status

- **Caddy** terminates HTTPS, redirects HTTP, serves uploaded media with byte-range support, and proxies requests to Django. Only ports 80 and 443 are public.
- **Django/Gunicorn** runs as an unprivileged container user. The image includes the CPU handwriting recognizer, static assets, and the five curated Grade 7 lesson video/audio/caption sets.
- **PostgreSQL 16** stores accounts, classes, resources, and enrollments. **Redis** is disposable and stores caches and request limits; neither service is exposed publicly.
- Named Docker volumes retain PostgreSQL, uploaded media, private work, runtime status, and Caddy certificates across container replacements. Volumes are not off-server backups.

The current Compose setup is a single-server deployment. Start with **2 vCPUs and 4 GB RAM**, and select a server disk with room for the image, database, bundled lesson media, uploads, and growth (80 GB or more is a sensible starting point). Monitor disk and memory usage after launch. The web container runs the CPU handwriting model, so a tiny web-only instance is not a suitable target.

The site has not been deployed to Hetzner, and the domain, server, SMTP sender, and Cloudflare R2 backup bucket have not been purchased or configured. Public registration is disabled by default. Complete the owner/provider configuration and launch reviews in [LAUNCH_READINESS.md](LAUNCH_READINESS.md) before onboarding learners. In particular, verify email delivery and complete the required Kenyan privacy, guardian-verification, and teacher content reviews.

## 1. Create and secure the Hetzner server

1. In Hetzner Cloud, create a project and a current supported Ubuntu LTS server with at least 2 vCPUs, 4 GB RAM, and the disk capacity described above. Add your SSH public key when creating it. Keep the public IPv4 address for DNS setup.
2. Create a Hetzner Cloud Firewall and attach it to the server. Allow inbound TCP 22 only from your own trusted IP where practical, TCP 80 and 443 from the internet, and UDP 443 for HTTP/3. Do not open PostgreSQL (5432), Redis (6379), or Django (8000) to the internet.
3. Connect with your SSH key, apply Ubuntu security updates, and install Docker Engine with the official Docker instructions: <https://docs.docker.com/engine/install/ubuntu/>. Confirm Docker Compose v2 is available with `docker compose version`.
4. Create `/opt/cbe-stem-academy` and deploy the reviewed Git commit there. Use a private repository deploy key or another authenticated Git method. Do not copy the local Python virtual environment, `.env`, SQLite database, logs, or unreviewed working files to the server.

For the current project, the repository root is the directory containing `manage.py`, `Dockerfile`, and `compose.yaml` (the `cbc_env` project directory in the Nat project workspace). Push the exact reviewed commit to the repository before cloning it on the server.

## 2. Configure production settings

From `/opt/cbe-stem-academy`, create the private production environment file:

```sh
cp .env.production.example .env.production
chmod 600 .env.production
```

Edit `.env.production` on the server. Set `SITE_DOMAIN=cbestemacademy.co.ke` only after registering the domain, set `ACME_EMAIL` to an inbox you control, and set `DJANGO_ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS` to the same domain (`https://` prefix only for the CSRF origin). Generate independent secrets:

```sh
python3 -c "import secrets; print(secrets.token_hex(32))"
```

Run that command twice. Use one value for `DJANGO_SECRET_KEY` and the other for `POSTGRES_PASSWORD`. Keep `.env.production` private; Git and the Docker build exclude it. Do not put secrets in build arguments or share resolved output from `docker compose config`.

Keep these initial settings:

```text
DJANGO_DEBUG=False
DJANGO_LOAD_DOTENV=False
DJANGO_TRUST_PROXY=True
PUBLIC_REGISTRATION_ENABLED=False
WHITEBOARD_FORMULA_PREWARM=False
```

For account email, configure the Resend SMTP values privately, verify the sender domain's SPF/DKIM/DMARC records, and test approval and password-recovery messages in real inboxes. Fill `DEFAULT_FROM_EMAIL`, `SUPPORT_EMAIL`, and `PUBLIC_CONTACT_EMAIL` with addresses the owner controls. Do not enable public registration until the launch gate in [LAUNCH_READINESS.md](LAUNCH_READINESS.md) passes.

Validate the Compose interpolation and build the image:

```sh
docker compose --env-file .env.production config --quiet
docker compose --env-file .env.production build
```

## 3. Transfer current site content

Cloning the repository does not transfer the local database, uploaded resources, or private student work. Pause local edits/uploads while preparing a fresh transfer bundle, and use the project's Python environment:

```sh
python manage.py export_deployment deployment-backups/classroom-transfer-YYYY-MM-DD.zip
```

Transfer the ZIP to the server using a private channel. It contains account data and uploads; keep it out of GitHub, the Docker image, and public media. On the server, verify and extract it to a new private directory:

```sh
mkdir -p deployment-backups
chmod 700 deployment-backups
python3 deploy/unpack_backup.py deployment-backups/classroom-transfer-YYYY-MM-DD.zip deployment-backups/import
sudo chown -R 10001:10001 deployment-backups/import
```

The exporter writes a versioned manifest; the unpacker verifies file hashes and refuses unsafe paths or an existing destination. Sessions are excluded, so users will sign in again. Browser-only unsent whiteboards, attachments, and lab notebooks are not in the server transfer and must be exported from the learner's browser separately.

For a **new, unused production database only**, start PostgreSQL and Redis, apply migrations, then import the bundle. `flush` permanently clears all records in the target database: never use this sequence on a live site or a database that has already accepted data.

```sh
docker compose --env-file .env.production up -d db cache
docker compose --env-file .env.production run --rm web python manage.py migrate --noinput
docker compose --env-file .env.production run --rm web python manage.py flush --noinput
docker compose --env-file .env.production run --rm -v "$PWD/deployment-backups/import:/import:ro" web python manage.py loaddata /import/data.json
docker compose --env-file .env.production run --rm -v "$PWD/deployment-backups/import/media:/import-media:ro" web python -c "import shutil; shutil.copytree('/import-media', '/app/media', dirs_exist_ok=True)"
docker compose --env-file .env.production run --rm -v "$PWD/deployment-backups/import:/import:ro" web python -c "from pathlib import Path; import shutil; p=Path('/import/private-work'); shutil.copytree(p, '/app/private-work', dirs_exist_ok=True) if p.exists() else None"
```

The copy operations run with the application UID so the files remain writable by the application. Keep the extracted transfer bundle private after import. If launching with a blank database, skip the import commands and create the administrator after starting the stack.

## 4. Start the site and verify it

Once the domain's DNS points to the server and ports 80/443 are reachable, start the production stack:

```sh
docker compose --env-file .env.production up -d --wait
docker compose --env-file .env.production ps
docker compose --env-file .env.production logs --tail=100 web proxy
curl --fail https://cbestemacademy.co.ke/health/
```

`/health/` reports ready only when PostgreSQL and Redis respond. Startup runs Django's deployment check and database migrations before Gunicorn accepts requests. For a new empty database, create an administrator with:

```sh
docker compose --env-file .env.production run --rm web python manage.py createsuperuser
```

Run the read-only public smoke check:

```sh
python deploy/smoke.py https://cbestemacademy.co.ke
```

It checks HTTPS, readiness, key public pages, and seeking within a packaged lesson video. In addition, manually verify staff sign-in, uploads, uploaded-video seeking, PDF/image resources, account approval, password recovery, private work, class submissions, teacher feedback, and the backup/operations health pages. Do not use real learner data until the launch gate and supervised trial are complete.

Static assets are collected into the image and served by WhiteNoise. Caddy serves uploaded media separately. Uploaded resources are public URLs, as in the current site; active HTML/SVG/script files are sandboxed and downloaded rather than executed. Do not store private learner documents in public media. Private work is persisted in its own volume and is not mounted into Caddy.

## 5. Configure encrypted off-server backups

The repository includes daily encrypted backups and a monthly isolated restoration drill. The backup job pauses writes briefly, dumps PostgreSQL, copies public media and private work, records the code revision and file hashes, encrypts the snapshot with restic, and uploads it to a private Cloudflare R2 bucket. The restoration drill uses a separate Compose project, publishes no ports, and does not replace the production database.

Create a private R2 bucket and bucket-scoped credentials. Do not enable a public bucket endpoint. Install `restic` on the Ubuntu host, then create `/etc/cbe-backups.env` owned by root with mode `600` and fill these values privately:

```text
RESTIC_REPOSITORY=s3:https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com/YOUR_PRIVATE_BUCKET
RESTIC_PASSWORD_FILE=/etc/cbe-restic-password
AWS_ACCESS_KEY_ID=YOUR_BUCKET_SCOPED_KEY
AWS_SECRET_ACCESS_KEY=YOUR_BUCKET_SCOPED_SECRET
AWS_DEFAULT_REGION=auto
```

Create `/etc/cbe-restic-password` with a strong, separate restic password and mode `600`. Keep a recovery copy outside the server and outside the bucket it decrypts. Initialize the restic repository once with these settings; do not run `restic init` against an existing repository.

For example, after adding the real R2 values to `/etc/cbe-backups.env`, create the password file and initialize the repository once:

```sh
sudo bash -c 'umask 077; openssl rand -base64 48 > /etc/cbe-restic-password'
sudo bash -c 'set -a; . /etc/cbe-backups.env; set +a; restic init'
```

Save a recovery copy of the generated password before proceeding. The second command creates an encrypted repository in the configured bucket; if that repository already exists, do not rerun it.

Install and enable the systemd timers:

```sh
sudo cp deploy/cbe-backup.service deploy/cbe-backup.timer deploy/cbe-restore.service deploy/cbe-restore.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now cbe-backup.timer cbe-restore.timer
sudo systemctl start cbe-backup.service
sudo systemctl start cbe-restore.service
```

Backups run daily at 02:00 and restoration drills run on the first day of each month at 03:00, Africa/Nairobi time. Check `systemctl status cbe-backup.timer cbe-restore.timer`, the latest backup status endpoint, and the restoration drill result after setup. Keep `.env.production`, R2 credentials, the restic password, and recovery copies private. R2 usage/allowances can change; monitor storage and operation charges.

## 6. Updates, recovery, and limits

Before each update, confirm the new commit and image build, take or verify a current encrypted backup, then deploy the reviewed code:

```sh
git pull --ff-only
docker compose --env-file .env.production build
docker compose --env-file .env.production up -d --wait
docker compose --env-file .env.production ps
curl --fail https://cbestemacademy.co.ke/health/
```

Keep a record of the deployed code revision with the backup. Reverting an image does not reverse database migrations; restore a compatible tested backup if rollback requires the previous database schema. Never use `docker compose down -v` on production.

The Linux image includes the bundled CPU handwriting recognizer. Windows Ink, the Windows-only formula worker, and an Ollama service running on the development computer are not available to the deployed site. Ask AI has been removed. Optional formula inference requires a separately prepared Linux runtime/model.

## Verification record

The launch-readiness record reports 132 Python and 180 JavaScript checks passing, a Linux deployment workflow passing for commit `8bbec8c`, and a 20-session synthetic load run in that workflow. The current project revision is newer than that recorded verification, so require the CI deployment workflow to pass against the exact commit chosen for Hetzner. The workflow checks the production image, PostgreSQL boundaries, HTTPS pages, packaged/uploaded video range requests, and synthetic sessions. A GitHub runner's performance result is not a guarantee of performance on the Hetzner server or Kenyan school networks.

The launch-readiness record also lists the privacy, guardian verification, teacher content review, SMTP delivery, restoration, supervised-trial, and monitoring actions that remain owner-controlled. Do not mark these complete without evidence.

## References

- [Django deployment checklist](https://docs.djangoproject.com/en/6.0/howto/deployment/checklist/)
- [Docker Engine installation for Ubuntu](https://docs.docker.com/engine/install/ubuntu/)
- [Docker Compose in production](https://docs.docker.com/compose/how-tos/production/)
- [Caddy reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)
- [Caddy file server](https://caddyserver.com/docs/caddyfile/directives/file_server)
- [KeNIC domain registration process](https://kenic.or.ke/ke-domain-registration-process/)
