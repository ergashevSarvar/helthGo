#!/bin/bash

echo "=== GIT PULL ==="
git pull origin main

echo "=== STOP OLD CONTAINERS ==="
docker stop backend frontend 2>/dev/null || true
docker rm backend frontend 2>/dev/null || true

echo "=== REMOVE OLD IMAGES ==="
docker rmi backend-app frontend-app 2>/dev/null || true

echo "=== BUILD BACKEND ==="
cd backend
docker build -t backend-app .
cd ..

echo "=== BUILD FRONTEND ==="
cd frontend
docker build -t frontend-app .
cd ..

echo "=== RUN BACKEND ==="
docker run -d --name backend -p 8080:8080 backend-app

echo "=== RUN FRONTEND ==="
docker run -d --name frontend -p 3000:80 frontend-app

echo "=== DONE ==="
docker ps
