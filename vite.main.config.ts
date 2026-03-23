import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: path.join(__dirname, 'src/main'),
  build: {
    outDir: path.join(__dirname, 'dist/main'),
    emptyOutDir: true,
    lib: {
      entry: path.join(__dirname, 'src/main/index.ts'),
      formats: ['cjs'],
      fileName: () => 'index.js'
    },
    rollupOptions: {
      external: [
        'electron',
        'electron/main',
        'electron/common',
        'node-pty',
        'path',
        'fs',
        'child_process',
        'util',
        'events',
        'os',
        'crypto',
        'stream',
        'buffer',
        'http',
        'https',
        'url',
        'net',
        'tty',
        'zlib'
      ]
    },
    sourcemap: true,
    minify: process.env.NODE_ENV === 'production',
    target: 'node20'
  },
  resolve: {
    alias: {
      '@': path.join(__dirname, 'src')
    }
  }
});
