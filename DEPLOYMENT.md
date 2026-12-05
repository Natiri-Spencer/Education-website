# Deploy NATRIUM ACADEMY on HostPinnacle

Prepared 5 December 2026 for the current Django and Docker Compose deployment. This guide prepares the project for a HostPinnacle self-managed Ubuntu LTS VPS; it does not order a VPS, register a domain, or publish the site. HostPinnacle support has confirmed Ubuntu LTS availability and no undisclosed charges.

Commands in this guide are run on the Ubuntu VPS after connecting from Windows PowerShell. Do not run Ubuntu commands such as chmod, ufw, or docker compose directly in PowerShell.

## Registered domain

**`natriumacademy.co.ke`** is the registered production domain.

The domain checkout showed HostPinnacle nameservers `rs51.rnoc.com` and `rs52.rnoc.com`; confirm those remain active. In the HostPinnacle DNS manager, create an `A` record with host `@` pointing to the VPS public IPv4 address. Do not add an `AAAA` record unless the VPS IPv6 is configured and allowed through the firewall. Wait for DNS to resolve before starting Caddy so it can obtain the HTTPS certificate.

## Deployment shape and launch status

- **Caddy** terminates HTTPS, redirects HTTP, serves uploaded media with byte-range support, and proxies requests to Django. Only ports 80 and 443 are public.
- **Django/Gunicorn** runs as an unprivileged container user. The image includes the CPU handwriting recognizer, static assets, and the five curated Grade 7 lesson video/audio/caption sets.
- **PostgreSQL 16** stores accounts, classes, resources, and enrollments. **Redis** is disposable and stores caches and request limits; neither service is exposed publicly.
- Named Docker volumes retain PostgreSQL, uploaded media, private work, runtime status, and Caddy certificates across container replacements. Volumes are not off-server backups.

The current Compose setup is a single-server deployment. The HostPinnacle self-managed VPS 1 listing shows 4 CPU cores, 6 GB RAM, and 100 GB NVMe storage, above the project starting recommendation of **2 vCPUs, 4 GB RAM, and 80 GB disk**. Confirm the allocated resources on the order. Monitor disk and memory usage after launch. The web container runs the CPU handwriting model, so a tiny web-only instance is not a suitable target.

The HostPinnacle VPS and `natriumacademy.co.ke` domain have been purchased. The server, DNS record, SMTP sender, and Cloudflare R2 backup bucket still need configuration; the site is not live yet. The previous Hetzner server, firewall, and NATRIUM ACADEMY project have been deleted; do not use the old server IP address. Public registration is disabled by default. Complete the owner/provider configuration and launch reviews in [LAUNCH_READINESS.md](LAUNCH_READINESS.md) before onboarding learners. In particular, verify email delivery and complete the required Kenyan privacy, guardian-verification, and teacher content reviews.

## 1. Create and secure the HostPinnacle VPS

1. In the HostPinnacle client area, open the VPS details and note the public IPv4 address and Ubuntu LTS version. The purchased SM-VPS 1 listing shows 4 CPU cores, 6 GB RAM, and 100 GB NVMe. Keep the root password private.
2. From Windows PowerShell, connect to the VPS:

   ```powershell
   ssh root@YOUR_VPS_IPV4
   ```

   Replace `YOUR_VPS_IPV4` with the server address from the HostPinnacle panel. Enter the root password when prompted; nothing appears while typing it. If HostPinnacle provided a different SSH username, use that and then run `sudo -i` to open a root shell.
3. If HostPinnacle provides a network firewall, allow inbound TCP 22 (restrict it to your own public IP if practical), TCP 80 and 443, and UDP 443. Do not allow PostgreSQL (5432), Redis (6379), or Django (8000) from the internet.
4. On Ubuntu, apply updates, install UFW, and open only the needed ports. Allow SSH before enabling UFW so you do not lock yourself out:

   ```sh
   apt update
   apt full-upgrade -y
   apt install -y ca-certificates curl git ufw
   ufw allow 22/tcp
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw allow 443/udp
   ufw enable
   ufw status verbose
   ```

