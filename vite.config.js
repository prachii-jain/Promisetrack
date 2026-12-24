import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/Promisetrack/' : '/', // GitHub Pages path
  plugins: [react(), tailwindcss()],
}));
