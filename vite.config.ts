import { defineConfig, type PluginOption } from 'vite';
import react from '@vitejs/plugin-react';
import viteCompression from 'vite-plugin-compression';

const COMPRESS_FILTER = /\.(js|mjs|json|css|html|svg|txt)$/i;

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  appType: 'mpa',
  plugins: [
    react(),
    viteCompression({
      algorithm: 'brotliCompress',
      ext: '.br',
      filter: COMPRESS_FILTER,
      threshold: 0,
      deleteOriginFile: false,
    }) as PluginOption,
  ],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    modulePreload: false,
  },
  worker: {
    format: 'es',
  },
});
