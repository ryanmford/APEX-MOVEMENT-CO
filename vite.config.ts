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
    apply: 'build',
    buildStart() {
      cleanScratch();
    },
    closeBundle() {
      cleanScratch();
    },
  };
}

const NO_WS_VITE_CLIENT_SHIM = `const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
`;

function disableHmrClientWsPlugin(): Plugin {
  return {
    name: 'hq-disable-hmr-ws',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url || '').split('?')[0];
        if (reqPath === '/@vite/client') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(NO_WS_VITE_CLIENT_SHIM);
          return;
        }
        next();
      });
    },
    transformIndexHtml(html) {
      return html.replace(/<script type="module" src="\/@vite\/client"><\/script>/g, '');
    },
  };
}

export default defineConfig(({ command }) => {
  const hmrDisabled = process.env.DISABLE_HMR === 'true';

  return {
    base: '/',
    plugins: [
      stripPlatformArtifactsPlugin(),
      react(),
      tailwindcss(),
      ...(hmrDisabled ? [disableHmrClientWsPlugin()] : []),
    ],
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
