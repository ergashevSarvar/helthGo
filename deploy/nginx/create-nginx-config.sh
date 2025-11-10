#!/bin/bash
# Quick script to create nginx config on server
# Run: bash create-nginx-config.sh

cat > /tmp/mermaid.conf << 'EOF'
# ============================================
# MAIN WEBSITE (mermaid.uz) - Frontend React App
# ============================================

server {
    listen 80;
    listen [::]:80;
    server_name mermaid.uz www.mermaid.uz;

    # Required so Certbot can complete HTTP-01 challenge before TLS is enabled
    location ^~ /.well-known/acme-challenge/ {
        default_type "text/plain";
        root /var/www/certbot;
    }

    # Proxy main requests to frontend React dev server (port 3000)
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Enable WebSocket support for React hot reload
        proxy_set_header Sec-WebSocket-Extensions $http_sec_websocket_extensions;
        proxy_set_header Sec-WebSocket-Key $http_sec_websocket_key;
        proxy_set_header Sec-WebSocket-Version $http_sec_websocket_version;
    }
}

# ============================================
# API SUBDOMAIN (api.mermaid.uz) - Backend Spring Boot
# ============================================

server {
    listen 80;
    listen [::]:80;
    server_name api.mermaid.uz;

    # Required so Certbot can complete HTTP-01 challenge before TLS is enabled
    location ^~ /.well-known/acme-challenge/ {
        default_type "text/plain";
        root /var/www/certbot;
    }

    # Proxy all requests to the Spring Boot backend (preserve /api/ prefix)
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_redirect off;
        client_max_body_size 25m;
    }
}
EOF

sudo cp /tmp/mermaid.conf /etc/nginx/sites-available/mermaid.conf
sudo chmod 644 /etc/nginx/sites-available/mermaid.conf
echo "Configuration file created at /etc/nginx/sites-available/mermaid.conf"
echo "Now run: sudo ln -s /etc/nginx/sites-available/mermaid.conf /etc/nginx/sites-enabled/"

