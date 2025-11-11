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
