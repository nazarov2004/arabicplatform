import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import { clipIdForAudioPathSync, resolveAudioClipFile } from "./src/lib/audio-clip-id.server";

const AUDIO_PATH_PATTERN = /(["'])(\/audio\/[^"']+?\.mp3)\1/g;
const LOCAL_EDITOR_FILE = path.resolve("local/lesson-editor.ts");

function rewriteAudioPaths() {
  return {
    name: "rewrite-audio-paths",
    enforce: "pre" as const,
    transform(code: string, id: string) {
      if (!id.includes("learning-content") || !code.includes("/audio/")) return null;
      const next = code.replace(AUDIO_PATH_PATTERN, (_match, quote: string, audioPath: string) => {
        return `${quote}${clipIdForAudioPathSync(audioPath)}${quote}`;
      });
      return next === code ? null : next;
    },
    configureServer(server: { middlewares: { use: (handler: (req: import("node:http").IncomingMessage, res: import("node:http").ServerResponse, next: () => void) => void) => void } }) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split("?")[0] ?? "";
        if (pathname === "/audio" || pathname.startsWith("/audio/")) {
          res.writeHead(404, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
          res.end("Not Found");
          return;
        }
        // The build publishes these files as static assets; dev serves them from media/audio.
        const clipId = /^\/clips\/(a_[a-f0-9]{20})\.mp3$/.exec(pathname)?.[1];
        const clipFile = clipId ? resolveAudioClipFile(clipId) : null;
        if (clipFile) {
          const body = readFileSync(clipFile);
          res.writeHead(200, { "content-type": "audio/mpeg", "content-length": body.length });
          res.end(body);
          return;
        }
        next();
      });
    },
  };
}

async function loadLocalLessonEditor() {
  if (!existsSync(LOCAL_EDITOR_FILE)) return null;
  const module = (await import(pathToFileURL(LOCAL_EDITOR_FILE).href)) as {
    temporaryLessonEditor: () => unknown;
  };
  return module.temporaryLessonEditor();
}

const localLessonEditor = await loadLocalLessonEditor();
const vitePlugins = [rewriteAudioPaths(), ...(localLessonEditor ? [localLessonEditor] : [])] as never[];

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
  nitro: {
    preset: "vercel",
  },
  vite: {
    plugins: vitePlugins,
    server: {
      host: "127.0.0.1",
      port: 3000,
      strictPort: true,
      allowedHosts: ["localhost", "127.0.0.1"],
      hmr: process.env["DISABLE_HMR"] !== "true",
      ...(process.env["DISABLE_HMR"] === "true" ? { watch: null } : {}),
    },
  },
});
