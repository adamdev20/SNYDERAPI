import { Hono } from "hono";
import { ok, fail } from "../utils/response";

// Pure TypeScript MD5 implementation for Web/Workers runtime
function md5(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const padLen = (((bytes.length + 8) >> 6) + 1) << 6;
  const buf = new Uint8Array(padLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, bitLen >>> 0, true);
  view.setUint32(padLen - 4, Math.floor(bitLen / 0x100000000), true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = Array.from({ length: 64 }, (_, i) =>
    Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0
  );

  for (let offset = 0; offset < padLen; offset += 64) {
    const M = new Uint32Array(16);
    for (let j = 0; j < 16; j++) {
      M[j] = view.getUint32(offset + j * 4, true);
    }

    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;

    for (let i = 0; i < 64; i++) {
      let F = 0;
      let g = 0;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }

      const temp = D;
      D = C;
      C = B;
      const x = (A + F + K[i] + M[g]) >>> 0;
      B = (B + ((x << s[i]) | (x >>> (32 - s[i])))) >>> 0;
      A = temp;
    }

    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new DataView(new ArrayBuffer(16));
  out.setUint32(0, a0, true);
  out.setUint32(4, b0, true);
  out.setUint32(8, c0, true);
  out.setUint32(12, d0, true);
  return Array.from(new Uint8Array(out.buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function digestHex(
  algorithm: "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512",
  text: string
): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const toolsRoutes = new Hono();

toolsRoutes.get("/hash", async (c) => {
  const text = c.req.query("text");
  if (text === undefined || text === "") {
    return fail(c, "Parameter query 'text' wajib diisi.", 400);
  }

  const [sha1, sha256, sha384, sha512] = await Promise.all([
    digestHex("SHA-1", text),
    digestHex("SHA-256", text),
    digestHex("SHA-384", text),
    digestHex("SHA-512", text),
  ]);

  return ok(c, {
    service: "Cryptographic Hash Generator",
    input_length: text.length,
    hashes: {
      md5: md5(text),
      sha1,
      sha256,
      sha384,
      sha512,
    },
  });
});

toolsRoutes.get("/base64", (c) => {
  const text = c.req.query("text");
  const mode = (c.req.query("mode") || "encode").toLowerCase();

  if (text === undefined || text === "") {
    return fail(c, "Parameter query 'text' wajib diisi.", 400);
  }

  try {
    if (mode === "decode") {
      const binary = atob(text);
      const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
      const decoded = new TextDecoder().decode(bytes);
      return ok(c, {
        service: "Base64 UTF-8 Codec",
        mode: "decode",
        input: text,
        output: decoded,
      });
    }

    const bytes = new TextEncoder().encode(text);
    let binary = "";
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    const encoded = btoa(binary);
    return ok(c, {
      service: "Base64 UTF-8 Codec",
      mode: "encode",
      input: text,
      output: encoded,
    });
  } catch {
    return fail(c, "Input Base64 tidak valid untuk di-decode.", 400);
  }
});

toolsRoutes.get("/uuid", (c) => {
  const rawCount = Number(c.req.query("count") || 1);
  const count = Math.min(25, Math.max(1, Number.isFinite(rawCount) ? Math.floor(rawCount) : 1));

  const uuids = Array.from({ length: count }, () => crypto.randomUUID());
  const randomBytes = new Uint8Array(24);
  crypto.getRandomValues(randomBytes);
  const apiKeySample =
    "sk_snyder_" +
    Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

  return ok(c, {
    service: "UUID v4 & Token Generator",
    count,
    uuids,
    sample_token: apiKeySample,
  });
});

toolsRoutes.get("/qr", (c) => {
  const data = c.req.query("data")?.trim();
  if (!data) {
    return fail(c, "Parameter query 'data' wajib diisi.", 400);
  }

  const rawSize = Number(c.req.query("size") || 300);
  const size = Math.min(1000, Math.max(100, Number.isFinite(rawSize) ? Math.floor(rawSize) : 300));

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(
    data
  )}`;

  return ok(c, {
    service: "QR Code Generator",
    data,
    size: `${size}x${size}`,
    image_url: qrImageUrl,
  });
});
