import { Hono } from "hono";
import { cors } from "hono/cors";
import { downloaderRoutes } from "./routes/downloader";
import { aiRoutes } from "./routes/ai";
import { toolsRoutes } from "./routes/tools";
import { systemRoutes } from "./routes/system";
import { API_REGISTRY } from "../src/data/apiRegistry";

interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

const app = new Hono<{ Bindings: Env }>();

// Global CORS untuk semua endpoint API publik
app.use(
  "*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

// Metadata katalog endpoint via JSON
app.get("/v1", (c) => {
  return c.json({
    status: true,
    service: "SnyderAPI Public Edge Gateway",
    version: "v1",
    endpoints: API_REGISTRY.map(({ id, category, method, path, title, description }) => ({
      id,
      category,
      method,
      path,
      title,
      description,
    })),
  });
});

// Mount modular routes (/v1/*)
app.route("/v1/downloader", downloaderRoutes);
app.route("/v1/ai", aiRoutes);
app.route("/v1/tools", toolsRoutes);
app.route("/v1", systemRoutes);

// Backwards-compatible aliases (/api/*)
app.route("/api/downloader", downloaderRoutes);
app.route("/api", systemRoutes);

// 404 JSON untuk path API yang tidak terdaftar
app.all("/v1/*", (c) => {
  return c.json(
    {
      status: false,
      message: `Endpoint '${c.req.path}' tidak ditemukan. Cek daftar rute di GET /v1.`,
    },
    404
  );
});

app.all("/api/*", (c) => {
  return c.json(
    {
      status: false,
      message: `Endpoint '${c.req.path}' tidak ditemukan.`,
    },
    404
  );
});

app.onError((err, c) => {
  return c.json(
    {
      status: false,
      message: err.message || "Internal Edge Server Error",
    },
    500
  );
});

// Fallback ke React SPA Static Assets untuk semua route frontend
app.all("*", (c) => {
  return c.env.ASSETS.fetch(c.req.raw);
});

export default app;
