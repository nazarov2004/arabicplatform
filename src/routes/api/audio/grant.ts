import { createFileRoute } from "@tanstack/react-router";

import { isAudioClipId } from "@/lib/audio-clip-id";
import { assertGrantAllowed, createAudioGrant } from "@/lib/audio-access.server";
import { resolveAudioClipFile } from "@/lib/audio-clip-id.server";

export const Route = createFileRoute("/api/audio/grant")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const blocked = assertGrantAllowed(request);
        if (blocked) return blocked;

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return new Response("Bad Request", { status: 400, headers: { "cache-control": "no-store" } });
        }

        const clipId = payload && typeof payload === "object" ? (payload as { id?: unknown }).id : undefined;
        try {
          if (typeof clipId !== "string" || !isAudioClipId(clipId) || !resolveAudioClipFile(clipId)) {
            return new Response("Not Found", { status: 404, headers: { "cache-control": "no-store" } });
          }

          return Response.json(await createAudioGrant(clipId), {
            headers: { "cache-control": "no-store" },
          });
        } catch {
          return new Response("Audio unavailable", { status: 503, headers: { "cache-control": "no-store" } });
        }
      },
    },
  },
});
