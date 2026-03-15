# Migration Plan: ACRD Termux Edition → Android-CRD (custom-ROM-Developer) Linux Desktop App

> **Input for:** Gemini 3.1 Pro (Google AI Studio)  
> **Source:** ACRD Termux Edition (Android Custom ROM Developer Kitchen)  
> **Target:** Full Debian Package (.deb) for MX Linux (Debian-based)  
> **Date:** March 2026

---

## 1. Executive Summary

### Project Context
This is a migration task to transform the **ACRD (Android Custom ROM Developer)** application from a Termux-based Android environment to a fully packaged **Linux Desktop Application** for MX Linux (Debian-based distribution).

### Current State (Termux Edition)
- **Platform:** Android 15+ (SDK 35), rooted devices via Termux
- **Distribution:** Magisk module (acrd-termux.zip)
- **Architecture:** Dual-stack (TypeScript/React web UI + Python FastAPI agent)
- **Access Pattern:** Web UI at `http://localhost:3000`

### Target State (Linux Desktop)
- **Platform:** MX Linux (Debian 12+ / Ubuntu 22.04+ compatible)
- **Distribution:** Native `.deb` package with desktop integration
- **Architecture:** Electron-wrapped desktop app + Python backend
- **Access Pattern:** Native desktop application with system tray

---

## 2. Current Architecture Analysis

### 2.1 Monorepo Structure
```
android-crd-termux-edition/
├── apps/
│   ├── web/                    # React + Vite + Express server (Port 3000)
│   │   ├── src/
│   │   │   ├── App.tsx         # Main UI with FSM, Device Binding, TermiGuard
│   │   │   ├── components/     # KitchenWorkspace, Terminal, AIAssistant, etc.
│   │   │   ├── schemas/        # Zod schemas (Plan, DeviceProfile, ToolDefinition)
│   │   │   └── server/         # Express middleware, validation, utils
│   │   ├── server.ts           # Express + Vite + Socket.io server
│   │   └── package.json        # Node dependencies
│   └── agent/                  # Python FastAPI backend (Port 5000)
│       ├── main.py             # CLI + FastAPI server with 16+ commands
│       └── requirements.txt    # Python dependencies
├── packages/
│   └── schemas/                # Shared TypeScript schemas
├── magisk/                     # Magisk module files (NOT needed for Linux)
├── media_layout/               # exFAT directory template for offline persistence
├── docs/adr/                   # Architecture Decision Records
└── package.json                # Root workspace config
```

### 2.2 Core Components to Migrate

#### A. Web Orchestrator (`apps/web/`)
- **Framework:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS 4 + Lucide icons
- **State:** TanStack Query (React Query)
- **Server:** Express.js with Socket.io
- **AI Integration:** Google GenAI SDK (@google/genai)
- **Key UI Tabs:**
  - Orchestrator (FSM visualization, plan validation)
  - ROM Kitchen (workspace for ROM building)
  - Guide (documentation)
  - Terminal (WebSocket-based Python terminal)
  - AI Assistant (Gemini-powered chat)
  - Theme (color scheme selector)

#### B. Execution Agent (`apps/agent/`)
- **Framework:** Python 3.10+, FastAPI, Uvicorn
- **CLI Commands:**
  - `server` - Start FastAPI server
  - `build` - ROM compilation
  - `flash` - Partition flashing
  - `unpack` - Image extraction
  - `patch` - Magisk/kernel patching
  - `push-ota` - OTA deployment
  - `reboot` - Device reboot control
  - `manage-prop` - build.prop editing
  - `push-repo` - Artifact publishing
  - `backup-adb` / `backup-twrp` - Backup operations
  - `decompile` - APK decompilation
  - `reverse-engineer` - Analysis tools
  - `get-rom-info` - ROM metadata extraction
  - `execute-flash-script` - Custom script execution

