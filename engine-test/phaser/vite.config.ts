import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths: the site is served from /spelling-game/phaser/.
  base: './',
  // Serve the shared files as-is, so both versions use the same files.
  publicDir: '../shared',
  build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
});
