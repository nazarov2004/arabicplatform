import { describe, expect, it } from "vitest";

import { clipIdForAudioPathSync } from "./audio-clip-id.server";
import { createAudioGrant, verifyAudioGrant } from "./audio-access.server";

describe("protected audio grants", () => {
  it("creates opaque clip ids and accepts only a matching signature", async () => {
    const clipId = clipIdForAudioPathSync("/audio/edit/03_alifbo/e01_alif.mp3");
    expect(clipId).toMatch(/^a_[a-f0-9]{20}$/);
    expect(clipId).not.toContain("alif");

    const grant = await createAudioGrant(clipId);
    const url = new URL(grant.url, "http://127.0.0.1:3000");
    await expect(verifyAudioGrant(clipId, url.searchParams.get("exp"), url.searchParams.get("sig"))).resolves.toBe(true);
    await expect(verifyAudioGrant(clipId, url.searchParams.get("exp"), "00")).resolves.toBe(false);
  });
});