#### C. Safety Systems
- **TermiGuard:** Policy engine with deny-by-default logic
- **FSM (Finite State Machine):** 9 states from INIT → DONE
- **Risk Classes:** READ_ONLY, MUTATE_LOCAL, DEVICE_MUTATE, FLASH
- **Human Approval Gates:** Required for FLASH operations

### 2.3 Dependencies to Analyze

#### Node.js Dependencies (`apps/web/package.json`)
```json
{
  "@google/genai": "^1.29.0",
  "@tailwindcss/vite": "^4.1.14",
  "@tanstack/react-query": "^5.90.21",
  "@vitejs/plugin-react": "^5.0.4",
  "axios": "^1.13.6",
  "better-sqlite3": "^12.4.1",
  "dotenv": "^17.2.3",
  "express": "^4.21.2",
  "lucide-react": "^0.546.0",
  "motion": "^12.23.24",
  "react": "^19.0.0",
  "react-dom": "^19.0.0",
  "vite": "^6.2.0",
  "zod": "^4.3.6",
  "socket.io": "^4.8.3"
}
```

#### Python Dependencies (`apps/agent/requirements.txt`)
```
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.2
python-multipart==0.0.6
requests==2.31.0
rich==13.7.0
google-generativeai==0.3.1
sqlalchemy==2.0.23
alembic==1.12.1
psutil==5.9.6
```

---

## 3. Target Platform Requirements (MX Linux)

### 3.1 System Requirements
- **OS:** MX Linux 23+ (Debian 12+ base)
- **Architecture:** amd64, arm64
- **Runtime Dependencies:**
  - Node.js 20+ (or bundled)
  - Python 3.11+
  - Android Platform Tools (adb, fastboot)
  - libusb-1.0-0 (for USB device access)
  - udev rules for Android devices

### 3.2 Desktop Integration Requirements
- `.desktop` file for application menu
- Icon set (scalable SVG + PNG sizes)
- System tray/indicator support
- MIME type associations (for .zip, .img files)
- PolicyKit rules for elevated operations

### 3.3 Security Considerations
- USB device access requires `plugdev` group membership
- Fastboot/ADB operations need proper udev rules
- Optional: pkexec for root operations (instead of full app as root)

---

## 4. Migration Strategy

### 4.1 Architecture Transformation

| Aspect | Termux Edition | Linux Desktop Edition |
|--------|----------------|----------------------|
| **Frontend Container** | Express + Vite dev server | Electron main process + renderer |
| **Backend** | Separate Python process (Port 5000) | Embedded Python via python-shell or separate process |
| **Communication** | HTTP + WebSocket (localhost) | IPC (Inter-Process Communication) |
| **Persistence** | exFAT media layout | XDG directories (~/.config, ~/.local/share) |
| **Distribution** | Magisk module | .deb package with apt repository |
| **Terminal** | WebSocket to Python process | node-pty + xterm.js in Electron |

### 4.2 Recommended Tech Stack for Linux

#### Option A: Electron + Embedded Python (Recommended)
- **Frontend:** Electron (bundles React app)
- **Backend:** Python FastAPI via `python-shell` or `child_process`
- **Communication:** Electron IPC + HTTP to localhost Python server
- **Pros:** Single package, familiar web tech, native APIs available
- **Cons:** Larger bundle size

#### Option B: Tauri + Rust Python Bindings
- **Frontend:** Tauri (lighter than Electron)
- **Backend:** PyO3 or rust-cpython for Python integration
- **Communication:** Tauri commands
- **Pros:** Smaller binary, better performance
- **Cons:** More complex Python integration

**Recommendation:** Use **Option A (Electron)** for faster migration and maintaining the existing web codebase.

---

## 5. New Project Structure

