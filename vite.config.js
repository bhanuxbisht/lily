import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Serves root `/assets` and `/shaders` directly in dev and copies `/assets`
 * into `dist/assets` on production build so the user can drop photos/audio/media
 * into `/assets` without touching Vite config or build code.
 */
function rootAssetsPlugin() {
  const rootDir = process.cwd();
  const assetsDir = path.join(rootDir, 'assets');

  const mimeMap = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.m4a': 'audio/mp4',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf',
    '.glsl': 'text/plain',
    '.md': 'text/markdown',
  };

  return {
    name: 'root-assets-plugin',
    configureServer(server) {
      server.middlewares.use('/assets', (req, res, next) => {
        const cleanUrl = (req.url || '/').split('?')[0];
        const filePath = path.join(assetsDir, cleanUrl);
        if (filePath.startsWith(assetsDir) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          const ext = path.extname(filePath).toLowerCase();
          const stat = fs.statSync(filePath);
          const total = stat.size;
          const contentType = mimeMap[ext] || 'application/octet-stream';
          const range = req.headers.range;

          res.setHeader('Content-Type', contentType);
          res.setHeader('Accept-Ranges', 'bytes');

          if (range) {
            const match = /bytes=(\d*)-(\d*)/.exec(range);
            const start = match && match[1] ? parseInt(match[1], 10) : 0;
            const end = match && match[2] ? Math.min(total - 1, parseInt(match[2], 10)) : total - 1;
            if (start >= total || start > end) {
              res.statusCode = 416;
              res.setHeader('Content-Range', `bytes */${total}`);
              res.end();
              return;
            }
            res.statusCode = 206;
            res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
            res.setHeader('Content-Length', String(end - start + 1));
            if (req.method === 'HEAD') {
              res.end();
              return;
            }
            fs.createReadStream(filePath, { start, end }).pipe(res);
            return;
          }

          res.setHeader('Content-Length', String(total));
          if (req.method === 'HEAD') {
            res.end();
            return;
          }
          fs.createReadStream(filePath).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      const distAssets = path.join(rootDir, 'dist', 'assets');
      if (fs.existsSync(assetsDir)) {
        fs.cpSync(assetsDir, distAssets, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [rootAssetsPlugin()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
  },
});
