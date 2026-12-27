import { isAudioClipId } from "./audio-clip-id";
import type { Lesson } from "./learning-content";

const PRELOAD_CONCURRENCY = 6;
const MAX_CACHED_CLIPS = 300;

/** Clip id -> blob URL of a clip that is already in memory and can start instantly. */
const loadedClips = new Map<string, string>();

function clipUrl(clipId: string) {
  return `/clips/${clipId}.mp3`;
}

/**
 * Synchronous on purpose: play() has to run inside the tap itself, otherwise the
 * sound is delayed and iOS may refuse to start it.
 */
export function playableAudioUrl(source: string): string {
  return loadedClips.get(source) ?? (isAudioClipId(source) ? clipUrl(source) : source);
}

function remember(clipId: string, blobUrl: string) {
  loadedClips.set(clipId, blobUrl);
  if (loadedClips.size <= MAX_CACHED_CLIPS) return;
  const [oldestId, oldestUrl] = loadedClips.entries().next().value!;
  loadedClips.delete(oldestId);
  URL.revokeObjectURL(oldestUrl);
}

/** Loads clips in the background, in order. Returns a function that stops the rest. */
export function preloadAudio(sources: (string | undefined)[]): () => void {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return () => {};

  const queue = [...new Set(sources)].filter(
    (source): source is string => Boolean(source && isAudioClipId(source)),
  );
  const controller = new AbortController();

  const worker = async () => {
    while (!controller.signal.aborted) {
      const clipId = queue.shift();
      if (!clipId) return;
      if (loadedClips.has(clipId)) continue;
      try {
        const response = await fetch(clipUrl(clipId), { signal: controller.signal, priority: "low" });
        if (!response.ok) continue;
        const clip = await response.blob();
        if (!loadedClips.has(clipId)) remember(clipId, URL.createObjectURL(clip));
      } catch {
        // A clip that failed to preload is simply streamed when it is tapped.
      }
    }
  };
  for (let i = 0; i < PRELOAD_CONCURRENCY; i += 1) void worker();

  return () => controller.abort();
}

/** Every clip of a lesson, the ones most likely to be tapped first. */
export function lessonAudioSources(lesson: Lesson): (string | undefined)[] {
  return [
    ...(lesson.exampleAudioUrls ?? []),
    ...(lesson.pronunciationPractice?.flatMap((pair) => [pair.first.audioUrl, pair.second.audioUrl]) ?? []),
    ...(lesson.duas?.flatMap((dua) => dua.audioUrls ?? []) ?? []),
    ...(lesson.audioUrls ?? []),
  ];
}