```
Android-CRD-(custom-ROM-Developer)/
├── src/
│   ├── main/                          # Electron main process
│   │   ├── index.ts                   # Main entry, window management
│   │   ├── python-bridge.ts           # Python process management
│   │   ├── ipc-handlers.ts            # IPC communication handlers
│   │   ├── menu.ts                    # Application menu
│   │   └── tray.ts                    # System tray integration
│   ├── renderer/                      # React frontend (ported from apps/web)
│   │   ├── App.tsx                    # Main React component
│   │   ├── components/                # All UI components
│   │   ├── hooks/                     # Custom React hooks
│   │   ├── stores/                    # State management (Zustand/Redux)
│   │   └── index.html
│   ├── python/                        # Python backend (ported from apps/agent)
│   │   ├── agent/
│   │   │   ├── __init__.py
│   │   │   ├── main.py                # FastAPI server entry
│   │   │   ├── cli.py                 # CLI commands
│   │   │   ├── api/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── routes/
│   │   │   │   │   ├── health.py
│   │   │   │   │   ├── tools.py
│   │   │   │   │   ├── device.py
│   │   │   │   │   └── flash.py
│   │   │   │   └── dependencies.py
│   │   │   ├── core/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── device_manager.py  # ADB/Fastboot wrapper
│   │   │   │   ├── termiguard.py      # Safety policy engine
│   │   │   │   ├── fsm.py             # State machine
│   │   │   │   └── workspace.py       # File operations
│   │   │   └── utils/
│   │   │       ├── __init__.py
│   │   │       ├── logger.py
│   │   │       └── validators.py
│   │   └── requirements.txt
│   ├── shared/                        # Shared types/schemas
│   │   ├── schemas.ts                 # TypeScript schemas (Zod)
│   │   └── types.d.ts
│   └── assets/
│       ├── icons/                     # App icons (16x16 to 512x512)
│       └── splash.html
├── scripts/
│   ├── build-deb.sh                   # Debian package builder
│   ├── setup-udev.sh                  # USB rules installer
│   └── postinst.sh                    # Post-installation script
├── debian/                            # Debian packaging files
│   ├── control
│   ├── changelog
│   ├── rules
│   ├── compat
│   ├── install
│   ├── android-crd.desktop
│   └── postinst
├── resources/
│   └── udev/
│       └── 51-android.rules           # Android device udev rules
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docs/
│   ├── BUILD.md
│   ├── INSTALL.md
│   └── API.md
├── electron-builder.json              # Electron packaging config
├── vite.renderer.config.ts            # Vite config for renderer
├── vite.main.config.ts                # Vite config for main
├── package.json                       # Node dependencies
├── tsconfig.json                      # TypeScript config
└── README.md
```

---

## 6. Implementation Phases

### Phase 1: Foundation (Week 1)
1. Set up Electron project structure with TypeScript
2. Configure Vite for both main and renderer processes
3. Port React components from `apps/web/src/` to `src/renderer/`
4. Set up IPC communication layer

### Phase 2: Python Backend Integration (Week 2)
1. Port Python code from `apps/agent/main.py` to `src/python/`
2. Refactor into modular structure (api/, core/, utils/)
3. Implement Python process manager in Electron main process
4. Set up HTTP communication between Electron and Python

### Phase 3: Hardware Integration (Week 3)
1. Implement device detection using `adb devices -l`
2. Create udev rules installer script
3. Add USB device monitoring (node-usb or udev monitoring)
4. Implement fastboot integration

### Phase 4: Native Features (Week 4)
1. System tray integration
2. Native file dialogs (Electron dialog API)
3. Native notifications
4. Auto-updater (electron-updater)

### Phase 5: Packaging (Week 5)
1. Configure electron-builder for Linux
2. Create debian/ packaging files
3. Build .deb package
4. Test installation on MX Linux

---

## 7. Key Implementation Details

### 7.1 Electron Main Process Architecture

```typescript
// src/main/index.ts - Key responsibilities:
// 1. Create main window with preload script
// 2. Start Python FastAPI subprocess
// 3. Set up IPC handlers for renderer <-> Python communication
// 4. Manage application lifecycle
// 5. System tray integration

// Python Bridge Pattern:
interface PythonBridge {
  start(): Promise<void>;
  stop(): Promise<void>;
  call(method: string, params: any): Promise<any>;
  onOutput(callback: (data: string) => void): void;
}
```

