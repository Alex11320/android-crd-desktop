import { useEffect, useRef } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

declare global {
  interface Window {
    electron: any;
  }
}

export default function Terminal() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'JetBrains Mono, monospace',
      theme: {
        background: '#0a0a0a',
        foreground: '#d4d4d8',
        cursor: '#10b981',
      },
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalRef.current);
    fitAddon.fit();

    xtermRef.current = term;

    term.writeln('\x1b[1;32mConnected to ACRD Agent Server (Electron IPC)\x1b[0m');
    term.writeln('Waiting for Python output...');

    if (window.electron && window.electron.ipcRenderer) {
      window.electron.ipcRenderer.on('python:output', (event: any, data: string) => {
        term.write(data);
      });
      window.electron.ipcRenderer.on('python:error', (event: any, data: string) => {
        term.write('\x1b[31m' + data + '\x1b[0m');
      });
    }

    const handleResize = () => {
      fitAddon.fit();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (window.electron && window.electron.ipcRenderer) {
        window.electron.ipcRenderer.removeAllListeners('python:output');
        window.electron.ipcRenderer.removeAllListeners('python:error');
      }
      term.dispose();
    };
  }, []);

  return (
    <div className="h-[600px] bg-[#0a0a0a] rounded-2xl border border-white/5 overflow-hidden p-4">
      <div ref={terminalRef} className="h-full w-full" />
    </div>
  );
}
