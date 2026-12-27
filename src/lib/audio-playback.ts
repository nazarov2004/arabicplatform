let activeAudio: HTMLMediaElement | null = null;
let sharedAudio: HTMLAudioElement | null = null;
let playGeneration = 0;

function haltMedia(audio: HTMLMediaElement) {
  audio.pause();
  try {
    audio.currentTime = 0;
  } catch {
    // Some media elements reject currentTime changes before metadata is ready.
  }
}

function disposeDetachedAudio(audio: HTMLMediaElement) {
  if (!(audio instanceof HTMLAudioElement) || audio.isConnected) return;
  audio.removeAttribute("src");
  audio.src = "";
  audio.load();
}

export function stopActiveAudio() {
  if (!activeAudio) return;
  const audio = activeAudio;
  activeAudio = null;
  haltMedia(audio);
  disposeDetachedAudio(audio);
}

export function getSharedAudio(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = "auto";
  }
  return sharedAudio;
}

export async function playExclusive(audio: HTMLMediaElement): Promise<void> {
  const generation = ++playGeneration;
  if (activeAudio && activeAudio !== audio) {
    const previous = activeAudio;
    haltMedia(previous);
    disposeDetachedAudio(previous);
  }

  activeAudio = audio;
  try {
    await audio.play();
  } catch (error) {
    if (activeAudio === audio && generation === playGeneration) activeAudio = null;
    throw error;
  }
}

export async function playExclusiveUrl(url: string): Promise<HTMLAudioElement> {
  const { resolvePlayableAudioUrl } = await import("./protected-audio");
  const audio = getSharedAudio();
  haltMedia(audio);
  audio.src = await resolvePlayableAudioUrl(url);
  await playExclusive(audio);
  return audio;
}

export function releaseAudio(audio: HTMLMediaElement | null) {
  if (audio && activeAudio === audio) activeAudio = null;
}

export function isAbortError(error: unknown) {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}
