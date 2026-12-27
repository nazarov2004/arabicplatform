import { afterEach, describe, expect, it, vi } from "vitest";

import { clipIdForAudioPathSync } from "./audio-clip-id.server";
import { playableAudioUrl, preloadAudio } from "./lesson-audio";

describe("lesson audio", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("hides the original file name in the clip id", () => {
    const clipId = clipIdForAudioPathSync("/audio/edit/03_alifbo/e01_alif.mp3");
    expect(clipId).toMatch(/^a_[a-f0-9]{20}$/);
  });

  it("plays from the static file first and from memory once preloaded", async () => {
    const clipId = `a_${"c".repeat(20)}`;
    expect(playableAudioUrl(clipId)).toBe(`/clips/${clipId}.mp3`);

    const fetchMock = vi.fn(async () => new Response("mp3"));
    vi.stubGlobal("fetch", fetchMock);
    URL.createObjectURL = vi.fn(() => "blob:clip");
    preloadAudio([clipId, undefined, clipId]);

    await vi.waitFor(() => expect(playableAudioUrl(clipId)).toBe("blob:clip"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
