# Android-CRD (custom-ROM-Developer)

A standalone, portable, offline-first AI modding platform for Android device modification, rooting, and custom ROM development - now as a native Linux Desktop application.

## Overview

Android-CRD is a comprehensive toolkit for Android developers and enthusiasts who want to build, modify, and flash custom ROMs. This Desktop Edition brings the power of the original Termux-based tool to MX Linux and other Debian-based distributions.

## Features

### Core Capabilities
- **Device Management**: Automatic detection and connection via ADB/Fastboot
- **ROM Kitchen**: Workspace for ROM building, patching, and modification
- **Safety Systems**: TermiGuard policy engine with human approval gates
- **AI Assistant**: Integrated Google Gemini for guidance and automation
- **Terminal**: Full-featured terminal with Python backend integration
- **Backup & Restore**: ADB and TWRP backup support

### Safety Features
- **FSM State Machine**: Enforces safe operation sequence
- **Risk Classification**: READ_ONLY, MUTATE_LOCAL, DEVICE_MUTATE, FLASH
- **Human Approval Gates**: Required for FLASH operations
- **Policy Validation**: Deny-by-default with explicit approvals

## Installation

### Requirements
- MX Linux 23+ (or Debian 12+ / Ubuntu 22.04+)
- Node.js 20+ (for building from source)
- Python 3.11+
- Android device with USB debugging enabled

### Install from .deb Package

```bash
# Download the latest .deb release
wget https://github.com/android-crd/android-crd-desktop/releases/download/v2.0.0/android-crd_2.0.0_amd64.deb

# Install
sudo dpkg -i android-crd_2.0.0_amd64.deb
sudo apt-get install -f  # Install dependencies if needed

# Add your user to plugdev group for USB access
sudo usermod -aG plugdev $USER

# Log out and log back in for group changes to take effect
```

### Build from Source

```bash
# Clone the repository
git clone https://github.com/android-crd/android-crd-desktop.git
cd android-crd-desktop

# Install Node.js dependencies
npm install

# Install Python dependencies
pip3 install -r src/python/requirements.txt

# Build the application
npm run build

# Create .deb package
npm run dist:deb
```

## Usage

### Launching
- From application menu: Look for "Android-CRD" under Development
- From terminal: `android-crd`
- System tray icon for quick access

### Basic Workflow
1. **Connect Device**: Enable USB debugging on your Android device and connect via USB
2. **Verify Connection**: Check the Device Binding section in the Orchestrator tab
3. **Create Workspace**: Set up a working directory for your ROM project
4. **Build/Modify**: Use the ROM Kitchen for building or modifying ROMs
5. **Flash Safely**: All FLASH operations require explicit human approval

### Safety First
- Always backup your device before flashing
- Verify battery level is above 50%
- Follow the FSM state machine for safe operations
- Review and approve each FLASH operation

## Architecture

### Dual-Stack Design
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
│                     ↑                       │
│                     │ IPC                   │
│                     ↓                       │
│  ┌───────────────────────────────────────┐  │
│  │      React Renderer Process           │  │
│  │  • UI Components                      │  │
│  │  • Terminal (node-pty)                │  │
│  │  • AI Assistant                       │  │
│  │  • Workspace Manager                  │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

## Development

### Project Structure
```
android-crd-desktop/
├── src/
│   ├── main/           # Electron main process
│   ├── renderer/       # React frontend
│   ├── python/         # Python FastAPI backend
│   └── shared/         # Shared types and schemas
├── debian/             # Debian packaging files
├── resources/          # Icons, udev rules, etc.
└── scripts/            # Build and install scripts
```

### Development Mode

```bash
# Start development server
npm run dev

# This starts:
# - Vite dev server for renderer (port 3000)
# - Electron main process with hot reload
# - Python backend subprocess
```

### Running Tests

```bash
# Unit tests
npm run test:unit

# E2E tests
npm run test:e2e

# All tests
npm run test
```

## Troubleshooting

### USB Device Not Detected
```bash
# Check if device is connected
adb devices -l

# If not listed, check udev rules
ls -la /etc/udev/rules.d/51-android.rules

# Reload rules
sudo udevadm control --reload-rules
sudo udevadm trigger

# Verify user is in plugdev group
groups $USER
```

### Permission Denied Errors
Ensure your user is in the `plugdev` group and you've logged out/in:
```bash
sudo usermod -aG plugdev $USER
```

### Python Backend Won't Start
Check Python dependencies:
```bash
pip3 install -r src/python/requirements.txt
```

## Documentation

- [Migration Plan](MIGRATION_PLAN.md) - Detailed migration from Termux Edition
- [Quick Start](QUICK_START.md) - Quick reference for developers
- [API Documentation](docs/API.md) - Python API reference
- [Building Guide](docs/BUILD.md) - Detailed build instructions

## Safety & Security

- **TermiGuard**: Policy engine validating all execution plans
- **FSM Enforcement**: FLASH operations require explicit approval
- **Preflight Checks**: Battery level, partition map verification
- **Audit Logging**: All operations are logged for review

## Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

## License

SPDX-License-Identifier: Apache-2.0

See [LICENSE](LICENSE) for the full license text.

## Acknowledgments

- Original Termux Edition designed with Gemini on Google AI Studio
- Electron team for the desktop framework
- FastAPI team for the Python backend framework
- Android Open Source Project for platform tools

---

**Note**: This is a powerful tool for Android development. Always backup your data before performing flash operations. The developers are not responsible for bricked devices.
