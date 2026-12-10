import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_FRAME_ANCESTORS =
  "'self' https://orbita.jfcp.netlify.app https://aistudio.google.com https://makersuite.google.com";

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // Remove X-Frame-Options and set CSP frame-ancestors on all responses
  app.use((_req, res, next) => {
    const applyIframeHeaders = () => {
      res.removeHeader('X-Frame-Options');
      res.setHeader(
        'Content-Security-Policy',
        `frame-ancestors ${ALLOWED_FRAME_ANCESTORS};`
      );
    };

    applyIframeHeaders();

    const originalWriteHead = res.writeHead.bind(res);
    res.writeHead = ((...args: Parameters<typeof res.writeHead>) => {
      applyIframeHeaders();
      return originalWriteHead(...args);
    }) as typeof res.writeHead;

    next();
  });

  const distDir = path.resolve(__dirname, 'dist');
  const distIndexPath = path.join(distDir, 'index.html');
  const isProd =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' && fs.existsSync(distIndexPath));

  if (isProd && fs.existsSync(distIndexPath)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndexPath);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
