# Installing Android-CRD on CachyOS

This guide will help you install and run Android-CRD on CachyOS (Arch-based Linux).

## Prerequisites

CachyOS comes with most dependencies, but you'll need to ensure you have the following:

```bash
# Update system
sudo pacman -Syu

# Install required dependencies
sudo pacman -S --needed \
    nodejs npm \
    python python-pip \
    android-tools \
    libusb gtk3 libnotify nss libxss \
    xdg-utils at-spi2-core util-linux-libs libsecret alsa-lib

# Optional: System tray support
sudo pacman -S --needed libappindicator-gtk3
```

## Installation Methods

### Method 1: Build from Source (Recommended)

```bash
# Clone the repository
git clone https://github.com/android-crd/android-crd-desktop.git
cd android-crd-desktop

# Install Node.js dependencies
npm install

# Install Python dependencies
pip install --user -r src/python/requirements.txt

# Build the application
npm run build

# Install udev rules for Android device access
sudo cp resources/udev/51-android.rules /etc/udev/rules.d/
sudo udevadm control --reload-rules
sudo udevadm trigger

# Add your user to adbusers group
sudo usermod -aG adbusers $USER

# Log out and log back in for group changes to take effect
```

### Method 2: Using PKGBUILD (Arch Package)

```bash
# In the project directory
makepkg -si

# This will build and install the package with pacman
```

## Running the Application

### Development Mode

```bash
# From the project directory
npm run dev
```

This will start:
- Electron main process with hot reload
- Vite dev server for the renderer on port 3000
- Python backend subprocess

### Production Mode

```bash
# After building with npm run build
electron .

# Or if installed via PKGBUILD
android-crd
```

## USB Device Access

For Android device access via ADB/Fastboot, you need proper permissions:

1. **Add user to adbusers group:**
   ```bash
   sudo usermod -aG adbusers $USER
   ```

2. **Log out and log back in** for the group change to take effect.

3. **Verify udev rules are installed:**
   ```bash
   ls -la /etc/udev/rules.d/51-android.rules
   ```

4. **Test device connection:**
   ```bash
   # Enable USB debugging on your Android device
   # Connect via USB
   adb devices
   ```

## Troubleshooting

### Issue: "adb: command not found"

```bash
sudo pacman -S android-tools
```

### Issue: "Permission denied" when accessing device

```bash
# Check if user is in adbusers group
groups $USER

# If not, add and re-login
sudo usermod -aG adbusers $USER
```

### Issue: Python module not found

```bash
# Install Python dependencies in user directory
pip install --user -r src/python/requirements.txt

# Or use a virtual environment
python -m venv venv
source venv/bin/activate
pip install -r src/python/requirements.txt
```

### Issue: Electron app won't start

```bash
# Install Electron
npm install electron

# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue: "Cannot find module" errors

```bash
# Rebuild native modules for Electron
npm rebuild
```

### Issue: Device not detected

```bash
# Restart ADB server
adb kill-server
adb start-server
adb devices

# Check USB connection mode on phone
# Ensure "USB Debugging" is enabled in Developer Options
```

## CachyOS-Specific Notes

1. **Kernel**: CachyOS uses optimized kernels. If you're using a custom kernel, ensure USB support is enabled.

2. **Performance**: CachyOS's optimized packages should provide better performance than standard Arch.

3. **AUR Packages**: You can also create an AUR package for easier installation:
   ```bash
   # Package can be submitted to AUR for community distribution
   ```

## Building Distributable Package

### AppImage (Recommended for portability)

```bash
npm run dist:appimage
```

The AppImage will be in the `release/` directory and can run on any Linux distribution.

### Arch Package

```bash
makepkg -s
# Install with: sudo pacman -U android-crd-2.0.0-1-x86_64.pkg.tar.zst
```

## Uninstallation

### If installed via PKGBUILD:
```bash
sudo pacman -R android-crd
```

### If installed manually:
```bash
sudo rm /etc/udev/rules.d/51-android.rules
sudo udevadm control --reload-rules
sudo gpasswd -d $USER adbusers
```

## Getting Help

- **GitHub Issues**: https://github.com/android-crd/android-crd-desktop/issues
- **CachyOS Forum**: https://forum.cachyos.org/
- **Arch Wiki**: https://wiki.archlinux.org/

## See Also

- [Main README](README.md)
- [Migration Plan](MIGRATION_PLAN.md)
- [Quick Start Guide](QUICK_START.md)
