import { clipIdForAudioPath, isAudioClipId } from "./audio-clip-id";

type GrantCacheEntry = { url: string; exp: number };

const grantCache = new Map<string, GrantCacheEntry>();

async function toClipId(source: string): Promise<string> {
  if (isAudioClipId(source)) return source;
  if (source.startsWith("/audio/")) return clipIdForAudioPath(source);
  throw new Error("Noma’lum audio manbasi.");
}

export async function resolvePlayableAudioUrl(source: string): Promise<string> {
  if (source.startsWith("/api/audio/stream/") || source.startsWith("blob:")) return source;

  const clipId = await toClipId(source);
  const cached = grantCache.get(clipId);
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.exp - 15 > now) return cached.url;

  const response = await fetch("/api/audio/grant", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: clipId }),
  });
  if (!response.ok) throw new Error("Audio ochilmadi.");
  const grant = (await response.json()) as { url?: unknown; exp?: unknown };
  if (typeof grant.url !== "string" || typeof grant.exp !== "number") throw new Error("Audio ochilmadi.");
  grantCache.set(clipId, { url: grant.url, exp: grant.exp });
  return grant.url;
}
