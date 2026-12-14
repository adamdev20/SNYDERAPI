const crypto = require('crypto');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  let len = parseInt(url.searchParams.get('length') || '24', 10);
  if (isNaN(len) || len < 4) len = 4;
  if (len > 128) len = 128;

  res.status(200).json({
    status: true,
    length: len,
    result: crypto.randomBytes(Math.ceil(len / 2)).toString('hex').slice(0, len)
  });
};
