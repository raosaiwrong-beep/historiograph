import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** Some hosts take a literal U+FFFD in a page for a damaged file, so scripts carry it as an escape. */
const escapeReplacementCharacter = (): Plugin => ({
  name: 'escape-replacement-character',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      for (const file of Object.values(bundle)) if (file.type === 'asset' && file.fileName.endsWith('.html')) file.source = String(file.source).replaceAll('\uFFFD', '\\uFFFD');
    },
  },
});

// Two builds come from the same source:
//   vite build                    -> dist/            code-split, for static hosting
//   vite build --mode standalone  -> dist-standalone/ one self-contained HTML file
export default defineConfig(({ mode }) => {
  const standalone = mode === 'standalone';
  return {
    base: './',
    plugins: [react(), ...(standalone ? [viteSingleFile({ removeViteModuleLoader: true }), escapeReplacementCharacter()] : [])],
    build: {
      outDir: standalone ? 'dist-standalone' : 'dist',
      target: 'es2022',
      chunkSizeWarningLimit: 1600,
      assetsInlineLimit: standalone ? 100_000_000 : 0,
    },
    // Browsers refuse module workers on pages opened from disk, so the single file uses a classic one.
    worker: { format: standalone ? 'iife' : 'es' },
    define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '1.0.0') },
    test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
  };
});
