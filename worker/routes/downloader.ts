import { Hono } from "hono";
import { ok, fail } from "../utils/response";

export interface DownloadOption {
  quality: string;
  format: string;
  type: "video" | "audio" | "image";
  url: string;
}

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

function detectPlatform(rawUrl: string): string {
  const lower = rawUrl.toLowerCase();
  if (lower.includes("tiktok.com")) return "tiktok";
  if (lower.includes("instagram.com")) return "instagram";
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) return "youtube";
  if (lower.includes("twitter.com") || lower.includes("x.com")) return "twitter";
  if (lower.includes("facebook.com") || lower.includes("fb.watch")) return "facebook";
  if (lower.includes("soundcloud.com")) return "soundcloud";
  if (lower.includes("reddit.com")) return "reddit";
  if (lower.includes("pinterest.com") || lower.includes("pin.it")) return "pinterest";
  return "web";
}

async function resolveTikTok(sourceUrl: string) {
  const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(sourceUrl)}&hd=1`;
  const res = await fetch(apiUrl, {
    headers: {
      Accept: "application/json",
      "User-Agent": USER_AGENT,
    },
  });

  if (!res.ok) {
    throw new Error(`TikWM upstream merespons status ${res.status}`);
  }

  const json = (await res.json()) as {
    code: number;
    msg?: string;
    data?: {
      id?: string;
      title?: string;
      cover?: string;
      duration?: number;
      play?: string;
      wmplay?: string;
      hdplay?: string;
      music?: string;
      images?: string[];
      play_count?: number;
      digg_count?: number;
      comment_count?: number;
      share_count?: number;
      author?: {
        nickname?: string;
        unique_id?: string;
        avatar?: string;
      };
    };
  };

  if (json.code !== 0 || !json.data) {
    throw new Error(json.msg || "Video TikTok tidak ditemukan atau akun privat.");
  }

  const d = json.data;
  const toAbs = (u?: string) => {
    if (!u) return "";
    return u.startsWith("http") ? u : `https://www.tikwm.com${u}`;
  };

  const downloads: DownloadOption[] = [];

  if (Array.isArray(d.images) && d.images.length > 0) {
    d.images.forEach((img, idx) => {
      downloads.push({
        quality: `Slide ${idx + 1}`,
        format: "jpg",
        type: "image",
        url: toAbs(img),
      });
    });
  } else {
    if (d.hdplay) {
      downloads.push({
        quality: "HD No Watermark",
        format: "mp4",
        type: "video",
        url: toAbs(d.hdplay),
      });
    }
    if (d.play) {
      downloads.push({
        quality: "SD No Watermark",
        format: "mp4",
        type: "video",
        url: toAbs(d.play),
      });
    }
    if (d.wmplay) {
      downloads.push({
        quality: "With Watermark",
        format: "mp4",
        type: "video",
        url: toAbs(d.wmplay),
      });
    }
  }

  if (d.music) {
    downloads.push({
      quality: "Original Audio",
      format: "mp3",
      type: "audio",
      url: toAbs(d.music),
    });
  }

  const username = d.author?.unique_id
    ? d.author.unique_id.startsWith("@")
      ? d.author.unique_id
      : `@${d.author.unique_id}`
    : "@unknown";

  const resolvedUrl =
    d.id && d.author?.unique_id
      ? `https://www.tiktok.com/${username}/video/${d.id}`
      : sourceUrl;

  return {
    service: "All In One Downloader",
    source_url: sourceUrl,
    resolved_url: resolvedUrl,
    platform: "tiktok",
    media_type: Array.isArray(d.images) && d.images.length > 0 ? "image" : "video",
    title: d.title ?? "",
    author: {
      name: d.author?.nickname ?? "Unknown",
      username,
      avatar: toAbs(d.author?.avatar),
    },
    thumbnail: toAbs(d.cover),
    duration: d.duration ?? 0,
    stats: {
      plays: d.play_count ?? 0,
      likes: d.digg_count ?? 0,
      comments: d.comment_count ?? 0,
      shares: d.share_count ?? 0,
    },
    downloads,
  };
}

const COBALT_NODES = [
  "https://api.cobalt.tools/",
  "https://cobalt-api.kwiatekmiki.com/",
  "https://cobalt.api.timelessnesses.me/",
];

