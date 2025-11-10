#!/bin/bash
# Script to fix nginx.conf if server blocks were added incorrectly

echo "Checking /etc/nginx/nginx.conf..."
echo ""
echo "First, let's see what's in the file around line 7:"
sudo sed -n '1,20p' /etc/nginx/nginx.conf
echo ""
echo "If you see 'server {' blocks, they need to be removed from nginx.conf"
echo ""
read -p "Do you want to backup and check the full nginx.conf? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.backup
    echo "Backup created at /etc/nginx/nginx.conf.backup"
    echo ""
    echo "Current nginx.conf content:"
    sudo cat /etc/nginx/nginx.conf
fi

