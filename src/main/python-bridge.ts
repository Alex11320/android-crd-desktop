/**
 * Python Bridge
 * 
 * Manages the Python FastAPI backend as a subprocess.
 * Handles starting, stopping, and communicating with the Python backend.
 */

import { spawn, ChildProcess } from 'child_process';
import { app } from 'electron';
import path from 'path';
import fs from 'fs';
import { EventEmitter } from 'events';

interface PythonBridgeOptions {
  port?: number;
  host?: string;
  pythonPath?: string;
  debug?: boolean;
}

export class PythonBridge extends EventEmitter {
  private process: ChildProcess | null = null;
  private port: number;
  private host: string;
  private pythonPath: string;
  private debug: boolean;
  private ready: boolean = false;
  private stdoutBuffer: string = '';

  constructor(options: PythonBridgeOptions = {}) {
    super();
    this.port = options.port || 0; // 0 = let Python choose
    this.host = options.host || '127.0.0.1';
    this.pythonPath = options.pythonPath || 'python3';
    this.debug = options.debug !== undefined ? options.debug : process.env.NODE_ENV === 'development';
  }

  /**
   * Start the Python backend subprocess
   */
  async start(): Promise<void> {
    if (this.process) {
      throw new Error('Python backend is already running');
    }

    const isDev = process.env.NODE_ENV === 'development';
    
    // Determine Python module path
    let pythonModulePath: string;
    if (isDev) {
      pythonModulePath = path.join(__dirname, '../../src/python');
    } else {
      // In production, the python folder is copied to the resources directory
      // via electron-builder's extraResources configuration
      pythonModulePath = path.join(process.resourcesPath, 'python');
      
      // Fallback for some build configurations where it might be relative to app path
      if (!fs.existsSync(pythonModulePath)) {
        pythonModulePath = path.join(app.getAppPath(), 'dist/python');
      }
    }

    // Detect virtual environment
    let pythonExe = this.pythonPath;
    
    // Check for venv in the module path (typical for local setup/dev)
    const venvBinPath = process.platform === 'win32' ? 'venv/Scripts/python.exe' : 'venv/bin/python3';
    const venvPath = path.join(pythonModulePath, venvBinPath);
    
    if (fs.existsSync(venvPath)) {
      pythonExe = venvPath;
      if (this.debug) {
        console.log('[PythonBridge] Using virtual environment:', venvPath);
      }
    }

    const args = [
      '-m', 'agent.main',
      '--host', this.host,
      '--port', this.port.toString(),
      '--log-level', this.debug ? 'debug' : 'info'
    ];

    if (this.debug) {
      console.log('[PythonBridge] Starting Python with exe:', pythonExe);
      console.log('[PythonBridge] Starting Python with args:', args);
      console.log('[PythonBridge] Python module path:', pythonModulePath);
    }

    this.process = spawn(pythonExe, args, {
      cwd: pythonModulePath,
      env: {
        ...process.env,
        PYTHONPATH: pythonModulePath,
        PYTHONUNBUFFERED: '1',
        ACRD_DATA_DIR: app.getPath('userData'),
        ACRD_LOG_DIR: path.join(app.getPath('logs'))
      },
      detached: false
    });

    // Set up output handlers
    this.process.stdout?.on('data', (data: Buffer) => {
      const output = data.toString();
      this.stdoutBuffer += output;
      
      if (this.debug) {
        console.log('[Python]', output.trim());
      }

      // Check for ready signal
      if (output.includes('Uvicorn running') || output.includes('Application startup complete')) {
        if (this.debug) {
          console.log('[PythonBridge] Ready signal detected');
        }
        this.ready = true;
        this.emit('ready');
      }

      this.emit('stdout', output);
    });

    this.process.stderr?.on('data', (data: Buffer) => {
      const output = data.toString();
      console.error('[Python ERROR]', output.trim());
      
      // Check for ready signal in stderr too
      if (output.includes('Uvicorn running') || output.includes('Application startup complete')) {
        if (this.debug) {
          console.log('[PythonBridge] Ready signal detected');
        }
        this.ready = true;
        this.emit('ready');
      }
      
      this.emit('stderr', output);
    });

    this.process.on('error', (error) => {
      console.error('[PythonBridge] Process error:', error);
      this.emit('error', error);
    });

    this.process.on('exit', (code, signal) => {
      console.log(`[PythonBridge] Process exited with code ${code}, signal ${signal}`);
      this.ready = false;
      this.process = null;
      this.emit('exit', code, signal);
    });

    // Wait for Python to be ready
    await this.waitForReady();
  }

  /**
   * Wait for Python backend to be ready
   */
  private waitForReady(timeoutMs: number = 30000): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.ready) {
        resolve();
        return;
      }

      const timeout = setTimeout(() => {
        this.removeAllListeners('ready');
        reject(new Error(`Python backend failed to start within ${timeoutMs}ms`));
      }, timeoutMs);

      this.once('ready', () => {
        clearTimeout(timeout);
        resolve();
      });

      this.once('exit', (code) => {
        clearTimeout(timeout);
        reject(new Error(`Python backend exited with code ${code} before ready`));
      });
    });
  }

  /**
   * Stop the Python backend
   */
  async stop(): Promise<void> {
    if (!this.process) {
      return;
    }

    return new Promise((resolve) => {
      if (!this.process) {
        resolve();
        return;
      }

      // Try graceful shutdown first
      this.process.kill('SIGTERM');

      // Force kill after timeout
      const forceKillTimeout = setTimeout(() => {
        if (this.process) {
          console.warn('[PythonBridge] Force killing Python process');
          this.process.kill('SIGKILL');
        }
      }, 5000);

      this.process.on('exit', () => {
        clearTimeout(forceKillTimeout);
        resolve();
      });
    });
  }

  /**
   * Check if Python backend is running
   */
  isRunning(): boolean {
    return this.process !== null && !this.process.killed;
  }

  /**
   * Check if Python backend is ready to accept requests
   */
  isReady(): boolean {
    return this.ready;
  }

  /**
   * Get the API base URL
   */
  getApiUrl(): string {
    return `http://${this.host}:${this.port}`;
  }

  /**
   * Make an HTTP call to the Python backend
   */
  async call(method: string, params: any = {}): Promise<any> {
    if (!this.ready) {
      throw new Error('Python backend is not ready');
    }

    const url = `${this.getApiUrl()}/api/${method}`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(params)
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error(`[PythonBridge] API call failed: ${method}`, error);
      throw error;
    }
  }

  /**
   * Check Python backend health
   */
  async healthCheck(): Promise<{ status: string }> {
    const url = `${this.getApiUrl()}/health`;
    const response = await fetch(url);
    return response.json();
  }
}
