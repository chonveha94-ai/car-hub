import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MODELS_DIR = path.resolve(__dirname, 'public', 'models');

function getAvailableGlbFiles() {
  try {
    if (!fs.existsSync(MODELS_DIR)) return [];
    return fs
      .readdirSync(MODELS_DIR)
      .filter((name) => name.toLowerCase().endsWith('.glb'))
      .sort();
  } catch {
    return [];
  }
}

function watchPublicModelsPlugin() {
  return {
    name: 'carhub-watch-public-models',
    configureServer(server) {
      server.watcher.add(MODELS_DIR);
      const handleModelChange = (file) => {
        if (String(file).toLowerCase().endsWith('.glb')) {
          server.restart();
        }
      };
      server.watcher.on('add', handleModelChange);
      server.watcher.on('unlink', handleModelChange);
    }
  };
}

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/car-hub/' : '/',
  plugins: [react(), watchPublicModelsPlugin()],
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
