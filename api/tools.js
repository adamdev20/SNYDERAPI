const crypto = require('crypto');
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, "https://" + (req.headers.host || "localhost"));
  const action = url.searchParams.get('action') || 'uuid';
  const text = url.searchParams.get('text') || 'SnyderAPI';
  let result = {};
  if (action === 'sha256') result = { algorithm: 'SHA-256', input: text, hash: crypto.createHash('sha256').update(text).digest('hex') };
  else if (action === 'md5') result = { algorithm: 'MD5', input: text, hash: crypto.createHash('md5').update(text).digest('hex') };
  else if (action === 'base64') result = { action: 'base64', input: text, output: Buffer.from(text).toString('base64') };
  else if (action === 'ip') result = { ip: (req.headers['x-forwarded-for'] || '127.0.0.1').split(',')[0].trim(), region: req.headers['x-vercel-ip-country'] || 'ID' };
  else result = { uuid: crypto.randomUUID(), version: 4 };
  res.status(200).json({ status: true, tool: action, result: result });
};