import { createHash } from "node:crypto";
import { readdirSync, statSync } from "node:fs";
import path from "node:path";

import { clipIdFromHashHex, normalizeAudioPath } from "./audio-clip-id";

const AUDIO_ROOT_CANDIDATES = [
  path.resolve("media/audio"),
  path.resolve(".vercel/output/functions/__server.func/media/audio"),
  path.resolve(".vercel/output/media/audio"),
];

let cachedRoot: string | null = null;
let cachedMap: Map<string, string> | null = null;

export function clipIdForAudioPathSync(audioPath: string): string {
  const normalized = normalizeAudioPath(audioPath);
  const hashHex = createHash("sha256").update(normalized).digest("hex");
  return clipIdFromHashHex(hashHex);
}

export function resolveAudioRoot(): string {
  if (cachedRoot) return cachedRoot;
  for (const candidate of AUDIO_ROOT_CANDIDATES) {
    try {
      if (statSync(candidate).isDirectory()) {
        cachedRoot = candidate;
        return candidate;
      }
    } catch {
      // Try the next packaged or local audio directory.
    }
  }
  throw new Error("Audio katalogi topilmadi.");
}

function walkMp3Files(directory: string, files: string[] = []): string[] {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walkMp3Files(fullPath, files);
      continue;
    }
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".mp3")) files.push(fullPath);
  }
  return files;
}

export function getAudioClipMap(): Map<string, string> {
  if (cachedMap) return cachedMap;
  const root = resolveAudioRoot();
  const map = new Map<string, string>();
  for (const filePath of walkMp3Files(root)) {
    const relative = path.relative(root, filePath).split(path.sep).join("/");
    const clipId = clipIdForAudioPathSync(`/audio/${relative}`);
    map.set(clipId, filePath);
  }
  cachedMap = map;
  return map;
}

export function resolveAudioClipFile(clipId: string): string | null {
  return getAudioClipMap().get(clipId) ?? null;
}
