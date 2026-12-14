import { jsonResponse, optionsResponse } from './_utils.js';

const BOOT_TIME = Date.now();

export const onRequestOptions = () => optionsResponse();

export const onRequestGet = () => {
  return jsonResponse({
    status: true,
    service: 'SnyderAPI',
    domain: 'api.adamsnyder.my.id',
    version: '2.0.0',
    timestamp: new Date().toISOString(),
    uptime_seconds: Math.round((Date.now() - BOOT_TIME) / 1000),
    runtime: 'Cloudflare Pages Functions',
    operational: true
  });
};
