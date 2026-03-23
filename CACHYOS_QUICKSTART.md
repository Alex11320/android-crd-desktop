# CachyOS Quick Start Guide

## Installation (5 minutes)

### One-Command Setup

```bash
chmod +x setup-cachyos.sh && ./setup-cachyos.sh
```

After the script completes, **log out and log back in**, then:

```bash
npm run dev
```

That's it! The app should launch.

### Manual Setup

If you prefer to install manually:

```bash
# 1. Install system dependencies
sudo pacman -S --needed nodejs npm python python-pip android-tools libusb gtk3

# 2. Install Node.js dependencies
npm install

# 3. Install Python dependencies
pip install --user -r src/python/requirements.txt

# 4. Build the app
npm run build

# 5. Set up Android device access
sudo cp resources/udev/51-android.rules /etc/udev/rules.d/
sudo groupadd -f adbusers
sudo usermod -aG adbusers $USER
sudo udevadm control --reload-rules

# 6. Log out and log back in

# 7. Run the app
npm run dev
```

## Running the App

### Development Mode (Recommended)
```bash
npm run dev
```
This starts Electron with hot reload and opens DevTools automatically.

### Production Mode
```bash
npm start
```

### Build Distributable
```bash
# AppImage (works on any Linux distro)
npm run dist:appimage

# The AppImage will be in: release/
```

## First-Time Device Connection

1. **Enable USB Debugging** on your Android device:
   - Settings → About Phone → Tap "Build Number" 7 times
   - Settings → Developer Options → Enable "USB Debugging"

2. **Connect via USB** and authorize the computer when prompted

3. **Test connection:**
   ```bash
   adb devices
   ```

   You should see your device listed.

## Troubleshooting

### Problem: "adb: no devices found"

**Fix:**
```bash
# Restart ADB
adb kill-server
adb start-server
adb devices

# Make sure you're in the adbusers group
groups $USER  # should show "adbusers"
```

If you don't see "adbusers", you forgot to log out/log back in!

### Problem: Build errors

**Fix:**
```bash
rm -rf node_modules package-lock.json dist
npm install
npm run build
```

### Problem: Python errors

**Fix:**
```bash
pip install --user -r src/python/requirements.txt
```

### More Issues?

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for detailed solutions.

## What You Get

- **ROM Kitchen**: Unpack, modify, and rebuild Android firmware
- **Device Management**: ADB/Fastboot integration
- **Terminal**: Built-in Python terminal
- **AI Assistant**: Gemini-powered help for ROM development
- **Safety System**: TermiGuard prevents dangerous operations

## Key Features

1. **Device Binding**: Automatically detects connected Android devices
2. **Risk Classification**: All operations are classified (READ_ONLY, MUTATE_LOCAL, FLASH)
3. **Human Approval Gates**: FLASH operations require explicit approval
4. **Workspace Management**: Isolated environment for ROM modifications
5. **Backup Tools**: ADB and TWRP backup support

## File Structure

```
android-crd/
├── src/
│   ├── main/          # Electron main process
│   ├── renderer/      # React UI
│   ├── python/        # Python backend (FastAPI)
│   └── shared/        # Shared schemas
├── resources/         # Icons, udev rules
├── dist/             # Build output
└── release/          # Distributable packages
```

## Next Steps

1. **Read the docs**: Check out [README.md](README.md) for full documentation
2. **Migration Plan**: See [MIGRATION_PLAN.md](MIGRATION_PLAN.md) for architecture details
3. **Install Guide**: Full guide in [INSTALL_CACHYOS.md](INSTALL_CACHYOS.md)

## CachyOS-Specific Notes

- **Performance**: CachyOS's optimized packages should provide excellent performance
- **Kernel**: Works with standard and custom CachyOS kernels
- **Repositories**: Compatible with both official Arch and CachyOS repos

## Need Help?

- **GitHub Issues**: Report bugs and request features
- **CachyOS Forum**: Ask in the CachyOS community
- **Arch Wiki**: Android tools documentation

## Safety First

This tool performs device modifications. Always:
- Backup your device before flashing
- Ensure battery > 50%
- Read the risk classification before executing plans
- Never skip approval gates for FLASH operations

---

**Happy ROM Building!**
