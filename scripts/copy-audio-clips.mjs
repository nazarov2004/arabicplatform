import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

// Publishes lesson audio as static CDN files named by clip id (see src/lib/audio-clip-id.ts).
const source = path.resolve("media/audio");
const destination = path.resolve(".vercel/output/static/clips");

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });

let count = 0;
for (const entry of readdirSync(source, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".mp3")) continue;
  const file = path.join(entry.parentPath, entry.name);
  const relative = path.relative(source, file).split(path.sep).join("/");
  const hash = createHash("sha256").update(`/audio/${relative}`).digest("hex");
  copyFileSync(file, path.join(destination, `a_${hash.slice(0, 20)}.mp3`));
  count += 1;
}
if (!count) throw new Error("media/audio ichida audio topilmadi.");

console.log(`${count} audio clips copied to static output.`);
