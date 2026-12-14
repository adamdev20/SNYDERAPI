module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, "https://" + (req.headers.host || "localhost"));
  const text = url.searchParams.get('text') || 'SnyderAPI';
  const theme = url.searchParams.get('theme') || 'crimson';
  res.status(200).json({ status: true, text: text, theme: theme, width: 1200, height: 630 });
};