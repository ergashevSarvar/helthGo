## Deployment Guide (Ubuntu 22.04+)

This document summarises the steps to run the React frontend (`npm start`) and Spring Boot backend (`mvn spring-boot:run`) on an Ubuntu VPS with the domain `mermaid.uz`. Run the commands manually on the server as requested.

### 1. Server preparation

1. Update packages:
   ```bash
   sudo apt update && sudo apt upgrade -y
   sudo apt install -y git curl unzip nginx python3-certbot-nginx
   ```
2. Install Node.js 20 LTS:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs build-essential
   ```
3. Install Java 21 and Maven wrapper prerequisites:
   ```bash
   sudo apt install -y openjdk-21-jdk
   ```
4. Optional helpers:
   ```bash
   sudo npm install -g pm2
   ```

### 2. Clone project & directory layout

```bash
sudo mkdir -p /var/www/mermaid
sudo chown $USER:$USER /var/www/mermaid
cd /var/www/mermaid
git clone <your-repo-url> .
```

Project paths used below:
- Frontend: `/var/www/mermaid/frontend`
- Backend: `/var/www/mermaid/backend`

### 3. Configure environment secrets

Create `/var/www/mermaid/backend/.env`:

```bash
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/mermaid
SPRING_DATASOURCE_USERNAME=<postgres_user>
SPRING_DATASOURCE_PASSWORD=<postgres_password>
JWT_SECRET=<64-char-random-string>
JWT_EXPIRATION=86400000
TELEGRAM_BOT_TOKEN=<telegram_bot_token>
TELEGRAM_BOT_WEBHOOK_URL=https://api.mermaid.uz/api/telegram/webhook
TELEGRAM_BOT_WEB_APP_URL=https://mermaid.uz
```

Load these vars when starting the backend (systemd example below).

The frontend automatically uses `https://api.mermaid.uz` when running on `mermaid.uz` domain. To override, set `REACT_APP_API_URL` environment variable.

### 4. Install dependencies

```bash
# Backend
cd /var/www/mermaid/backend
./mvnw clean verify

# Frontend
cd /var/www/mermaid/frontend
npm install
```

### 5. Systemd service (recommended)

Create `/etc/systemd/system/mermaid-backend.service`:

```
[Unit]
Description=Mermaid Spring Boot API
After=network.target

[Service]
Type=simple
EnvironmentFile=/var/www/mermaid/backend/.env
WorkingDirectory=/var/www/mermaid/backend
ExecStart=/usr/bin/env bash -lc './mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-Xms512m -Xmx1024m"'
Restart=always
User=www-data
Group=www-data

[Install]
WantedBy=multi-user.target
```

Create `/etc/systemd/system/mermaid-frontend.service` to keep `npm start` running:

```
[Unit]
Description=Mermaid React Frontend
After=network.target

[Service]
Type=simple
WorkingDirectory=/var/www/mermaid/frontend
Environment=HOST=127.0.0.1
Environment=PORT=3000
Environment=BROWSER=none
ExecStart=/usr/bin/npm start
Restart=always
User=www-data
Group=www-data

[Install]
WantedBy=multi-user.target
```

Reload and enable:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mermaid-backend.service
sudo systemctl enable --now mermaid-frontend.service
```

Use `journalctl -u mermaid-backend.service -f` (or `frontend`) to tail logs.

> Adjust the `User=`/`Group=` directives to match the Linux user that owns `/var/www/mermaid` if you are not using `www-data`.

> Alternative: run both apps inside `tmux` or `screen`, or use PM2 (`pm2 start npm --name mermaid-frontend -- start` and `pm2 start "./mvnw" --name mermaid-backend -- run spring-boot:run`).

### 6. Nginx reverse proxy

**IMPORTANT**: Do NOT edit `/etc/nginx/nginx.conf` directly. Use site-specific configuration files.

Copy the provided config:

```bash
sudo mkdir -p /etc/nginx/snippets
sudo cp /var/www/mermaid/deploy/nginx/mermaid.conf /etc/nginx/sites-available/mermaid.conf
sudo ln -s /etc/nginx/sites-available/mermaid.conf /etc/nginx/sites-enabled/
```

Remove default nginx site if it exists:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
```

Ensure `/var/www/certbot` exists (for HTTP-01 challenges):

```bash
sudo mkdir -p /var/www/certbot
sudo chown www-data:www-data /var/www/certbot
```

Test and reload:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 7. TLS with Certbot

Request certificates for both main domain and API subdomain:

```bash
sudo certbot --nginx -d mermaid.uz -d www.mermaid.uz -d api.mermaid.uz
```

Certbot will automatically update the nginx configuration with SSL blocks. After certificates are issued, you can optionally replace the config with the pre-configured SSL version:

```bash
# Backup the certbot-modified config
sudo cp /etc/nginx/sites-available/mermaid.conf /etc/nginx/sites-available/mermaid.conf.certbot-backup

# Use the pre-configured SSL version (optional, certbot already configured it)
# sudo cp /var/www/mermaid/deploy/nginx/mermaid-ssl.conf /etc/nginx/sites-available/mermaid.conf
# sudo nginx -t && sudo systemctl reload nginx
```

Automatic renewal is handled by the systemd timer installed with certbot. Test with `sudo certbot renew --dry-run`.

### 8. Useful maintenance commands

```bash
sudo systemctl restart mermaid-backend.service
sudo systemctl restart mermaid-frontend.service
sudo systemctl status mermaid-backend.service
sudo journalctl -u mermaid-frontend.service -f
```

### 9. DNS Configuration

You need to add/update the following DNS A records to point to `45.138.159.62`:

- `mermaid.uz` → `45.138.159.62`
- `www.mermaid.uz` → `45.138.159.62` (or use CNAME to `mermaid.uz`)
- `api.mermaid.uz` → `45.138.159.62`

Remove outdated Netlify and cPanel records once the site is live to avoid conflicts.

**Note**: DNS changes can take up to 48 hours to propagate, but usually happen within a few minutes to hours.