### 7.2 Python Backend Adaptations

Changes needed from Termux version:
1. **Remove Magisk-specific code**
2. **Update paths:** Use XDG directories instead of Termux paths
3. **ADB/Fastboot:** Use system-installed android-tools-adb/fastboot
4. **Permissions:** Use PolicyKit (pkexec) for operations requiring root
5. **Logging:** Log to ~/.local/share/android-crd/logs/

### 7.3 USB Device Access

```bash
# Install udev rules during package installation
sudo cp resources/udev/51-android.rules /etc/udev/rules.d/
sudo udevadm control --reload-rules
sudo udevadm trigger

# Add user to plugdev group
sudo usermod -aG plugdev $USER
```

### 7.4 Terminal Implementation

Replace WebSocket terminal with node-pty:
```typescript
// Use node-pty for real PTY in Electron
import * as pty from 'node-pty';

const ptyProcess = pty.spawn('python3', ['-m', 'acrd_agent'], {
  name: 'xterm-color',
  cols: 80,
  rows: 30,
  cwd: process.env.HOME,
  env: process.env
});
```

---

## 8. Dependencies Mapping

### 8.1 New Package.json (Electron App)

```json
{
  "name": "android-crd",
  "version": "2.0.0",
  "description": "Android Custom ROM Developer - Desktop Edition",
  "main": "dist/main/index.js",
  "scripts": {
    "dev": "npm-run-all -p dev:*",
    "dev:main": "vite build --config vite.main.config.ts --mode development && electron .",
    "dev:renderer": "vite --config vite.renderer.config.ts",
    "build": "npm-run-all build:main build:renderer",
    "build:main": "vite build --config vite.main.config.ts",
    "build:renderer": "vite build --config vite.renderer.config.ts",
    "dist": "electron-builder",
    "dist:linux": "electron-builder --linux",
    "dist:deb": "electron-builder --linux deb"
  },
  "dependencies": {
    "@google/genai": "^1.29.0",
    "@tanstack/react-query": "^5.90.21",
    "axios": "^1.13.6",
    "electron-store": "^8.1.0",
    "electron-updater": "^6.1.7",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "node-pty": "^1.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "socket.io-client": "^4.8.3",
    "xterm": "^5.3.0",
    "xterm-addon-fit": "^0.8.0",
    "zod": "^4.3.6",
    "zustand": "^4.4.7"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^5.0.4",
    "autoprefixer": "^10.4.21",
    "electron": "^30.0.0",
    "electron-builder": "^24.9.1",
    "npm-run-all": "^4.1.5",
    "postcss": "^8.4.32",
    "tailwindcss": "^4.1.14",
    "typescript": "^5.8.2",
    "vite": "^6.2.0"
  },
  "build": {
    "appId": "com.androidcrd.app",
    "productName": "Android-CRD",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*",
      "src/python/**/*",
      "resources/**/*"
    ],
    "linux": {
      "target": [
        {
          "target": "deb",
          "arch": ["x64", "arm64"]
        },
        {
          "target": "AppImage",
          "arch": ["x64", "arm64"]
        }
      ],
      "category": "Development",
      "icon": "build/icons",
      "desktop": {
        "Name": "Android-CRD",
        "Comment": "Android Custom ROM Developer Kitchen",
        "Categories": "Development;Utility;"
      }
    },
    "deb": {
      "depends": [
        "python3 (>= 3.11)",
        "python3-pip",
        "android-tools-adb",
        "android-tools-fastboot",
        "libusb-1.0-0"
      ],
      "afterInstall": "scripts/postinst.sh"
    }
  }
}
```

### 8.2 Python Dependencies (requirements.txt)

