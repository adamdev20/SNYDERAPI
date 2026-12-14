export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const url = new URL(req.url, `https://${req.headers.host}`);
  const path = url.pathname.replace(/^\/api/, '');
  if (path.startsWith('/ai/chatgpt')) {
    const text = url.searchParams.get('text') || 'Hello';
    return res.status(200).json({ status: true, result: `Hello! How can I help you today? (Echo: ${text})` });
  }
  if (path.startsWith('/tools/')) {
    return res.status(200).json({ status: true, tool: path, message: "Tool executed successfully on Edge." });
  }
  return res.status(404).json({ status: false, error: "Endpoint not found" });
}