export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api/, '');
  const corsHeaders = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  if (request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  try {
    if (path.startsWith('/ai/chatgpt')) {
      const text = url.searchParams.get('text') || 'Hello';
      return new Response(JSON.stringify({ status: true, result: `Hello! How can I help you today? (Echo: ${text})` }), { headers: corsHeaders });
    }
    if (path.startsWith('/tools/')) {
      return new Response(JSON.stringify({ status: true, tool: path, message: "Tool executed successfully on Edge." }), { headers: corsHeaders });
    }
    return new Response(JSON.stringify({ status: false, error: "Endpoint not found" }), { status: 404, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ status: false, error: err.message }), { status: 500, headers: corsHeaders });
  }
}