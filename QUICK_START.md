# Quick Start Guide for Gemini 3.1 Pro

## Input Context Summary

You are migrating an **ACRD (Android Custom ROM Developer)** application from Termux (Android) to a full Linux Desktop application for MX Linux.

### What Exists (Source)
A working monorepo with:
1. **React + TypeScript frontend** (`apps/web/`) - Express server with Socket.io, Vite build
2. **Python FastAPI backend** (`apps/agent/`) - CLI tool with 16+ commands for Android operations
3. **Shared schemas** (`packages/schemas/`) - Zod schemas for Plan, DeviceProfile, ToolDefinition
4. **Safety systems** - TermiGuard policy engine, FSM state machine
5. **Magisk module** - For Android distribution (NOT needed for Linux)

### What to Build (Target)
A packaged `.deb` application with:
1. **Electron** main process managing windows and Python subprocess
2. **React renderer** - Ported from existing web UI
3. **Python backend** - Ported FastAPI running as subprocess
4. **Debian packaging** - .deb file installable on MX Linux

---

## Implementation Order

### Step 1: Project Setup
```bash
# Create Electron project with TypeScript
npm init -y
npm install electron typescript vite @vitejs/plugin-react react react-dom
npm install -D @types/node @types/react @types/react-dom

# Set up folder structure as defined in MIGRATION_PLAN.md Section 5
```

### Step 2: Port Python Backend
1. Copy `apps/agent/main.py` → `src/python/agent/main.py`
2. Refactor into modules:
   - `src/python/agent/api/routes/` - HTTP endpoints
   - `src/python/agent/core/` - Device manager, TermiGuard, FSM
3. Ensure it starts as a standalone server on a dynamic port

### Step 3: Port React Frontend
1. Copy `apps/web/src/` → `src/renderer/`
2. Remove Express server code (Electron provides the window)
3. Replace `fetch('/api/...')` calls with Electron IPC
4. Replace WebSocket terminal with `node-pty` + `xterm.js`

### Step 4: Electron Main Process
1. Create `src/main/index.ts`:
   - Create BrowserWindow with preload script
   - Start Python subprocess
   - Set up IPC handlers for renderer ↔ Python communication

### Step 5: Packaging
1. Configure `electron-builder.json` for Linux
2. Create `debian/` packaging files
3. Build with: `electron-builder --linux deb`

---

## Key Code Patterns

### Electron ↔ Python Communication
```typescript
// src/main/python-bridge.ts
import { spawn } from 'child_process';

class PythonBridge {
  private process: any;
  
  async start() {
    this.process = spawn('python3', ['-m', 'agent'], {
      cwd: path.join(__dirname, '../python'),
      env: { ...process.env, PYTHONPATH: path.join(__dirname, '../python') }
    });
    
    // Wait for "Uvicorn running" in stdout
    await this.waitForReady();
  }
  
  async call(method: string, params: any) {
    // HTTP call to localhost Python server
    return fetch(`http://localhost:5000/api/${method}`, {
      method: 'POST',
      body: JSON.stringify(params)
    });
  }
}
```

### IPC Handler Setup
```typescript
// src/main/ipc-handlers.ts
import { ipcMain } from 'electron';
import { pythonBridge } from './python-bridge';

ipcMain.handle('python:call', async (event, method, params) => {
  return pythonBridge.call(method, params);
});

ipcMain.handle('device:list', async () => {
  // Call adb directly or through Python
  return execSync('adb devices -l').toString();
});
```

### Renderer IPC Call
```typescript
// src/renderer/hooks/useDevice.ts
export async function listDevices() {
  return window.electron.ipcRenderer.invoke('device:list');
}

// In component
const devices = await listDevices();
```

### Preload Script (Security Bridge)
```typescript
// src/main/preload.ts
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  ipcRenderer: {
    invoke: (channel: string, ...args: any[]) => ipcRenderer.invoke(channel, ...args),
    on: (channel: string, callback: Function) => ipcRenderer.on(channel, callback)
  }
});
```

---

## Critical Migration Notes

### 1. Path Changes
| Termux Path | Linux Path |
|-------------|------------|
| `/data/data/com.termux/files/home/` | `process.env.HOME` |
| `/sdcard/` | `/media/$USER/` or xdg-user-dirs |
| Termux-specific storage | XDG directories |

### 2. Permission Model
- **Termux:** Root via `su` binary
- **Linux:** Use `pkexec` for elevated operations, run main app as user

### 3. ADB/Fastboot
- **Termux:** Bundled or via package
- **Linux:** System package `android-tools-adb`, `android-tools-fastboot`

### 4. USB Access
- Must install udev rules for Android devices
- User must be in `plugdev` group

---

## Testing Checklist

- [ ] App launches on MX Linux
- [ ] Python backend starts successfully
- [ ] ADB devices are detected
- [ ] ROM kitchen UI loads
- [ ] Terminal works (node-pty)
- [ ] Plan validation works
- [ ] Flash operations require approval
- [ ] .deb package installs cleanly
- [ ] Desktop shortcut appears in menu
- [ ] USB device permissions work after udev setup

---

## Dependencies to Install on MX Linux

```bash
# For development
sudo apt update
sudo apt install nodejs npm python3 python3-pip python3-venv
sudo apt install android-tools-adb android-tools-fastboot

# For runtime
sudo apt install libusb-1.0-0 libgtk-3-0 libnotify4 libnss3

# Build tools
sudo apt install dpkg-dev debhelper
```

---

## Reference Files

Source files to port:
- `apps/web/src/App.tsx` - Main UI
- `apps/web/src/components/*.tsx` - All UI components
- `apps/web/src/schemas/index.ts` - Zod schemas
- `apps/agent/main.py` - Python CLI and server
- `packages/schemas/index.ts` - TypeScript schemas

Target structure:
- `src/main/` - Electron main process
- `src/renderer/` - React app
- `src/python/` - Python backend
- `debian/` - Package metadata

See `MIGRATION_PLAN.md` for complete details.
