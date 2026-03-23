# Troubleshooting Guide for Android-CRD on CachyOS

## Quick Start

If you just want to get it running quickly on CachyOS:

```bash
# Make setup script executable
chmod +x setup-cachyos.sh

# Run setup
./setup-cachyos.sh

# After setup completes, log out and log back in

# Then run:
npm run dev
```

## Common Issues and Fixes

### 1. "Cannot find module 'electron'"

**Solution:**
```bash
npm install
```

### 2. "Python module not found" or "ModuleNotFoundError"

**Solution:**
```bash
pip install --user -r src/python/requirements.txt

# Or use a virtual environment:
python -m venv venv
source venv/bin/activate
pip install -r src/python/requirements.txt
```

### 3. "adb: no devices/emulators found"

**Causes:**
- USB debugging not enabled on device
- User not in adbusers group
- udev rules not installed

**Solution:**
```bash
# Check if user is in adbusers group
groups $USER

# If not, add user
sudo groupadd -f adbusers
sudo usermod -aG adbusers $USER
# LOG OUT AND LOG BACK IN!

# Install udev rules
sudo cp resources/udev/51-android.rules /etc/udev/rules.d/
sudo udevadm control --reload-rules
sudo udevadm trigger

# Restart ADB
adb kill-server
adb start-server
adb devices
```

### 4. "Permission denied" when accessing device

**Solution:**
```bash
# Ensure udev rules are installed
ls -la /etc/udev/rules.d/51-android.rules

# If not found, install:
sudo cp resources/udev/51-android.rules /etc/udev/rules.d/
sudo chmod 644 /etc/udev/rules.d/51-android.rules
sudo udevadm control --reload-rules

# Restart device connection
adb kill-server
adb start-server
```

### 5. Build fails with TypeScript errors

**Solution:**
```bash
# Clean and rebuild
rm -rf node_modules package-lock.json dist
npm install
npm run build
```

### 6. "Cannot find module '@google/genai'"

**Solution:**
```bash
# Install dependencies
npm install

# If still failing, try:
rm -rf node_modules package-lock.json
npm install
```

### 7. Python backend won't start

**Check Python version:**
```bash
python --version  # Should be 3.11 or higher
```

**Install dependencies:**
```bash
pip install --user -r src/python/requirements.txt
```

**Try running Python backend manually:**
```bash
cd src/python
python -m agent.cli server --host 127.0.0.1 --port 5000
```

### 8. Electron app shows blank screen

**Solution:**
```bash
# Open DevTools in development mode (Ctrl+Shift+I)
# Check for errors in console

# Rebuild renderer
npm run build:renderer

# Or run in dev mode to see errors
npm run dev
```

### 9. "fastboot: command not found"

**Solution:**
```bash
sudo pacman -S android-tools
```

### 10. Vite build fails

**Solution:**
```bash
# Update Vite and related packages
npm update vite @vitejs/plugin-react

# Or clean install
rm -rf node_modules package-lock.json
npm install
```

## CachyOS-Specific Issues

### Issue: Package conflicts during installation

CachyOS may have custom repositories that conflict. Try:

```bash
# Update all packages first
sudo pacman -Syu

# Then install dependencies
sudo pacman -S --needed nodejs npm python python-pip android-tools
```

### Issue: Using custom kernel and USB not working

Some CachyOS kernels may have different USB configurations.

```bash
# Check kernel modules
lsmod | grep usb

# Load USB serial module if needed
sudo modprobe usbserial
```

### Issue: Performance issues

CachyOS is optimized for performance. If you experience issues:

```bash
# Use CachyOS-optimized Node.js if available
sudo pacman -S nodejs-lts-iron  # or latest LTS
```

## Development Mode Issues

### Issue: Hot reload not working

**Solution:**
```bash
# Make sure both processes are running:
# Terminal 1:
npm run dev:renderer

# Terminal 2:
npm run dev:main
```

### Issue: Port 3000 already in use

**Solution:**
```bash
# Kill process using port 3000
sudo lsof -ti:3000 | xargs kill -9

# Or use a different port in vite.renderer.config.ts
```

## Checking Installation

### Verify all dependencies:

```bash
# Check Node.js
node --version  # Should be 20+

# Check npm
npm --version

# Check Python
python --version  # Should be 3.11+

# Check ADB
adb version

# Check Fastboot
fastboot --version

# Check Electron
npx electron --version
```

### Verify group membership:

```bash
groups $USER  # Should include 'adbusers'
```

### Verify udev rules:

```bash
cat /etc/udev/rules.d/51-android.rules | grep -i google
```

## Still Not Working?

1. **Check logs:**
   ```bash
   # Electron logs
   npm run dev
   # Look for errors in terminal output

   # Python logs
   cd src/python
   python -m agent.cli server --debug
   ```

2. **Enable debug mode:**
   ```bash
   export DEBUG=true
   npm run dev
   ```

3. **Test individual components:**
   ```bash
   # Test Python backend alone
   cd src/python
   python -m agent.cli server

   # Test Electron alone
   electron .

   # Test Vite dev server alone
   npm run dev:renderer
   ```

4. **Check system requirements:**
   - 8GB RAM minimum
   - 10GB free disk space
   - USB 2.0 or higher port

## Getting Help

If none of the above solutions work:

1. **Collect diagnostic information:**
   ```bash
   # System info
   uname -a
   cat /etc/os-release

   # Package versions
   node --version
   npm --version
   python --version
   adb version

   # Group membership
   groups $USER

   # USB devices
   lsusb

   # ADB devices
   adb devices -l
   ```

2. **Open an issue on GitHub with:**
   - Your CachyOS version
   - Error messages (full output)
   - Steps you've already tried
   - Output from diagnostic commands above

3. **CachyOS Community:**
   - Forum: https://forum.cachyos.org/
   - Discord: https://discord.gg/cachyos

4. **Arch Linux Wiki:**
   - Android Debug Bridge: https://wiki.archlinux.org/title/Android_Debug_Bridge
   - Fastboot: https://wiki.archlinux.org/title/Android#Fastboot
