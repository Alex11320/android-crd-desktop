# Android-CRD for CachyOS - Complete Guide

A standalone Android Custom ROM Developer toolkit with AI assistance, now fully optimized for CachyOS and Arch-based systems.

## Installation for CachyOS Users

### One-Command Setup

```bash
chmod +x setup-cachyos.sh && ./setup-cachyos.sh
```

Log out and log back in, then:

```bash
npm run dev
```

That's it!

## What This Project Does

Android-CRD is a desktop application for Android device modification that provides:

- **ROM Kitchen**: Build, modify, and flash custom Android ROMs
- **Device Management**: ADB/Fastboot integration with automatic device detection
- **Safety System**: TermiGuard policy engine prevents dangerous operations
- **AI Assistant**: Gemini-powered help for ROM development
- **Terminal**: Integrated Python terminal for advanced operations
- **Backup Tools**: ADB and TWRP backup/restore support

## System Requirements

- **OS**: CachyOS, Arch Linux, or any Arch-based distribution
- **RAM**: 8GB minimum, 16GB recommended
- **Storage**: 10GB free space
- **USB**: USB 2.0 or higher port for device connection
- **Android Device**: With USB debugging enabled

## Quick Start

### Step 1: Install Dependencies

```bash
sudo pacman -S --needed \
    nodejs npm \
    python python-pip \
    android-tools \
    libusb gtk3 libnotify nss libxss \
    xdg-utils at-spi2-core util-linux-libs libsecret alsa-lib
```

### Step 2: Clone and Build

```bash
# Clone the repository
git clone https://github.com/android-crd/android-crd-desktop.git
cd android-crd-desktop

# Install dependencies
npm install
pip install --user -r src/python/requirements.txt

# Build the app
npm run build
```

### Step 3: Set Up Device Access

```bash
# Install udev rules
sudo cp resources/udev/51-android.rules /etc/udev/rules.d/
sudo udevadm control --reload-rules
sudo udevadm trigger

# Add user to adbusers group
sudo groupadd -f adbusers
sudo usermod -aG adbusers $USER

# IMPORTANT: Log out and log back in!
```

### Step 4: Run the App

```bash
npm run dev    # Development mode with hot reload
# or
npm start      # Production mode
```

## Project Structure

```
android-crd/
├── src/
│   ├── main/                  # Electron main process
│   │   ├── index.ts           # Entry point
│   │   ├── python-bridge.ts   # Python subprocess manager
│   │   ├── ipc-handlers.ts    # IPC communication
│   │   └── preload.ts         # Security bridge
│   ├── renderer/              # React frontend
│   │   ├── App.tsx            # Main React component
│   │   ├── components/        # UI components
│   │   ├── index.css          # Tailwind styles
│   │   └── main.tsx           # React entry
│   ├── python/                # Python backend
│   │   └── agent/
│   │       ├── main.py        # FastAPI server
│   │       ├── cli.py         # CLI commands
│   │       ├── api/           # API routes
│   │       ├── core/          # Core logic
│   │       └── utils/         # Utilities
│   └── shared/
│       └── schemas.ts         # Shared type definitions
├── resources/
│   └── udev/
│       └── 51-android.rules   # USB device permissions
├── debian/                    # Debian packaging (for other distros)
├── dist/                      # Build output
├── package.json               # Node.js config
├── tsconfig.json              # TypeScript config
└── vite.*.config.ts           # Vite build configs
```

## Architecture

```
┌─────────────────────────────────────────────┐
│         Electron Main Process               │
│  ┌───────────────────────────────────────┐  │
│  │      Python FastAPI Backend           │  │
│  │  • Device Manager (ADB/Fastboot)      │  │
│  │  • TermiGuard Policy Engine           │  │
│  │  • FSM State Machine                  │  │
│  │  • ROM Operations                     │  │
│  └───────────────────────────────────────┘  │
│                     ↕ IPC                   │
│  ┌───────────────────────────────────────┐  │
│  │      React Renderer Process           │  │
│  │  • UI Components                      │  │
│  │  • Terminal (xterm.js)                │  │
│  │  • AI Assistant                       │  │
│  │  • Workspace Manager                  │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
                     ↕
              Android Device
           (via ADB/Fastboot)
```

## Key Features

### 1. FSM State Machine

9-state safety enforcement:
```
INIT → BIND_DEVICE → PROBE → STAGE → MUTATE_LOCAL →
FLASH_PREP → FLASHING → POST_VERIFY → DONE
```

### 2. TermiGuard Policy Engine

Risk classifications:
- **READ_ONLY**: Safe operations (read device info)
- **MUTATE_LOCAL**: Modify local files only
- **DEVICE_MUTATE**: Modify device settings
- **FLASH**: Flash partitions (requires approval)

### 3. ROM Kitchen Tools

- Unpack firmware images
- Patch kernel/boot images
- Modify system partitions
- De-bloat system apps
- Repack and sign ROMs

### 4. Device Management

- Auto-detect connected devices
- ADB command execution
- Fastboot flash operations
- Device info extraction
- Reboot to bootloader/recovery

### 5. Backup & Restore