```
# Core framework
fastapi==0.104.1
uvicorn[standard]==0.24.0
pydantic==2.5.2
python-multipart==0.0.6

# Android tools integration
pyusb==1.2.1
libusb1==3.0.0

# AI integration
google-generativeai==0.3.1

# Utilities
requests==2.31.0
rich==13.7.0
psutil==5.9.6
pyserial==3.5

# Database (optional - for workspace metadata)
sqlalchemy==2.0.23
alembic==1.12.1

# Testing
pytest==7.4.3
pytest-asyncio==0.21.1
httpx==0.25.2
```

---

## 9. Debian Package Structure

### 9.1 debian/control

```
Package: android-crd
Version: 2.0.0-1
Section: devel
Priority: optional
Architecture: amd64 arm64
Depends: python3 (>= 3.11), python3-pip, android-tools-adb, android-tools-fastboot, 
         libusb-1.0-0, libgtk-3-0, libnotify4, libnss3, libxss1, xdg-utils,
         libatspi2.0-0, libuuid1, libsecret-1-0
Recommends: libappindicator3-1
Maintainer: Android-CRD Team <team@androidcrd.dev>
Description: Android Custom ROM Developer Kitchen
 Android-CRD is a standalone, portable, offline-first AI modding platform
 for Android device modification, rooting, and custom ROM development.
 It provides a desktop GUI for ADB, Fastboot, ROM building, and safety-guarded
 flashing operations.
```

### 9.2 debian/android-crd.desktop

```ini
[Desktop Entry]
Name=Android-CRD
Comment=Android Custom ROM Developer Kitchen
Exec=/usr/lib/android-crd/android-crd %U
Icon=android-crd
Type=Application
StartupNotify=true
Categories=Development;Utility;System;
MimeType=application/zip;application/x-android-package;
Keywords=android;rom;custom;adb;fastboot;flash;root;
```

---

## 10. Code Migration Checklist

### React Components (apps/web/src/ → src/renderer/)
- [ ] App.tsx - Main layout and tab navigation
- [ ] components/AIAssistant.tsx - Gemini AI chat
- [ ] components/KitchenWorkspace.tsx - ROM workspace
- [ ] components/KitchenGuide.tsx - Documentation viewer
- [ ] components/Terminal.tsx - Replace WebSocket with node-pty
- [ ] schemas/index.ts - Zod schemas
- [ ] server utilities - Adapt for Electron IPC

### Python Backend (apps/agent/ → src/python/)
- [ ] main.py - FastAPI app initialization
- [ ] cli.py - Command handlers
- [ ] API routes - Health, tools, device, flash endpoints
- [ ] Device manager - ADB/Fastboot wrapper
- [ ] TermiGuard policy engine
- [ ] FSM state machine

### New Electron-Specific Code
- [ ] Main process entry
- [ ] Python subprocess manager
- [ ] IPC handlers (renderer ↔ main ↔ Python)
- [ ] System tray menu
- [ ] Auto-updater
- [ ] Native file dialogs
- [ ] USB device monitoring

---

## 11. Testing Strategy

### 11.1 Unit Tests
- Python: pytest for API routes and core logic
- TypeScript: Jest for React components and utilities

### 11.2 Integration Tests
- ADB/Fastboot command execution
- Python bridge communication
- File operations in workspace

### 11.3 E2E Tests
- Playwright for Electron app automation
- Device connection scenarios
- Full ROM modification workflow

### 11.4 Device Testing Matrix
| Device | Android Version | Bootloader | Test Priority |
|--------|-----------------|------------|---------------|
| Google Pixel 6 | 14 | Unlocked | High |
| Google Pixel 7 | 14 | Unlocked | High |
| OnePlus 11 | 14 | Unlocked | Medium |
| Samsung Galaxy S23 | 14 | Locked | Low (ADB only) |

---

## 12. Documentation Requirements

### User Documentation
- [ ] INSTALL.md - Installation instructions for MX Linux
- [ ] USER_GUIDE.md - Feature walkthrough
- [ ] TROUBLESHOOTING.md - Common issues
- [ ] SECURITY.md - Safety features explanation

### Developer Documentation
- [ ] BUILD.md - Building from source
- [ ] ARCHITECTURE.md - System design
- [ ] API.md - Python API reference
- [ ] CONTRIBUTING.md - Contribution guidelines

