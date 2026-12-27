import { createFileRoute } from "@tanstack/react-router";

import { lessons } from "@/lib/learning-content";
import { absoluteUrl } from "@/lib/site";

function sitemapXml() {
  const paths = ["/", "/lessons", "/tests", "/source", "/about", ...lessons.map((lesson) => `/lessons/${lesson.id}`)];
  const urls = paths
    .map(
      (path) => `  <url>
    <loc>${absoluteUrl(path)}</loc>
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(sitemapXml(), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
