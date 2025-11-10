# Quick Setup: Nginx Configuration on Server

If the file doesn't exist yet, you can either:

## Option 1: Pull Latest Changes from Git

```bash
cd /var/www/mermaid
git pull origin main  # or your branch name
sudo cp deploy/nginx/mermaid.conf /etc/nginx/sites-available/mermaid.conf
```

## Option 2: Create File Directly on Server

If you haven't pushed the changes yet, create the file directly:

```bash
sudo nano /etc/nginx/sites-available/mermaid.conf
```

Then paste the configuration below and save (Ctrl+X, Y, Enter).

