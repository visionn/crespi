import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Project site deployed at https://visionn.github.io/crespi/
  base: '/crespi/',
  assetsInclude: ['**/*.md'],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        // Single-page entry for the immersive home. Static SEO pages under
        // /monumenti/ are generated after the build by
        // scripts/generate-seo-pages.mjs.
        main: resolve(__dirname, 'index.html'),
      },
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
