# Fixing Memory and Swap Issues

## Problem: Swap is Full

When swap is full, the system becomes extremely slow. React dev server needs memory to compile.

## Immediate Fixes

### 1. Free Up Memory

```bash
# Check what's using memory
ps aux --sort=-%mem | head -20

# Kill unnecessary processes
# Check if there are multiple Java processes (backend might be running multiple times)
ps aux | grep java

# If backend is running multiple times, kill duplicates
sudo pkill -f "spring-boot"
# Then restart backend properly
```

### 2. Clear Swap (if possible)

```bash
# Check current swap usage
free -h

# Temporarily disable swap (if you have enough RAM free)
sudo swapoff -a
sudo swapon -a

# Or just clear swap cache
sudo sync
sudo sysctl vm.drop_caches=3
```

### 3. Use Production Build Instead of Dev Server

For a VPS with limited memory, use production build + nginx instead of dev server:

```bash
# Build the app (uses less memory than dev server)
npm run build

# Serve with nginx (already configured)
# The build output goes to frontend/build/
```

### 4. Increase Swap (if needed)

```bash
# Check current swap
swapon --show

# If you need more swap, create a swap file (2GB example)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Make it permanent
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

