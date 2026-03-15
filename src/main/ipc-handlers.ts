/**
 * IPC Handlers
 * 
 * Sets up all IPC (Inter-Process Communication) handlers for the main process.
 * These handlers allow the renderer process to communicate with the main process
 * and indirectly with the Python backend.
 */

import { ipcMain, dialog, shell, app } from 'electron';
import { PythonBridge } from './python-bridge';
import { exec, execSync } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

export function setupIpcHandlers(pythonBridge: PythonBridge): void {
  
  // ========== Python Backend IPC ==========
  
  ipcMain.handle('python:call', async (event, method: string, params: any) => {
    try {
      return await pythonBridge.call(method, params);
    } catch (error) {
      console.error(`[IPC] python:call error: ${method}`, error);
      throw error;
    }
  });

  ipcMain.handle('python:health', async () => {
    try {
      return await pythonBridge.healthCheck();
    } catch (error) {
      return { status: 'error', error: error.message };
    }
  });

  // Forward Python output to renderer
  pythonBridge.on('stdout', (data: string) => {
    if (global.mainWindow) {
      global.mainWindow.webContents.send('python:output', data);
    }
  });

  pythonBridge.on('stderr', (data: string) => {
    if (global.mainWindow) {
      global.mainWindow.webContents.send('python:error', data);
    }
  });

  // ========== Device Management IPC ==========

  ipcMain.handle('device:list', async () => {
    try {
      const { stdout } = await execAsync('adb devices -l');
      return parseAdbDevices(stdout);
    } catch (error) {
      console.error('[IPC] device:list error:', error);
      return [];
    }
  });

  ipcMain.handle('device:connect', async (event, host: string, port: number = 5555) => {
    try {
      const { stdout } = await execAsync(`adb connect ${host}:${port}`);
      return { success: true, output: stdout };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('device:disconnect', async (event, host?: string) => {
    try {
      const cmd = host ? `adb disconnect ${host}` : 'adb disconnect';
      const { stdout } = await execAsync(cmd);
      return { success: true, output: stdout };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // ========== ADB/Fastboot IPC ==========

  ipcMain.handle('adb:command', async (event, command: string, args: string[] = []) => {
    try {
      const cmd = `adb ${command} ${args.join(' ')}`;
      const { stdout, stderr } = await execAsync(cmd, { timeout: 30000 });
      return { success: true, stdout, stderr };
    } catch (error) {
      return { success: false, error: error.message, stderr: error.stderr };
    }
  });

  ipcMain.handle('fastboot:command', async (event, command: string, args: string[] = []) => {
    try {
      const cmd = `fastboot ${command} ${args.join(' ')}`;
      const { stdout, stderr } = await execAsync(cmd, { timeout: 60000 });
      return { success: true, stdout, stderr };
    } catch (error) {
      return { success: false, error: error.message, stderr: error.stderr };
    }
  });

  // ========== File Dialog IPC ==========

  ipcMain.handle('dialog:openFile', async (event, options: any) => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      ...options
    });
    return result;
  });

  ipcMain.handle('dialog:openDirectory', async (event, options: any) => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      ...options
    });
    return result;
  });

  ipcMain.handle('dialog:saveFile', async (event, options: any) => {
    const result = await dialog.showSaveDialog(options);
    return result;
  });

  // ========== Shell/External IPC ==========

  ipcMain.handle('shell:openExternal', async (event, url: string) => {
    await shell.openExternal(url);
  });

  ipcMain.handle('shell:openPath', async (event, fullPath: string) => {
    await shell.openPath(fullPath);
  });

  ipcMain.handle('shell:showItemInFolder', async (event, fullPath: string) => {
    shell.showItemInFolder(fullPath);
  });

  // ========== App Info IPC ==========

  ipcMain.handle('app:getVersion', () => {
    return app.getVersion();
  });

  ipcMain.handle('app:getPath', (event, name: string) => {
    return app.getPath(name as any);
  });

  // ========== Workspace/File Operations IPC ==========

  ipcMain.handle('workspace:getDefaultPath', () => {
    return path.join(app.getPath('home'), 'Android-CRD-Workspace');
  });

  ipcMain.handle('workspace:ensureExists', async (event, workspacePath: string) => {
    try {
      if (!fs.existsSync(workspacePath)) {
        fs.mkdirSync(workspacePath, { recursive: true });
      }
      return { success: true, path: workspacePath };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('file:exists', (event, filePath: string) => {
    return fs.existsSync(filePath);
  });

  ipcMain.handle('file:stat', (event, filePath: string) => {
    try {
      const stats = fs.statSync(filePath);
      return {
        exists: true,
        isFile: stats.isFile(),
        isDirectory: stats.isDirectory(),
        size: stats.size,
        mtime: stats.mtime,
        birthtime: stats.birthtime
      };
    } catch (error) {
      return { exists: false };
    }
  });
}

/**
 * Parse ADB devices output
 */
function parseAdbDevices(output: string): Array<{
  serial: string;
  state: string;
  product?: string;
  model?: string;
  device?: string;
  transport_id?: string;
}> {
  const lines = output.trim().split('\n');
  const devices: any[] = [];

  // Skip header line if present
  const startIndex = lines[0]?.includes('List of devices') ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Parse: serial state product:xxx model:yyy device:zzz transport_id:nn
    const parts = line.split(/\s+/);
    const serial = parts[0];
    const state = parts[1];
    
    const device: any = { serial, state };

    // Parse key:value pairs
    for (let j = 2; j < parts.length; j++) {
      const kv = parts[j].split(':');
      if (kv.length === 2) {
        device[kv[0]] = kv[1];
      }
    }

    devices.push(device);
  }

  return devices;
}

// Extend global for mainWindow reference
declare global {
  var mainWindow: any;
}
