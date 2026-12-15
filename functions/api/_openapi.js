import { API_VERSION, SERVICE_NAME, DOMAIN } from './_config.js';

const SCHEMA_TYPE = { string: 'string', url: 'string', enum: 'string', number: 'number' };

function paramToOpenApi(name, spec) {
  const schema = { type: SCHEMA_TYPE[spec.type || 'string'] || 'string' };
  if (spec.type === 'url') schema.format = 'uri';
  if (spec.type === 'enum') schema.enum = spec.options;
  if (spec.default !== undefined) schema.default = spec.default;
  if (spec.min !== undefined) schema.minimum = spec.min;
  if (spec.max !== undefined) schema.maximum = spec.max;
  if (spec.maxLength !== undefined) schema.maxLength = spec.maxLength;
  return { name, in: 'query', required: Boolean(spec.required), description: spec.helper, schema };
}

/** Bangun dokumen OpenAPI 3.0 otomatis dari `meta` tiap route. */
export function buildOpenApi(routes) {
  const paths = {};
  for (const [slug, mod] of Object.entries(routes)) {
    const m = mod.meta;
    if (!m) continue;
    const op = {
      summary: m.name,
      description: m.description,
      tags: [m.category],
      parameters: Object.entries(m.params).map(([n, s]) => paramToOpenApi(n, s)),
      responses: {
        200: { description: 'Sukses (status:true)' },
        400: { description: 'Parameter tidak valid' },
        429: { description: 'Rate limit terlampaui' }
      },
      'x-rate-limit': m.rateLimit
    };
    const item = {};
    for (const method of m.methods) item[method.toLowerCase()] = op;
    paths[`/api/${slug}`] = item;
  }
  return {
    openapi: '3.0.3',
    info: { title: SERVICE_NAME, version: API_VERSION, description: 'REST API publik tanpa API key.' },
    servers: [{ url: `https://${DOMAIN}` }],
    paths
  };
}
