import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '127.0.0.1', port: 5175, strictPort: true,
    fs: { deny: ['**/.reference/**', '**/reference/**', '**/.env*', '**/.git/**'] },
  },
  preview: { host: '127.0.0.1', port: 5175, strictPort: true },
  build: { sourcemap: false, assetsInlineLimit: 4096 },
});
