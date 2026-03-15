/**
 * Preload Script
 * 
 * This script runs in the renderer process before the web page loads.
 * It safely exposes a limited set of Node.js/Electron APIs to the renderer
 * via the contextBridge.
 */

import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // IPC Communication
  ipcRenderer: {
    /**
     * Invoke a handler on the main process and wait for a response
     */
    invoke: (channel: string, ...args: any[]): Promise<any> => {
      // Whitelist channels for security
      const validChannels = [
        'python:call',
        'python:health',
        'device:list',
        'device:connect',
        'device:disconnect',
        'adb:command',
        'fastboot:command',
        'dialog:openFile',
        'dialog:saveFile',
        'dialog:openDirectory',
        'shell:openExternal',
        'app:getVersion',
        'app:getPath',
        'update:check',
        'update:install'
      ];
      if (validChannels.includes(channel)) {
        return ipcRenderer.invoke(channel, ...args);
      }
      throw new Error(`Invalid IPC channel: ${channel}`);
    },

    /**
     * Listen for messages from the main process
     */
    on: (channel: string, callback: (event: IpcRendererEvent, ...args: any[]) => void) => {
      const validChannels = [
        'device:connected',
        'device:disconnected',
        'python:output',
        'python:error',
        'python:exit',
        'update:available',
        'update:progress',
        'update:downloaded'
      ];
      if (validChannels.includes(channel)) {
        ipcRenderer.on(channel, callback);
      }
    },

    /**
     * Remove event listener
     */
    removeListener: (channel: string, callback: (event: IpcRendererEvent, ...args: any[]) => void) => {
      ipcRenderer.removeListener(channel, callback);
    },

    /**
     * Remove all listeners for a channel
     */
    removeAllListeners: (channel: string) => {
      ipcRenderer.removeAllListeners(channel);
    }
  },

  // Platform information
  platform: process.platform,
  
  // Environment
  env: {
    NODE_ENV: process.env.NODE_ENV || 'production',
    DEBUG: process.env.DEBUG === 'true'
  }
});

// TypeScript type declaration for the exposed API
declare global {
  interface Window {
    electron: {
      ipcRenderer: {
        invoke: (channel: string, ...args: any[]) => Promise<any>;
        on: (channel: string, callback: (event: IpcRendererEvent, ...args: any[]) => void) => void;
        removeListener: (channel: string, callback: (event: IpcRendererEvent, ...args: any[]) => void) => void;
        removeAllListeners: (channel: string) => void;
      };
      platform: string;
      env: {
        NODE_ENV: string;
        DEBUG: boolean;
      };
    };
  }
}

export {};
