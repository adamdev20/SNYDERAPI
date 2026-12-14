const crypto = require('crypto');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  const action = url.searchParams.get('action') || 'uuid';
  const text = url.searchParams.get('text') || url.searchParams.get('input') || 'SnyderAPI';

  let result = {};
  if (action === 'sha256') {
    result = { algorithm: 'SHA-256', input: text, hash: crypto.createHash('sha256').update(text).digest('hex') };
  } else if (action === 'md5') {
    result = { algorithm: 'MD5', input: text, hash: crypto.createHash('md5').update(text).digest('hex') };
  } else if (action === 'base64') {
    result = { action: 'base64', input: text, output: Buffer.from(text).toString('base64') };
  } else if (action === 'ip') {
    const forwarded = req.headers['x-forwarded-for'];
    result = {
      ip: forwarded ? forwarded.split(',')[0] : '127.0.0.1',
      user_agent: req.headers['user-agent'] || 'unknown',
      region: req.headers['x-vercel-ip-country'] || 'ID'
    };
  } else if (action === 'uuid') {
    result = { uuid: crypto.randomUUID(), version: 4 };
  } else {
    result = { action, message: "Action didukung: sha256, md5, base64, ip, uuid", sample: crypto.randomUUID() };
  }

  res.status(200).json({ status: true, tool: action, result });
};