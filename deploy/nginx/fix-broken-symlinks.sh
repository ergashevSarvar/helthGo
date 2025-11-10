#!/bin/bash
# Fix broken symlinks in sites-enabled

echo "Checking for broken symlinks in /etc/nginx/sites-enabled/..."
echo ""

# List all files in sites-enabled
echo "Current files in sites-enabled:"
ls -la /etc/nginx/sites-enabled/

echo ""
echo "Removing broken symlink: api.mermaidclinks.com"
sudo rm -f /etc/nginx/sites-enabled/api.mermaidclinks.com

echo ""
echo "Checking sites-available for mermaid.conf:"
ls -la /etc/nginx/sites-available/ | grep mermaid

echo ""
echo "Enabling mermaid.conf if not already enabled:"
if [ ! -L /etc/nginx/sites-enabled/mermaid.conf ]; then
    sudo ln -s /etc/nginx/sites-available/mermaid.conf /etc/nginx/sites-enabled/mermaid.conf
    echo "✓ mermaid.conf enabled"
else
    echo "✓ mermaid.conf already enabled"
fi

echo ""
echo "Removing default site if it exists:"
sudo rm -f /etc/nginx/sites-enabled/default

echo ""
echo "Final check - files in sites-enabled:"
ls -la /etc/nginx/sites-enabled/

echo ""
echo "Testing nginx configuration:"
sudo nginx -t

