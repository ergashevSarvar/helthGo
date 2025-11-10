# Nginx Configuration Setup

## Important: Configuration File Location

**DO NOT** edit `/etc/nginx/nginx.conf` directly for site configurations.

Server blocks (`server { ... }`) must be placed in site-specific configuration files under `/etc/nginx/sites-available/`.

## Quick Setup Steps

1. **Copy the configuration file:**
   ```bash
   sudo cp /var/www/mermaid/deploy/nginx/mermaid.conf /etc/nginx/sites-available/mermaid.conf
   ```

2. **Create symbolic link to enable the site:**
   ```bash
   sudo ln -s /etc/nginx/sites-available/mermaid.conf /etc/nginx/sites-enabled/
   ```

3. **Remove default site (if it exists):**
   ```bash
   sudo rm -f /etc/nginx/sites-enabled/default
   ```

4. **Test the configuration:**
   ```bash
   sudo nginx -t
   ```

5. **If test passes, reload nginx:**
   ```bash
   sudo systemctl reload nginx
   ```

## Configuration Files

- `mermaid.conf` - HTTP configuration (port 80) for initial setup and Certbot
- `mermaid-ssl.conf` - HTTPS configuration (port 443) - use after Certbot setup (optional)

## After Certbot Setup

After running `certbot --nginx`, Certbot will automatically modify `/etc/nginx/sites-available/mermaid.conf` to add SSL blocks. You can keep the Certbot-modified version, or optionally replace it with `mermaid-ssl.conf` if you prefer the pre-configured version.

## Troubleshooting

### Error: "server directive is not allowed here"
- **Cause**: You tried to add `server { ... }` blocks directly in `/etc/nginx/nginx.conf`
- **Solution**: Use site-specific files in `/etc/nginx/sites-available/` instead

### Check nginx configuration syntax:
```bash
sudo nginx -t
```

### View nginx error logs:
```bash
sudo tail -f /var/log/nginx/error.log
```

### Check if nginx is running:
```bash
sudo systemctl status nginx
```

