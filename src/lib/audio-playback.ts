let activeAudio: HTMLMediaElement | null = null;

export async function playExclusive(audio: HTMLMediaElement): Promise<void> {
  if (activeAudio && activeAudio !== audio) {
    activeAudio.pause();
  }

  activeAudio = audio;
  try {
    await audio.play();
  } catch (error) {
    if (activeAudio === audio) activeAudio = null;
    throw error;
  }
}

export function releaseAudio(audio: HTMLMediaElement | null) {
  if (audio && activeAudio === audio) activeAudio = null;
}
