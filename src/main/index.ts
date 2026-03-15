/**
 * Android-CRD Main Process
 * 
 * This is the Electron main process entry point.
 * Responsibilities:
 * 1. Create and manage application windows
 * 2. Start and manage Python backend subprocess
 * 3. Set up IPC handlers for renderer <-> Python communication
 * 4. Handle system tray integration
 * 5. Manage application lifecycle
 */

import { app, BrowserWindow, ipcMain, nativeImage, Tray, Menu, dialog, shell } from 'electron';
import path from 'path';
import { PythonBridge } from './python-bridge';
import { setupIpcHandlers } from './ipc-handlers';

// Enable hot reload in development
if (process.env.NODE_ENV === 'development') {
  require('electron-reload')(__dirname, {
    electron: path.join(__dirname, '..', 'node_modules', '.bin', 'electron'),
    hardResetMethod: 'exit'
  });
}

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let pythonBridge: PythonBridge | null = null;

/**
 * Create the main application window
 */
function createMainWindow(): BrowserWindow {
  const window = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    title: 'Android-CRD',
    icon: getAppIcon(),
    show: false, // Show when ready
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false // Required for node-pty in renderer
    },
    titleBarStyle: 'default',
    backgroundColor: '#0a0a0a'
  });

  // Load the renderer
  if (process.env.NODE_ENV === 'development') {
    window.loadURL('http://localhost:3000');
    window.webContents.openDevTools();
  } else {
    window.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  // Show window when ready to avoid flash
  window.once('ready-to-show', () => {
    window.show();
    window.focus();
  });

  // Handle window closed
  window.on('closed', () => {
    mainWindow = null;
  });

  // Open external links in system browser
  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  return window;
}

/**
 * Get the appropriate app icon
 */
function getAppIcon(): nativeImage {
  const iconPath = path.join(__dirname, '../assets/icons/icon.png');
  return nativeImage.createFromPath(iconPath);
}

/**
 * Create system tray icon and menu
 */
function createTray(): void {
  const iconPath = path.join(__dirname, '../assets/icons/tray.png');
  tray = new Tray(nativeImage.createFromPath(iconPath));
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Android-CRD',
      click: () => {
        if (mainWindow) {
          mainWindow.show();
          mainWindow.focus();
        } else {
          mainWindow = createMainWindow();
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Device Status',
      enabled: false,
      click: () => {}
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      }
    }
  ]);

  tray.setToolTip('Android-CRD');
  tray.setContextMenu(contextMenu);
  
  tray.on('click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
    } else {
      mainWindow = createMainWindow();
    }
  });
}

/**
 * Application initialization
 */
async function initializeApp(): Promise<void> {
  try {
    // Start Python backend
    pythonBridge = new PythonBridge();
    await pythonBridge.start();
    console.log('[Main] Python backend started');

    // Set up IPC handlers
    setupIpcHandlers(pythonBridge);

    // Create main window
    mainWindow = createMainWindow();

    // Create system tray
    createTray();

  } catch (error) {
    console.error('[Main] Failed to initialize app:', error);
    dialog.showErrorBox(
      'Initialization Error',
      `Failed to start Android-CRD: ${error.message}`
    );
    app.quit();
  }
}

/**
 * App event handlers
 */

// App ready
app.whenReady().then(initializeApp);

// Quit when all windows closed (except on macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Activate (macOS)
app.on('activate', () => {
  if (mainWindow === null) {
    mainWindow = createMainWindow();
  }
});

// Before quit - cleanup
app.on('before-quit', async () => {
  if (pythonBridge) {
    await pythonBridge.stop();
  }
});

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
    shell.openExternal(navigationUrl);
  });
});

// Handle certificate errors (for local development)
app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
  if (url.startsWith('https://localhost')) {
    event.preventDefault();
    callback(true);
  } else {
    callback(false);
  }
});
