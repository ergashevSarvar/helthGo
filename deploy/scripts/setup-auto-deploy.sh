#!/bin/bash

# Setup script for auto-deployment

echo "Setting up auto-deployment for frontend..."

# Make deployment script executable
chmod +x /med/med/deploy/scripts/auto-deploy-frontend.sh

# Create log files
touch /var/log/auto-deploy-frontend.log
touch /var/log/frontend.log
chmod 644 /var/log/auto-deploy-frontend.log
chmod 644 /var/log/frontend.log

# Install Node.js if not installed (for webhook listener)
if ! command -v node &> /dev/null; then
    echo "Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    apt-get install -y nodejs
fi

# Install PM2 for process management
if ! command -v pm2 &> /dev/null; then
    echo "Installing PM2..."
    npm install -g pm2
fi

# Create PM2 ecosystem file for webhook listener
cat > /med/med/deploy/scripts/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'webhook-listener',
    script: '/med/med/deploy/scripts/webhook-listener.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
EOF

echo "Setup completed!"
echo ""
echo "Next steps:"
echo "1. Edit webhook-listener.js and set your GitHub webhook secret"
echo "2. Start webhook listener: pm2 start /med/med/deploy/scripts/ecosystem.config.js"
echo "3. Setup GitHub webhook pointing to: http://your-server-ip:9000/webhook"
echo "4. Test by pushing changes to your repository"
echo ""
echo "Useful commands:"
echo "- View logs: pm2 logs webhook-listener"
echo "- Restart: pm2 restart webhook-listener"
echo "- Stop: pm2 stop webhook-listener"
echo "- View deployment logs: tail -f /var/log/auto-deploy-frontend.log"
