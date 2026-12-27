import { createReadStream, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";

import { isAudioClipId } from "./audio-clip-id";
import { resolveAudioClipFile } from "./audio-clip-id.server";

const GRANT_TTL_SECONDS = 10 * 60;
const GRANT_LIMIT = 80;
const STREAM_LIMIT = 120;
const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

function readPackagedSigningSecret(): string | null {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve("media-signing-secret"),
    path.resolve(".vercel/output/functions/__server.func/media-signing-secret"),
    path.join(here, "media-signing-secret"),
    path.join(here, "..", "media-signing-secret"),
  ];
  for (const candidate of candidates) {
    try {
      const value = readFileSync(candidate, "utf8").trim();
      if (value) return value;
    } catch {
      // Try the next packaged secret location.
    }
  }
  return null;
}

function signingSecret(): string {
  const configured = process.env["MEDIA_SIGNING_SECRET"]?.trim();
  if (configured) return configured;
  const packaged = readPackagedSigningSecret();
  if (packaged) return packaged;
  if (process.env["VERCEL"]) {
    throw new Error("MEDIA_SIGNING_SECRET is required in production.");
  }
  return "local-dev-media-signing-secret";
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

function allow(bucket: string, limit: number): boolean {
  const now = Date.now();
  const recent = (hits.get(bucket) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= limit) {
    hits.set(bucket, recent);
    return false;
  }
  recent.push(now);
  hits.set(bucket, recent);
  return true;
}

function bytesToHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmacHex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return bytesToHex(signature);
}

function timingSafeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return mismatch === 0;
}

export function isSameOriginRequest(request: Request): boolean {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin) return origin === url.origin;
  const referer = request.headers.get("referer");
  if (!referer) return false;
  try {
    return new URL(referer).origin === url.origin;
  } catch {
    return false;
  }
}

export async function createAudioGrant(clipId: string): Promise<{ url: string; exp: number }> {
  const exp = Math.floor(Date.now() / 1000) + GRANT_TTL_SECONDS;
  const signature = await hmacHex(signingSecret(), `${clipId}.${exp}`);
  return {
    url: `/api/audio/stream/${clipId}?exp=${exp}&sig=${signature}`,
    exp,
  };
}

export async function verifyAudioGrant(clipId: string, expValue: string | null, signature: string | null): Promise<boolean> {
  if (!isAudioClipId(clipId) || !expValue || !signature) return false;
  const exp = Number(expValue);
  if (!Number.isInteger(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacHex(signingSecret(), `${clipId}.${exp}`);
  return timingSafeEqual(expected, signature);
}

export function assertGrantAllowed(request: Request): Response | null {
  if (!isSameOriginRequest(request)) {
    return new Response("Forbidden", { status: 403, headers: { "cache-control": "no-store" } });
  }
  if (!allow(`grant:${clientKey(request)}`, GRANT_LIMIT)) {
    return new Response("Too Many Requests", { status: 429, headers: { "cache-control": "no-store" } });
  }
  return null;
}

export function assertStreamAllowed(request: Request): Response | null {
  if (!allow(`stream:${clientKey(request)}`, STREAM_LIMIT)) {
    return new Response("Too Many Requests", { status: 429, headers: { "cache-control": "no-store" } });
  }
  return null;
}

function parseRange(rangeHeader: string | null, size: number): { start: number; end: number } | null {
  if (!rangeHeader) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
  if (!match) return null;
  const start = match[1] ? Number(match[1]) : 0;
  const end = match[2] ? Number(match[2]) : size - 1;
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end >= size || start > end) return null;
  return { start, end };
}

export function streamAudioClip(request: Request, clipId: string): Response {
  const filePath = resolveAudioClipFile(clipId);
  if (!filePath) return new Response("Not Found", { status: 404, headers: { "cache-control": "no-store" } });

  const size = statSync(filePath).size;
  const range = parseRange(request.headers.get("range"), size);
  const start = range?.start ?? 0;
  const end = range?.end ?? size - 1;
  const stream = createReadStream(filePath, { start, end });
  const headers = new Headers({
    "content-type": "audio/mpeg",
    "accept-ranges": "bytes",
    "cache-control": "private, max-age=60",
    "x-content-type-options": "nosniff",
    "content-length": String(end - start + 1),
  });
  if (range) headers.set("content-range", `bytes ${start}-${end}/${size}`);

  return new Response(Readable.toWeb(stream) as ReadableStream, {
    status: range ? 206 : 200,
    headers,
  });
}
