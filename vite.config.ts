import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';

function copyManifest() {
  return {
    name: 'copy-manifest',
    writeBundle() {
      const source = path.resolve(__dirname, 'manifest.json');
      const target = path.resolve(__dirname, 'dist', 'manifest.json');
      fs.copyFileSync(source, target);
      // copy icons folder if present
      const iconsSrc = path.resolve(__dirname, 'icons');
      const iconsDest = path.resolve(__dirname, 'dist', 'icons');
      if (fs.existsSync(iconsSrc)) {
        try {
          if (fs.cpSync) {
            fs.cpSync(iconsSrc, iconsDest, { recursive: true });
          } else {
            // fallback: copy files one by one
            fs.mkdirSync(iconsDest, { recursive: true });
            const files = fs.readdirSync(iconsSrc);
            files.forEach((f) => fs.copyFileSync(path.join(iconsSrc, f), path.join(iconsDest, f)));
          }
          // ensure PNG fallbacks exist (1x1 transparent PNG)
          const tinyPngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAAWgmWQ0AAAAASUVORK5CYII=';
          const pngNames = ['icon-16.png', 'icon-48.png', 'icon-128.png'];
          pngNames.forEach((n) => {
            const p = path.join(iconsDest, n);
            try {
              fs.writeFileSync(p, Buffer.from(tinyPngBase64, 'base64'));
            } catch (e) {
              // ignore write errors
            }
          });
        } catch (e) {
          console.warn('Failed to copy icons', e);
        }
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), copyManifest()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        popup: path.resolve(__dirname, 'popup.html'),
        report: path.resolve(__dirname, 'report.html'),
        background: path.resolve(__dirname, 'src/background/service-worker.ts'),
        contentScript: path.resolve(__dirname, 'src/content/content-script.ts')
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    }
  }
});
