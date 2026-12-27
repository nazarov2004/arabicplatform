import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";

const source = path.resolve("media/audio");
const staticAudio = path.resolve(".vercel/output/static/audio");
const functionAudio = path.resolve(".vercel/output/functions/__server.func/media/audio");
const outputAudio = path.resolve(".vercel/output/media/audio");

if (!existsSync(source)) {
  throw new Error("media/audio topilmadi.");
}

if (existsSync(staticAudio)) {
  rmSync(staticAudio, { recursive: true, force: true });
}

for (const destination of [functionAudio, outputAudio]) {
  mkdirSync(path.dirname(destination), { recursive: true });
  rmSync(destination, { recursive: true, force: true });
  cpSync(source, destination, { recursive: true });
}

console.log("Protected audio copied into the server bundle.");
