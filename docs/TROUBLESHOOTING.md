# Troubleshooting Guide

## React Dev Server Stuck on "Starting the development server..."

If `npm start` gets stuck at "Starting the development server...", try these steps:

### 1. Check if port 3000 is already in use

```bash
# Check what's using port 3000
sudo lsof -i :3000
# or
sudo netstat -tulpn | grep :3000

# If something is using it, kill the process
sudo kill -9 <PID>
```

### 2. Check for compilation errors

The dev server might be compiling. Wait 1-2 minutes on first run. If it's still stuck:

```bash
# Stop the process (Ctrl+C)
# Clear cache and try again
rm -rf node_modules/.cache
npm start
```

### 3. Check if the process is actually running

```bash
# In another terminal, check if node is running
ps aux | grep node

# Check if port 3000 is listening
curl http://127.0.0.1:3000
```

### 4. Increase Node memory (if out of memory)

```bash
# Check available memory
free -h

# If low on memory, increase Node heap size
NODE_OPTIONS="--max-old-space-size=4096" npm start
```

### 5. Check for syntax errors in code

```bash
# Try building to see if there are errors
npm run build
```

### 6. Check logs

Look for any error messages in the terminal output. Sometimes errors appear after the "Starting..." message.