async function resolveWithCobalt(
  sourceUrl: string,
  platform: string,
  audioOnly = false
) {
  let lastError = "Semua node resolver multi-platform sedang sibuk.";

  for (const node of COBALT_NODES) {
    try {
      const res = await fetch(node, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "User-Agent": USER_AGENT,
        },
        body: JSON.stringify({
          url: sourceUrl,
          downloadMode: audioOnly ? "audio" : "auto",
          audioFormat: "mp3",
          videoQuality: "1080",
        }),
      });

      if (!res.ok) {
        lastError = `Node ${new URL(node).hostname} merespons ${res.status}`;
        continue;
      }

      const data = (await res.json()) as {
        status?: string;
        url?: string;
        filename?: string;
        picker?: Array<{
          type?: string;
          url: string;
          thumb?: string;
        }>;
        audio?: string;
        error?: { code?: string };
      };

      if (data.status === "error") {
        lastError = data.error?.code || "Media gagal diekstrak dari platform sumber.";
        continue;
      }

      const downloads: DownloadOption[] = [];
      let thumbnail = "";

      if ((data.status === "tunnel" || data.status === "redirect") && data.url) {
        const isAudio = audioOnly || (data.filename ?? "").endsWith(".mp3");
        downloads.push({
          quality: isAudio ? "Audio MP3" : "Original Quality",
          format: isAudio ? "mp3" : "mp4",
          type: isAudio ? "audio" : "video",
          url: data.url,
        });
      } else if (data.status === "picker" && Array.isArray(data.picker)) {
        data.picker.forEach((item, idx) => {
          if (!thumbnail && item.thumb) thumbnail = item.thumb;
          const isPhoto = item.type === "photo";
          downloads.push({
            quality: isPhoto ? `Photo ${idx + 1}` : `Media ${idx + 1}`,
            format: isPhoto ? "jpg" : "mp4",
            type: isPhoto ? "image" : "video",
            url: item.url,
          });
        });

        if (data.audio) {
          downloads.push({
            quality: "Background Audio",
            format: "mp3",
            type: "audio",
            url: data.audio,
          });
        }
      }

      if (downloads.length > 0) {
        return {
          service: "All In One Downloader",
          source_url: sourceUrl,
          resolved_url: sourceUrl,
          platform,
          media_type: downloads[0].type,
          title: data.filename || `${platform.toUpperCase()} Media`,
          thumbnail,
          downloads,
        };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Network error pada resolver";
    }
  }

  throw new Error(lastError);
}

export const downloaderRoutes = new Hono();

downloaderRoutes.get("/aio", async (c) => {
  const rawUrl = c.req.query("url")?.trim();
  if (!rawUrl) {
    return fail(c, "Parameter query 'url' wajib diisi.", 400);
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return fail(c, "Format URL tidak valid.", 400);
  }

  const platform = detectPlatform(parsed.href);

  try {
    if (platform === "tiktok") {
      const data = await resolveTikTok(parsed.href);
      return ok(c, data);
    }

    const data = await resolveWithCobalt(parsed.href, platform, false);
    return ok(c, data);
  } catch (err) {
    return fail(
      c,
      err instanceof Error ? err.message : "Gagal memproses tautan media.",
      502,
      { platform, source_url: parsed.href }
    );
  }
});

downloaderRoutes.get("/tiktok", async (c) => {
  const rawUrl = c.req.query("url")?.trim();
  if (!rawUrl) {
    return fail(c, "Parameter query 'url' wajib diisi.", 400);
  }

  try {
    const parsed = new URL(rawUrl);
    if (detectPlatform(parsed.href) !== "tiktok") {
      return fail(c, "URL harus berasal dari domain TikTok.", 400);
    }
    const data = await resolveTikTok(parsed.href);
    return ok(c, data);
  } catch (err) {
    return fail(
      c,
      err instanceof Error ? err.message : "Gagal mengekstrak video TikTok.",
      502
    );
  }
});

downloaderRoutes.get("/youtube", async (c) => {
  const rawUrl = c.req.query("url")?.trim();
  const mode = c.req.query("mode")?.toLowerCase() === "audio" ? "audio" : "video";

  if (!rawUrl) {
    return fail(c, "Parameter query 'url' wajib diisi.", 400);
  }

  try {
    const parsed = new URL(rawUrl);
    if (detectPlatform(parsed.href) !== "youtube") {
      return fail(c, "URL harus berasal dari youtube.com atau youtu.be.", 400);
    }
    const data = await resolveWithCobalt(parsed.href, "youtube", mode === "audio");
    return ok(c, data);
  } catch (err) {
    return fail(
      c,
      err instanceof Error ? err.message : "Gagal mengekstrak stream YouTube.",
      502
    );
  }
});

downloaderRoutes.get("/proxy", async (c) => {
  const target = c.req.query("url")?.trim();
  const filename =
    c.req.query("filename")?.trim() || `snyderapi-${Date.now()}.mp4`;

  if (!target) {
    return fail(c, "Parameter 'url' wajib diisi.", 400);
  }

  try {
    const parsedTarget = new URL(target);
    const upstream = await fetch(parsedTarget.href, {
      headers: {
        "User-Agent": USER_AGENT,
        Referer: `${parsedTarget.origin}/`,
      },
    });

    if (!upstream.ok || !upstream.body) {
      return fail(
        c,
        `Upstream media gagal diunduh (${upstream.status}).`,
        502
      );
    }

    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const headers = new Headers();
    headers.set(
      "Content-Type",
      upstream.headers.get("content-type") || "application/octet-stream"
    );
    headers.set("Content-Disposition", `attachment; filename="${safeName}"`);
    const contentLength = upstream.headers.get("content-length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }
    headers.set("Access-Control-Allow-Origin", "*");

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return fail(c, "Proxy gagal menghubungkan ke server media.", 502);
  }
});
