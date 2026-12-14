import { Hono } from "hono";
import { API_REGISTRY } from "../../src/data/apiRegistry";
import { ok } from "../utils/response";

export const systemRoutes = new Hono();

systemRoutes.get("/health", (c) => {
  const cf = (c.req.raw as Request & { cf?: Record<string, unknown> }).cf;

  return ok(c, {
    service: "SnyderAPI Edge Gateway",
    version: "v1",
    runtime: "Cloudflare Workers + Hono",
    edge_colo: typeof cf?.colo === "string" ? cf.colo : "local-dev",
    total_endpoints: API_REGISTRY.length,
    timestamp: new Date().toISOString(),
  });
});

systemRoutes.get("/ip", (c) => {
  const cf = (c.req.raw as Request & { cf?: Record<string, unknown> }).cf;
  const ip =
    c.req.header("cf-connecting-ip") ||
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1";

  return ok(c, {
    service: "Client IP & Geo Inspector",
    ip,
    country: typeof cf?.country === "string" ? cf.country : "Unknown",
    city: typeof cf?.city === "string" ? cf.city : "Unknown",
    asn: cf?.asn ?? null,
    as_organization:
      typeof cf?.asOrganization === "string" ? cf.asOrganization : "Unknown",
    edge_colo: typeof cf?.colo === "string" ? cf.colo : "local-dev",
    user_agent: c.req.header("user-agent") || "Unknown",
  });
});
