import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        hub: resolve(import.meta.dirname, 'index.html'),
        sneaker: resolve(import.meta.dirname, 'sneaker.html'),
        dashboard: resolve(import.meta.dirname, 'dashboard.html'),
        photography: resolve(import.meta.dirname, 'photography.html'),
        watch: resolve(import.meta.dirname, 'watch.html'),
        festival: resolve(import.meta.dirname, 'festival.html'),
      },
    },
  },
});
