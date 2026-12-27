import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        hub: resolve(import.meta.dirname, 'index.html'),
        portfolio: resolve(import.meta.dirname, 'portfolio-v2.html'),
        sneaker: resolve(import.meta.dirname, 'sneaker-v2.html'),
        watch: resolve(import.meta.dirname, 'watch-v2.html'),
      },
    },
  },
});
