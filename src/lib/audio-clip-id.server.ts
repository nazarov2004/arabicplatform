import { createHash } from "node:crypto";
import { readdirSync } from "node:fs";
import path from "node:path";

import { clipIdFromHashHex, normalizeAudioPath } from "./audio-clip-id";

const AUDIO_ROOT = path.resolve("media/audio");

let cachedMap: Map<string, string> | null = null;

export function clipIdForAudioPathSync(audioPath: string): string {
  const normalized = normalizeAudioPath(audioPath);
  const hashHex = createHash("sha256").update(normalized).digest("hex");
  return clipIdFromHashHex(hashHex);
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
  const root = AUDIO_ROOT;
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