---

## 13. Post-Migration Feature Roadmap

### v2.1 (Short term)
- [ ] OTA package creation wizard
- [ ] Backup/restore scheduler
- [ ] Integrated log viewer

### v2.2 (Medium term)
- [ ] Support for additional Linux distributions (Ubuntu, Fedora)
- [ ] Flatpak distribution
- [ ] Plugin system for custom tools

### v2.3 (Long term)
- [ ] Remote device management over network
- [ ] CI/CD integration for automated ROM builds
- [ ] Cloud workspace synchronization

---

## 14. Appendix: Schema Reference

### Plan Schema (acrd/v1)
```typescript
interface Plan {
  apiVersion: 'acrd/v1';
  kind: 'Plan';
  metadata: {
    id: string;
    name: string;
    description: string;
    createdAt: string;
    createdBy: string;
  };
  target: {
    deviceBinding: {
      bindingMode: 'serial' | 'model' | 'any';
      serial?: string;
    };
    workspacePolicy: {
      workspaceRoot: string;
      allowNetwork: boolean;
    };
  };
  risk: {
    classification: 'READ_ONLY' | 'MUTATE_LOCAL' | 'DEVICE_MUTATE' | 'FLASH';
    notes: string;
  };
  preflight: {
    checks: Array<{
      id: string;
      type: string;
      params?: Record<string, any>;
    }>;
  };
  approvals: {
    required: string[];
    granted?: string[];
  };
  steps: Array<{
    id: string;
    name: string;
    tool: string;
    riskClass: string;
    args: Record<string, any>;
    expects?: Record<string, any>;
    requiresApproval?: string[];
  }>;
}
```

### DeviceProfile Schema (acrd/v1)
```typescript
interface DeviceProfile {
  apiVersion: 'acrd/v1';
  kind: 'DeviceProfile';
  metadata: {
    capturedAt: string;
    source: 'adb' | 'fastboot' | 'manual';
    confidence: 'high' | 'medium' | 'low';
  };
  identity: {
    serial: string;
    oem: string;
    model: string;
    codename: string;
    product: string;
    buildFingerprint: string;
  };
  connection: {
    mode: 'adb' | 'fastboot' | 'recovery' | 'offline';
    transport: 'usb' | 'tcp';
  };
  boot: {
    abSlots: boolean;
    currentSlot?: 'a' | 'b';
    bootloaderUnlocked: boolean;
    fastbootdAvailable: boolean;
  };
  partitions: {
    dynamicPartitions: boolean;
    superPartition: boolean;
    knownPartitions: Array<{
      name: string;
      sizeBytes: number;
    }>;
  };
  security: {
    avbEnabled: boolean;
    dmVerityEnabled: boolean;
    rollbackProtection: 'enabled' | 'disabled';
  };
  telemetry: {
    batteryPercent: number;
    storageFreeBytes: number;
  };
  capabilities: {
    tier: 0 | 1 | 2 | 3;
    supportsFlashSafe: boolean;
    notes: string;
  };
}
```

### FSM States
```
INIT → BIND_DEVICE → PROBE → STAGE → MUTATE_LOCAL → 
FLASH_PREP → FLASHING → POST_VERIFY → DONE
```

---

## 15. Resources & References

### Source Code References
- Original Termux Edition: `/home/redrum/git/android-crd-termux-edition`
- React Frontend: `apps/web/src/`
- Python Backend: `apps/agent/main.py`
- Shared Schemas: `packages/schemas/index.ts`

### External References
- [Electron Documentation](https://www.electronjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Android Debug Bridge (ADB)](https://developer.android.com/studio/command-line/adb)
- [Debian Packaging Tutorial](https://www.debian.org/doc/manuals/packaging-tutorial/packaging-tutorial.en.pdf)
- [MX Linux Wiki](https://mxlinux.org/wiki/)

---

**End of Migration Plan**
