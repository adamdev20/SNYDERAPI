module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  const target = url.searchParams.get('url') || 'https://example.com/media';

  res.status(200).json({
    status: true,
    platform: target.includes('tiktok') ? 'tiktok' : target.includes('instagram') ? 'instagram' : 'universal',
    source_url: target,
    metadata: {
      title: "SnyderAPI Media Item",
      resolution: "1080p HD",
      size_mb: 4.2
    },
    download_url: "https://api.adamsnyder.my.id/dl?token=snyd_" + Math.random().toString(36).substring(2, 10)
  });
};