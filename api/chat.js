module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, "https://" + (req.headers.host || "localhost"));
  const text = url.searchParams.get('text') || url.searchParams.get('prompt') || 'Hello';
  const lower = text.toLowerCase();
  let reply = "SnyderAI menerima pesanmu: " + text;
  if (lower.includes('hello') || lower.includes('halo') || lower.includes('hi')) {
    reply = "Halo! Saya SnyderAI. Ada yang bisa dibantu?";
  } else if (lower.includes('gratis') || lower.includes('pricing')) {
    reply = "SnyderAPI 100% gratis selamanya. Tanpa API key dan tanpa kartu kredit.";
  }
  res.status(200).json({ status: true, model: "snyder-fast-v2", prompt: text, result: reply, latency_ms: 24 });
};