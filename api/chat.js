module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  const url = new URL(req.url, `https://${req.headers.host || 'localhost'}`);
  const text = url.searchParams.get('text') || url.searchParams.get('prompt') || 'Hello';
  const lower = text.toLowerCase();

  let reply = `SnyderAI menerima pesanmu: "${text}". Semua sistem AI siap membantu project kamu!`;
  if (lower.includes('hello') || lower.includes('halo') || lower.includes('hi')) {
    reply = "Halo! Saya SnyderAI, asisten API kamu. Ada yang bisa dibantu hari ini?";
  } else if (lower.includes('harga') || lower.includes('pricing')) {
    reply = "SnyderAPI 100% gratis selamanya (Free Forever). Tanpa kartu kredit!";
  } else if (lower.includes('endpoint')) {
    reply = "Kamu bisa cek semua endpoint aktif di https://api.adamsnyder.my.id/endpoints.html";
  }

  res.status(200).json({
    status: true,
    model: "snyder-fast-v2",
    prompt: text,
    result: reply,
    latency_ms: Math.floor(Math.random() * 40) + 12
  });
};