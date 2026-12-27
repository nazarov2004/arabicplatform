import { createFileRoute } from "@tanstack/react-router";

import { assertStreamAllowed, streamAudioClip, verifyAudioGrant } from "@/lib/audio-access.server";

export const Route = createFileRoute("/api/audio/stream/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const blocked = assertStreamAllowed(request);
        if (blocked) return blocked;

        const url = new URL(request.url);
        const valid = await verifyAudioGrant(params.id, url.searchParams.get("exp"), url.searchParams.get("sig"));
        if (!valid) return new Response("Forbidden", { status: 403, headers: { "cache-control": "no-store" } });
        return streamAudioClip(request, params.id);
      },
    },
  },
});
