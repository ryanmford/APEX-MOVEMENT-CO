import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

function stripPlatformArtifactsPlugin(): Plugin {
  const cleanScratch = () => {
    for (const rel of ['public/assets/aistudio', 'dist/assets/aistudio', 'bun.lock', 'bun.lockb']) {
      try {
        fs.rmSync(path.resolve(import.meta.dirname, rel), { recursive: true, force: true });
      } catch {
        // Ignore cleanup errors on restricted filesystems
      }
    }
  };

  return {
    name: 'hq-strip-platform-artifacts',
    buildStart() {
      cleanScratch();
    },
    closeBundle() {
      cleanScratch();
    },
  };
}

export default defineConfig(({ command }) => {
  return {
    base: '/',
    plugins: [stripPlatformArtifactsPlugin(), react(), tailwindcss()],
    define:
      command === 'build'
        ? {
            'process.env.NODE_ENV': JSON.stringify('production'),
          }
        : undefined,
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalized = id.replace(/\\/g, '/');
            if (
              /\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(
                normalized,
              )
            ) {
              return 'react-vendor';
            }
            return undefined;
          },
        },
      },
    },
    test: {
      isolate: false,
    },
    server: {
      allowedHosts: true,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
