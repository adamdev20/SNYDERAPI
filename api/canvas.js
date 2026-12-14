module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  const text = url.searchParams.get('text') || 'SnyderAPI';
  const theme = url.searchParams.get('theme') || 'crimson';

  res.status(200).json({
    status: true,
    text,
    theme,
    width: 1200,
    height: 630,
    colors: theme === 'obsidian'
      ? ['#09090c', '#ef4444']
      : theme === 'ember'
      ? ['#1c1917', '#f97316']
      : ['#18090b', '#dc2626'],
    svg_preview: `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="315"><rect width="100%" height="100%" fill="#0c0c11"/><text x="40" y="160" fill="#ef4444" font-size="34" font-family="sans-serif" font-weight="700">${text}</text></svg>`
  });
};
