import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        hub: resolve(import.meta.dirname, 'index.html'),
        portfolio: resolve(import.meta.dirname, 'portfolio-v3.html'),
        sneaker: resolve(import.meta.dirname, 'sneaker-v3.html'),
        watch: resolve(import.meta.dirname, 'watch-v3.html'),
        fragrance: resolve(import.meta.dirname, 'oree-fragrance.html'),
        clothing: resolve(import.meta.dirname, 'kobo-atelier.html'),
        clothingV4: resolve(import.meta.dirname, 'kobo-atelier-v4.html'),
        clothingExp: resolve(import.meta.dirname, 'kobo-experimental.html'),
        clothingDirector: resolve(import.meta.dirname, 'kobo-director.html'),
        clothingTransitions: resolve(import.meta.dirname, 'kobo-transitions.html'),
      },
    },
  },
});
