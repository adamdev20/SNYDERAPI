import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

function cloudflareFunctionsDevPlugin() {
  return {
    name: 'cloudflare-functions-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();

        try {
          const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
          const endpointName = parsedUrl.pathname.replace(/^\/api\/(v1\/)?/, '').replace(/\/+$/, '');
          if (!endpointName || endpointName.startsWith('_') || endpointName.includes('/')) {
            return next();
          }

          const fnFile = path.resolve(process.cwd(), 'functions', 'api', `${endpointName}.js`);
          if (!fs.existsSync(fnFile)) {
            res.statusCode = 404;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ status: false, error: `Endpoint /api/${endpointName} not found` }));
            return;
          }

          const modUrl = `${pathToFileURL(fnFile).href}?t=${Date.now()}`;
          const mod = await import(modUrl);
          const handler =
            (req.method === 'OPTIONS' && (mod.onRequestOptions || mod.onRequest)) ||
            (req.method === 'POST' && (mod.onRequestPost || mod.onRequest)) ||
            mod.onRequestGet ||
            mod.onRequest;

          if (!handler) {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ status: false, error: 'Method Not Allowed' }));
            return;
          }

          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) {
            if (typeof v === 'string') headers.set(k, v);
            else if (Array.isArray(v)) headers.set(k, v.join(', '));
          }

          const webReq = new Request(parsedUrl.toString(), {
            method: req.method || 'GET',
            headers
          });

          const webRes = await handler({
            request: webReq,
            env: process.env,
            params: {},
            waitUntil: () => {},
            next: () => new Response('Not Found', { status: 404 })
          });

          res.statusCode = webRes.status;
          webRes.headers.forEach((val, key) => res.setHeader(key, val));
          const bodyText = await webRes.text();
          res.end(bodyText);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ status: false, error: err.message }));
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), cloudflareFunctionsDevPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