- ADB full/partial backups
- TWRP NANDroid backups
- Compression and encryption
- Decompile APKs from backups
- Reverse engineering tools

### 6. AI Assistant

- Powered by Google Gemini
- Two modes: Fast and Thinking
- ROM development guidance
- Error diagnosis
- Command suggestions

## Usage Examples

### Connect a Device

1. Enable USB debugging on your Android device
2. Connect via USB cable
3. Authorize the computer when prompted
4. Device appears in the Device Binding section

### Build a Custom ROM

1. Navigate to ROM Kitchen tab
2. Click "Unpack Firmware"
3. Select your ROM ZIP file
4. Modify system files as needed
5. Click "Build ROM"
6. Flash to device (with approval)

### Patch Boot Image with Magisk

1. Pull boot image from device
2. Use Kernel Patcher tool
3. Select Magisk patch option
4. Flash patched boot image
5. Approve FLASH operation

### Backup Device

1. Navigate to ROM Kitchen
2. Choose ADB or TWRP backup
3. Select partitions to backup
4. Enable compression/encryption (optional)
5. Click "Backup"

## Safety Features

### Human Approval Gates

All FLASH operations require explicit human approval:

```typescript
{
  risk: { classification: 'FLASH' },
  approvals: { required: ['FLASHING'] }
}
```

The app will pause and ask for confirmation before flashing.

### Preflight Checks

Before FLASH operations:
- Battery level > 50%
- Device connection verified
- Partition map validated
- Sufficient storage space

### Audit Logging

All operations are logged for review and debugging.

## Configuration Files

### package.json
- Node.js dependencies
- Build scripts
- Electron-builder config

### tsconfig.json
- TypeScript compiler options
- Path aliases

### vite.main.config.ts
- Main process build config
- External Node.js modules

### vite.renderer.config.ts
- Renderer build config
- Tailwind CSS integration

### src/python/requirements.txt
- Python dependencies
- FastAPI, Uvicorn, etc.

## Building Distributables

### AppImage (Recommended)

```bash
npm run dist:appimage
```

Output: `release/Android-CRD-2.0.0.AppImage`

Advantages:
- Works on any Linux distribution
- No installation required
- Self-contained

### Arch Package

```bash
makepkg -si
```

Creates: `android-crd-2.0.0-1-x86_64.pkg.tar.zst`

Advantages:
- Native package manager integration
- System-wide installation
- Automatic updates

## Development

### Hot Reload Development

```bash
npm run dev
```

This starts:
- Vite dev server (port 3000)
- Electron with hot reload
- Python backend subprocess
- DevTools automatically opened

### Build Individual Components

```bash
npm run build:main      # Build Electron main process
npm run build:renderer  # Build React frontend
npm run build:python    # Copy Python files
```

### Type Checking

```bash
npm run typecheck
```

### Linting

```bash
npm run lint
```

## CachyOS-Specific Features

### Optimized Performance

CachyOS's optimized packages provide better performance:
- Faster build times with optimized Node.js
- Better runtime performance
- Lower memory usage

### Kernel Compatibility

Works with CachyOS kernels:
- linux
- linux-cachyos
- linux-cachyos-lto
- linux-zen

### Repository Compatibility

Compatible with:
- Official Arch repositories
- CachyOS repositories
- AUR (Arch User Repository)

## Troubleshooting

### Device Not Detected

```bash
# Check ADB
adb devices

# Restart ADB server
adb kill-server
adb start-server

# Verify group membership
groups $USER  # Should show 'adbusers'

# Check udev rules
cat /etc/udev/rules.d/51-android.rules
```

### Build Errors

```bash
# Clean rebuild
rm -rf node_modules dist package-lock.json
npm install
npm run build
```

### Python Module Not Found

```bash
pip install --user -r src/python/requirements.txt
```

### Permission Denied

Make sure you logged out and back in after adding to adbusers group!

### More Issues?

See `TROUBLESHOOTING.md` for comprehensive solutions.

## Documentation

- **Quick Start**: `CACHYOS_QUICKSTART.md`
- **Installation**: `INSTALL_CACHYOS.md`
- **Troubleshooting**: `TROUBLESHOOTING.md`
- **Build Success**: `BUILD_SUCCESS.md`
- **Migration Plan**: `MIGRATION_PLAN.md`

## Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test on CachyOS/Arch
5. Submit a pull request

## License

Apache-2.0

## Acknowledgments

- Original Termux Edition designed with Gemini on Google AI Studio
- CachyOS team for optimized packages
- Arch Linux community
- Electron, React, FastAPI teams
- Android Open Source Project

## Support

- **GitHub Issues**: Bug reports and feature requests
- **CachyOS Forum**: https://forum.cachyos.org/
- **Arch Wiki**: Android tools documentation
- **Discord**: https://discord.gg/cachyos

## Safety Notice

This tool performs device modifications. Always:
- Backup your device before flashing
- Ensure battery > 50%
- Read risk classifications
- Never skip approval gates
- Understand what you're flashing

**The developers are not responsible for bricked devices.**

---

**Made with AI assistance using Gemini 3.1 Pro on Google AI Studio**
