import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getAvailableGlbFiles() {
  const modelsDir = path.resolve(__dirname, 'public', 'models');
  try {
    if (!fs.existsSync(modelsDir)) return [];
    return fs
      .readdirSync(modelsDir)
      .filter((name) => name.toLowerCase().endsWith('.glb'))
      .sort();
  } catch {
    return [];
  }
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/car-hub/' : '/',
  plugins: [react()],
  define: {
    __AVAILABLE_GLB_FILES__: JSON.stringify(getAvailableGlbFiles())
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
});
