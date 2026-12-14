import { Hono } from "hono";
import { ok, fail } from "../utils/response";

export const aiRoutes = new Hono();

async function generateChatCompletion(prompt: string, systemPrompt: string) {
  const res = await fetch("https://text.pollinations.ai/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      model: "openai",
      private: true,
    }),
  });

  if (!res.ok) {
    throw new Error(`AI upstream merespons status ${res.status}`);
  }

  return (await res.text()).trim();
}

aiRoutes.get("/chat", async (c) => {
  const prompt = c.req.query("prompt")?.trim();
  const system =
    c.req.query("system")?.trim() ||
    "You are SnyderAI, a concise and helpful technical assistant.";

  if (!prompt) {
    return fail(c, "Parameter query 'prompt' wajib diisi.", 400);
  }

  try {
    const reply = await generateChatCompletion(prompt, system);
    return ok(c, {
      service: "SnyderAI Public Chat",
      prompt,
      reply,
    });
  } catch (err) {
    return fail(
      c,
      err instanceof Error ? err.message : "Gagal memproses permintaan AI.",
      502
    );
  }
});

aiRoutes.post("/chat", async (c) => {
  try {
    const body = (await c.req.json()) as { prompt?: string; system?: string };
    const prompt = body.prompt?.trim();
    const system =
      body.system?.trim() ||
      "You are SnyderAI, a concise and helpful technical assistant.";

    if (!prompt) {
      return fail(c, "Field JSON 'prompt' wajib diisi.", 400);
    }

    const reply = await generateChatCompletion(prompt, system);
    return ok(c, {
      service: "SnyderAI Public Chat",
      prompt,
      reply,
    });
  } catch (err) {
    return fail(
      c,
      err instanceof Error ? err.message : "Body JSON tidak valid atau AI gagal.",
      400
    );
  }
});

aiRoutes.get("/image", async (c) => {
  const prompt = c.req.query("prompt")?.trim();
  if (!prompt) {
    return fail(c, "Parameter query 'prompt' wajib diisi.", 400);
  }

  const rawWidth = Number(c.req.query("width") || 1024);
  const rawHeight = Number(c.req.query("height") || 1024);
  const width = Math.min(1440, Math.max(256, Number.isFinite(rawWidth) ? rawWidth : 1024));
  const height = Math.min(1440, Math.max(256, Number.isFinite(rawHeight) ? rawHeight : 1024));
  const seed = Math.floor(Math.random() * 1_000_000);

  const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
    prompt
  )}?width=${width}&height=${height}&seed=${seed}&nologo=true&model=flux`;

  return ok(c, {
    service: "SnyderAI Image Generator",
    prompt,
    width,
    height,
    seed,
    image_url: imageUrl,
  });
});
