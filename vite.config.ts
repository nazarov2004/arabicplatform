import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

const lessonContentFiles = [
  path.resolve("src/lib/learning-content.ts"),
  path.resolve("src/lib/learning-content-section-2.ts"),
];

function property(node: ts.ObjectLiteralExpression, name: string) {
  return node.properties.find(
    (item): item is ts.PropertyAssignment =>
      ts.isPropertyAssignment(item) &&
      ((ts.isIdentifier(item.name) && item.name.text === name) ||
        (ts.isStringLiteral(item.name) && item.name.text === name)),
  );
}

async function saveLessonExample(lessonId: string, exampleIndex: number, value: string) {
  for (const fileName of lessonContentFiles) {
    const source = await readFile(fileName, "utf8");
    const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true);
    let target: ts.StringLiteral | ts.NoSubstitutionTemplateLiteral | undefined;

    const visit = (node: ts.Node): void => {
      if (target || !ts.isObjectLiteralExpression(node)) {
        ts.forEachChild(node, visit);
        return;
      }
      const idProperty = property(node, "id");
      const id = idProperty?.initializer;
      if (!id || !ts.isStringLiteral(id) || id.text !== lessonId) {
        ts.forEachChild(node, visit);
        return;
      }
      const examples = property(node, "examples")?.initializer;
      if (!examples || !ts.isArrayLiteralExpression(examples)) return;
      const item = examples.elements[exampleIndex];
      if (item && (ts.isStringLiteral(item) || ts.isNoSubstitutionTemplateLiteral(item))) target = item;
    };

    visit(file);
    if (!target) continue;

    const nextSource = `${source.slice(0, target.getStart(file))}${JSON.stringify(value)}${source.slice(target.getEnd())}`;
    await writeFile(fileName, nextSource, "utf8");
    return;
  }

  throw new Error("Dars yoki misol topilmadi.");
}

function temporaryLessonEditor() {
  return {
    name: "temporary-lesson-editor",
    apply: "serve" as const,
    configureServer(server: { middlewares: { use: (handler: (req: import("node:http").IncomingMessage, res: import("node:http").ServerResponse, next: (error?: unknown) => void) => void) => void } }) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== "POST" || req.url?.split("?")[0] !== "/__dev/lesson-example") {
          next();
          return;
        }

        let body = "";
        req.on("data", (chunk: Buffer) => {
          body += chunk;
        });
        req.on("end", () => {
          void (async () => {
            try {
              const payload: unknown = JSON.parse(body);
              if (
                !payload ||
                typeof payload !== "object" ||
                typeof (payload as { lessonId?: unknown }).lessonId !== "string" ||
                !Number.isInteger((payload as { exampleIndex?: unknown }).exampleIndex) ||
                typeof (payload as { value?: unknown }).value !== "string"
              ) {
                throw new Error("Noto‘g‘ri so‘rov.");
              }

              const { lessonId, exampleIndex, value } = payload as {
                lessonId: string;
                exampleIndex: number;
                value: string;
              };
              if (exampleIndex < 0 || value.length > 500) throw new Error("Qiymat qabul qilinmadi.");
              await saveLessonExample(lessonId, exampleIndex, value);
              res.writeHead(200, { "content-type": "application/json" });
              res.end(JSON.stringify({ ok: true }));
            } catch (error) {
              res.writeHead(400, { "content-type": "application/json" });
              res.end(JSON.stringify({ error: error instanceof Error ? error.message : "Saqlab bo‘lmadi." }));
            }
          })();
        });
      });
    },
  };
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
  nitro: {
    preset: "node-server",
  },
  vite: {
    plugins: [temporaryLessonEditor()],
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
      hmr: process.env["DISABLE_HMR"] !== "true",
      ...(process.env["DISABLE_HMR"] === "true" ? { watch: null } : {}),
    },
  },
});