5. Install Docker Engine and Compose from Docker's official Ubuntu APT repository:

   ```sh
   install -m 0755 -d /etc/apt/keyrings
   curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
   chmod a+r /etc/apt/keyrings/docker.asc
   tee /etc/apt/sources.list.d/docker.sources > /dev/null <<EOF
   Types: deb
   URIs: https://download.docker.com/linux/ubuntu
   Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
   Components: stable
   Architectures: $(dpkg --print-architecture)
   Signed-By: /etc/apt/keyrings/docker.asc
   EOF
   apt update
   apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
   systemctl enable --now docker
   docker run hello-world
   docker compose version
   ```

   These are Docker's official Ubuntu repository steps. See <https://docs.docker.com/engine/install/ubuntu/>.
6. Clone the reviewed `main` branch into `/opt/natrium-academy` (the current repository is public):

   ```sh
   sudo install -d -m 0755 /opt/natrium-academy
   sudo chown "$USER":"$USER" /opt/natrium-academy
   git clone --branch main https://github.com/Natiri-Spencer/Education-website.git /opt/natrium-academy
   cd /opt/natrium-academy
   ```

   Use a private repository deploy key or another authenticated Git method if the repository becomes private. Do not copy the local Python virtual environment, `.env`, SQLite database, logs, or unreviewed working files to the server.

For the current project, the repository root is the directory containing `manage.py`, `Dockerfile`, and `compose.yaml` (the `cbc_env` project directory in the Nat project workspace). Push the exact reviewed commit to the repository before cloning it on the server.

## 2. Configure production settings

From `/opt/natrium-academy`, create the private production environment file:

```sh
cp .env.production.example .env.production
chmod 600 .env.production
```

Edit `.env.production` on the server and set these domain values: `SITE_DOMAIN=natriumacademy.co.ke`, `DJANGO_ALLOWED_HOSTS=natriumacademy.co.ke`, and `CSRF_TRUSTED_ORIGINS=https://natriumacademy.co.ke`. Set `ACME_EMAIL` to an inbox you control. Generate independent secrets:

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

