import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {defineConfig} from 'vite';

const STATIC_DIRS = ['css', 'js', 'images', 'games'];
const STATIC_ROOT_FILES = [
  'manifest.webmanifest',
  'sw.js',
  'robots.txt',
  'sitemap.xml',
  'ads.txt',
  'CNAME',
  '.nojekyll',
  '_headers',
];

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies the static EthioSync multi-page HTML/CSS/JS/PWA assets and any
      // src/assets into dist/ so both Vite preview and static hosting work identically.
      {
        name: 'copy-static-ethiosync-site',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }

          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          for (const dirName of STATIC_DIRS) {
            const srcDir = path.resolve(__dirname, dirName);
            if (fs.existsSync(srcDir)) {
              fs.cpSync(srcDir, path.resolve(distDir, dirName), {recursive: true, force: true});
            }
          }

          for (const fileName of STATIC_ROOT_FILES) {
            const srcFile = path.resolve(__dirname, fileName);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, path.resolve(distDir, fileName));
            }
          }

          for (const entry of fs.readdirSync(__dirname, {withFileTypes: true})) {
            if (entry.isFile() && entry.name.endsWith('.html')) {
              fs.copyFileSync(
                path.resolve(__dirname, entry.name),
                path.resolve(distDir, entry.name),
              );
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
