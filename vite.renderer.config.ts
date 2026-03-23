import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  root: path.join(__dirname, 'src/renderer'),
  base: './',
  build: {
    outDir: path.join(__dirname, 'dist/renderer'),
    emptyOutDir: true,
    sourcemap: true,
    minify: process.env.NODE_ENV === 'production'
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.join(__dirname, 'src/renderer'),
      '@shared': path.join(__dirname, 'src/shared')
    }
  },
  css: {
    postcss: {
      plugins: [require('@tailwindcss/postcss'), require('autoprefixer')]
    }
  },
  server: {
    port: 3000
  }
});