For account email, use the HostPinnacle mailbox's outgoing SMTP settings from **Email Accounts > Connect Devices**, as described in the [cPanel mail-client setup instructions](https://docs.cpanel.net/cpanel/email/set-up-mail-client/). Enter the exact outgoing server as `EMAIL_HOST`, the full mailbox address as `EMAIL_HOST_USER`, and the mailbox password as `EMAIL_HOST_PASSWORD` in the private environment file. For the panel's secure SMTP port 465, set `EMAIL_USE_SSL=True` and `EMAIL_USE_TLS=False`. If the panel specifically provides STARTTLS on port 587, use `EMAIL_USE_SSL=False` and `EMAIL_USE_TLS=True` instead. The example hostname and mailbox in `.env.production.example` must be confirmed in the hosting panel. Set `DEFAULT_FROM_EMAIL` to the sending mailbox and fill `SUPPORT_EMAIL` and `PUBLIC_CONTACT_EMAIL` with addresses the owner controls. Verify the sender domain's SPF/DKIM/DMARC records and test approval and password-recovery messages in real inboxes. SMTP is selected automatically when the password is configured, including during local development; an explicit `EMAIL_BACKEND` setting overrides that selection. Restart the application after changing environment values. Do not enable public registration until the launch gate in [LAUNCH_READINESS.md](LAUNCH_READINESS.md) passes.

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
curl --fail https://natriumacademy.co.ke/health/
```

`/health/` reports ready only when PostgreSQL and Redis respond. Startup runs Django's deployment check and database migrations before Gunicorn accepts requests. For a new empty database, create an administrator with:

```sh
docker compose --env-file .env.production run --rm web python manage.py createsuperuser
```

Run the read-only public smoke check:

```sh
python deploy/smoke.py https://natriumacademy.co.ke
```

It checks HTTPS, readiness, key public pages, and seeking within a packaged lesson video. In addition, manually verify staff sign-in, uploads, uploaded-video seeking, PDF/image resources, account approval, password recovery, private work, class submissions, teacher feedback, and the backup/operations health pages. Do not use real learner data until the launch gate and supervised trial are complete.

Static assets are collected into the image and served by WhiteNoise. Caddy serves uploaded media separately. Uploaded resources are public URLs, as in the current site; active HTML/SVG/script files are sandboxed and downloaded rather than executed. Do not store private learner documents in public media. Private work is persisted in its own volume and is not mounted into Caddy.

## 5. Configure encrypted off-server backups

The repository includes daily encrypted backups and a monthly isolated restoration drill. The backup job pauses writes briefly, dumps PostgreSQL, copies public media and private work, records the code revision and file hashes, encrypts the snapshot with restic, and uploads it to a private Cloudflare R2 bucket. The restoration drill uses a separate Compose project, publishes no ports, and does not replace the production database.

Create a private R2 bucket and bucket-scoped credentials. Do not enable a public bucket endpoint. Install `restic` on the Ubuntu host, then create `/etc/natrium-backups.env` owned by root with mode `600` and fill these values privately:

```text
RESTIC_REPOSITORY=s3:https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com/YOUR_PRIVATE_BUCKET
RESTIC_PASSWORD_FILE=/etc/natrium-restic-password
AWS_ACCESS_KEY_ID=YOUR_BUCKET_SCOPED_KEY
AWS_SECRET_ACCESS_KEY=YOUR_BUCKET_SCOPED_SECRET
AWS_DEFAULT_REGION=auto
```

Create `/etc/natrium-restic-password` with a strong, separate restic password and mode `600`. Keep a recovery copy outside the server and outside the bucket it decrypts. Initialize the restic repository once with these settings; do not run `restic init` against an existing repository.

For example, after adding the real R2 values to `/etc/natrium-backups.env`, create the password file and initialize the repository once:

```sh
sudo bash -c 'umask 077; openssl rand -base64 48 > /etc/natrium-restic-password'
sudo bash -c 'set -a; . /etc/natrium-backups.env; set +a; restic init'
```

Save a recovery copy of the generated password before proceeding. The second command creates an encrypted repository in the configured bucket; if that repository already exists, do not rerun it.

Install and enable the systemd timers:

```sh
sudo cp deploy/natrium-backup.service deploy/natrium-backup.timer deploy/natrium-restore.service deploy/natrium-restore.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now natrium-backup.timer natrium-restore.timer
sudo systemctl start natrium-backup.service
sudo systemctl start natrium-restore.service
```

Backups run daily at 02:00 and restoration drills run on the first day of each month at 03:00, Africa/Nairobi time. Check `systemctl status natrium-backup.timer natrium-restore.timer`, the latest backup status endpoint, and the restoration drill result after setup. Keep `.env.production`, R2 credentials, the restic password, and recovery copies private. R2 usage/allowances can change; monitor storage and operation charges.

## 6. Updates, recovery, and limits

Before each update, confirm the new commit and image build, take or verify a current encrypted backup, then deploy the reviewed code:

```sh
git pull --ff-only
docker compose --env-file .env.production build
docker compose --env-file .env.production up -d --wait
docker compose --env-file .env.production ps
curl --fail https://natriumacademy.co.ke/health/
```

Keep a record of the deployed code revision with the backup. Reverting an image does not reverse database migrations; restore a compatible tested backup if rollback requires the previous database schema. Never use `docker compose down -v` on production.

The Linux image includes the bundled CPU handwriting recognizer. Windows Ink, the Windows-only formula worker, and an Ollama service running on the development computer are not available to the deployed site. Ask AI has been removed. Optional formula inference requires a separately prepared Linux runtime/model.

## Verification record

The launch-readiness record reports 132 Python and 180 JavaScript checks passing, a Linux deployment workflow passing for commit `8bbec8c`, and a 20-session synthetic load run in that workflow. The current project revision is newer than that recorded verification, so require the CI deployment workflow to pass against the exact commit chosen for the HostPinnacle VPS. The workflow checks the production image, PostgreSQL boundaries, HTTPS pages, packaged/uploaded video range requests, and synthetic sessions. A GitHub runner's performance result is not a guarantee of performance on the HostPinnacle VPS or Kenyan school networks.

The launch-readiness record also lists the privacy, guardian verification, teacher content review, SMTP delivery, restoration, supervised-trial, and monitoring actions that remain owner-controlled. Do not mark these complete without evidence.

## References

- [Django deployment checklist](https://docs.djangoproject.com/en/6.0/howto/deployment/checklist/)
- [Docker Engine installation for Ubuntu](https://docs.docker.com/engine/install/ubuntu/)
- [Docker Compose in production](https://docs.docker.com/compose/how-tos/production/)
- [Caddy reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)
- [Caddy file server](https://caddyserver.com/docs/caddyfile/directives/file_server)
- [KeNIC domain registration process](https://kenic.or.ke/ke-domain-registration-process/)
