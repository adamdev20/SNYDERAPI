module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, "https://" + (req.headers.host || "localhost"));
  const target = url.searchParams.get('url') || 'https://vt.tiktok.com/ZS2x9a9d';
  res.status(200).json({ status: true, platform: target.includes('tiktok') ? 'tiktok' : 'universal', source_url: target, resolution: "1080p HD" });
};