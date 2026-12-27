import { randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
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

const signingSecret = process.env["MEDIA_SIGNING_SECRET"]?.trim() || randomBytes(32).toString("hex");
writeFileSync(path.resolve(".vercel/output/functions/__server.func/media-signing-secret"), `${signingSecret}\n`);

console.log("Protected audio copied into the server bundle.");
