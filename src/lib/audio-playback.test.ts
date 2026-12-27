import { afterEach, describe, expect, it, vi } from "vitest";
import { getSharedAudio, playExclusiveUrl, stopActiveAudio } from "./audio-playback";

class FakeAudio {
  src = "";
  preload = "";
  paused = true;
  currentTime = 0;
  playCalls = 0;

  play() {
    this.playCalls += 1;
    this.paused = false;
    return Promise.resolve();
  }

  pause() {
    this.paused = true;
  }

  load() {}

  removeAttribute(name: string) {
    if (name === "src") this.src = "";
  }
}

describe("exclusive audio playback", () => {
  afterEach(() => {
    stopActiveAudio();
    vi.unstubAllGlobals();
  });

  it("reuses one audio element and stops the previous clip before the next play", async () => {
    vi.stubGlobal("Audio", FakeAudio);
    vi.stubGlobal("fetch", vi.fn(async (_input: RequestInfo, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as { id?: string };
      return new Response(JSON.stringify({
        url: `/api/audio/stream/${body.id}?exp=9999999999&sig=test`,
        exp: 9999999999,
      }), { status: 200, headers: { "content-type": "application/json" } });
    }));

    const first = await playExclusiveUrl("a_aaaaaaaaaaaaaaaaaaaa");
    const second = await playExclusiveUrl("a_bbbbbbbbbbbbbbbbbbbb");

    expect(second).toBe(first);
    expect(getSharedAudio()).toBe(first);
    expect(first.src).toContain("/api/audio/stream/a_bbbbbbbbbbbbbbbbbbbb");
    expect(first.paused).toBe(false);
    expect((first as unknown as FakeAudio).playCalls).toBe(2);
  });
});
