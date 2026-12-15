import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { API_ROUTES } from './functions/api/index.js';
import { jsonResponse, errorResponse, methodNotAllowedResponse, optionsResponse } from './functions/api/_utils.js';
import { getApiSlug, resolveApiHandler } from './functions/api/_router.js';

async function readIncomingBody(req) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(String(req.method || 'GET').toUpperCase())) {
    return undefined;
  }

  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  if (!chunks.length) return undefined;
  return Buffer.concat(chunks);
}

function cloudflareFunctionsDevPlugin() {
  return {
    name: 'cloudflare-functions-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();

        let parsedUrl;
        try {
          parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        } catch {
          return next();
        }

        const endpointName = getApiSlug(parsedUrl.pathname);
        if (endpointName === null) return next();

        try {
          if (!endpointName) {
            if (String(req.method || 'GET').toUpperCase() === 'OPTIONS') {
              const response = optionsResponse();
              res.statusCode = response.status;
              response.headers.forEach((value, key) => res.setHeader(key, value));
              res.end();
              return;
            }
            if (String(req.method || 'GET').toUpperCase() !== 'GET') {
              const response = methodNotAllowedResponse('Method tidak didukung pada /api', 'GET, OPTIONS');
              res.statusCode = response.status;
              response.headers.forEach((value, key) => res.setHeader(key, value));
              res.end(await response.text());
              return;
            }
            const response = jsonResponse({
              status: true,
              service: 'SnyderAPI',
              version: '2.0.0',
              endpoints: Object.keys(API_ROUTES).map((key) => `/api/${key}`)
            });
            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            res.end(await response.text());
            return;
          }

          const mod = API_ROUTES[endpointName];
          if (!mod) {
            const response = errorResponse(`Endpoint /api/${endpointName} tidak ditemukan`, 404, {
              available_endpoints: Object.keys(API_ROUTES).map((key) => `/api/${key}`)
            });
            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            res.end(await response.text());
            return;
          }

          const method = String(req.method || 'GET').toUpperCase();
          const handler = resolveApiHandler(mod, method);
          if (!handler) {
            const response = methodNotAllowedResponse(
              `Method ${method} tidak didukung pada /api/${endpointName}`,
              'GET, POST, OPTIONS'
            );
            res.statusCode = response.status;
            response.headers.forEach((value, key) => res.setHeader(key, value));
            res.end(await response.text());
            return;
          }

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(key, value);
            else if (Array.isArray(value)) headers.set(key, value.join(', '));
          }

          const body = await readIncomingBody(req);
          const requestInit = { method, headers };
          if (body !== undefined) requestInit.body = body;
          const webRequest = new Request(parsedUrl.toString(), requestInit);

          const response = await handler({
            request: webRequest,
            env: process.env,
            params: {},
            waitUntil: () => {},
            next: () => new Response('Not Found', { status: 404 })
          });

          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (error) {
          console.error(`[SnyderAPI dev] ${req.method} ${parsedUrl.pathname} failed`, error);
          const response = errorResponse('Internal Server Error', 500);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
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
