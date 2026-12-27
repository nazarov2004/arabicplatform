const AUDIO_PATH_PREFIX = "/audio/";
const CLIP_ID_PATTERN = /^a_[a-f0-9]{20}$/;

export function isAudioClipId(value: string): boolean {
  return CLIP_ID_PATTERN.test(value);
}

export function normalizeAudioPath(audioPath: string): string {
  const decoded = decodeURIComponent(audioPath.trim()).replace(/\\/g, "/");
  if (decoded.startsWith(AUDIO_PATH_PREFIX)) return decoded;
  if (decoded.startsWith("audio/")) return `/${decoded}`;
  return `${AUDIO_PATH_PREFIX}${decoded.replace(/^\/+/, "")}`;
}

export function clipIdFromHashHex(hashHex: string): string {
  return `a_${hashHex.slice(0, 20)}`;
}

export async function clipIdForAudioPath(audioPath: string): Promise<string> {
  const normalized = normalizeAudioPath(audioPath);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normalized));
  const hashHex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return clipIdFromHashHex(hashHex);
}
