#!/bin/bash

# Serverda ishga tushirish uchun komandalar

echo "Creating deploy directories..."
mkdir -p /med/med/deploy/scripts
mkdir -p /med/med/deploy/nginx
mkdir -p /med/med/docs

echo "Creating auto-deploy-frontend.sh..."
cat > /med/med/deploy/scripts/auto-deploy-frontend.sh << 'EOF'
#!/bin/bash

# Auto-deployment script for frontend
# This script will be triggered by GitHub webhook

LOG_FILE="/var/log/auto-deploy-frontend.log"
PROJECT_DIR="/med/med"
FRONTEND_DIR="$PROJECT_DIR/frontend"

# Function to log messages
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

log_message "=== Auto-deployment started ==="

# Change to project directory
cd "$PROJECT_DIR" || {
    log_message "ERROR: Could not change to project directory $PROJECT_DIR"
    exit 1
}

# Pull latest changes from git
log_message "Pulling latest changes from git..."
git fetch origin
git reset --hard origin/main

# Check if there are changes in frontend directory
FRONTEND_CHANGES=$(git diff HEAD~1 HEAD --name-only | grep "^frontend/" | wc -l)

if [ "$FRONTEND_CHANGES" -gt 0 ]; then
    log_message "Frontend changes detected. Restarting frontend..."
    
    # Change to frontend directory
    cd "$FRONTEND_DIR" || {
        log_message "ERROR: Could not change to frontend directory"
        exit 1
    }
    
    # Install dependencies (if package.json changed)
    if git diff HEAD~1 HEAD --name-only | grep -q "frontend/package.json"; then
        log_message "package.json changed. Installing dependencies..."
        npm install
    fi
    
    # Kill existing npm process
    log_message "Stopping existing frontend process..."
    pkill -f "react-scripts start" || true
    pkill -f "npm.*start" || true
    
    # Wait a moment for processes to stop
    sleep 3
    
    # Start frontend in background
    log_message "Starting frontend..."
    nohup npm start > /var/log/frontend.log 2>&1 &
    
    # Wait and check if process started successfully
    sleep 5
    if pgrep -f "react-scripts start" > /dev/null; then
        log_message "Frontend started successfully"
    else
        log_message "ERROR: Frontend failed to start"
        exit 1
    fi
else
    log_message "No frontend changes detected. Skipping frontend restart."
fi

log_message "=== Auto-deployment completed ==="
EOF

echo "Creating webhook-listener.js..."
cat > /med/med/deploy/scripts/webhook-listener.js << 'EOF'
const http = require('http');
const crypto = require('crypto');
const { exec } = require('child_process');

// Configuration
const PORT = 9000;
const SECRET = 'mermaid-webhook-secret-2024'; // Change this to your secret
const DEPLOY_SCRIPT = '/med/med/deploy/scripts/auto-deploy-frontend.sh';

// Create HTTP server
const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/webhook') {
        let body = '';
        
        req.on('data', (chunk) => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                // Verify GitHub signature
                const signature = req.headers['x-hub-signature-256'];
                const expectedSignature = 'sha256=' + crypto
                    .createHmac('sha256', SECRET)
                    .update(body)
                    .digest('hex');
                
                if (signature !== expectedSignature) {
                    console.log('Invalid signature');
                    res.writeHead(401);
                    res.end('Unauthorized');
                    return;
                }
                
                const payload = JSON.parse(body);
                
                // Check if this is a push to main branch
                if (payload.ref === 'refs/heads/main') {
                    console.log('Push to main branch detected. Running deployment...');
                    
                    // Execute deployment script
                    exec(`bash ${DEPLOY_SCRIPT}`, (error, stdout, stderr) => {
                        if (error) {
                            console.error('Deployment error:', error);
                            console.error('stderr:', stderr);
                        } else {
                            console.log('Deployment output:', stdout);
                        }
                    });
                    
                    res.writeHead(200);
                    res.end('Deployment triggered');
                } else {
                    console.log('Push to non-main branch, ignoring');
                    res.writeHead(200);
                    res.end('Ignored');
                }
            } catch (error) {
                console.error('Error processing webhook:', error);
                res.writeHead(500);
                res.end('Internal Server Error');
            }
        });
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log(`Webhook listener running on port ${PORT}`);
});
EOF

echo "Creating setup script..."
cat > /med/med/deploy/scripts/setup-auto-deploy.sh << 'EOF'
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
cat > /med/med/deploy/scripts/ecosystem.config.js << 'EOFINNER'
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
EOFINNER

echo "Setup completed!"
echo ""
echo "Next steps:"
echo "1. Edit webhook-listener.js and set your GitHub webhook secret"
echo "2. Start webhook listener: pm2 start /med/med/deploy/scripts/ecosystem.config.js"
echo "3. Setup GitHub webhook pointing to: http://45.138.159.62:9000/webhook"
echo "4. Test by pushing changes to your repository"
echo ""
echo "Useful commands:"
echo "- View logs: pm2 logs webhook-listener"
echo "- Restart: pm2 restart webhook-listener"
echo "- Stop: pm2 stop webhook-listener"
echo "- View deployment logs: tail -f /var/log/auto-deploy-frontend.log"
EOF

# Make all scripts executable
chmod +x /med/med/deploy/scripts/*.sh

echo "All files created successfully!"
echo "Now run: bash /med/med/deploy/scripts/setup-auto-deploy.sh"
