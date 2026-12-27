import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/learning-pages";
import { pageHead } from "@/lib/page-head";
import { SITE_NAME, absoluteUrl } from "@/lib/site";

const homeDescription =
  "Muallimi Soniy kitobi asosida arab alifbosini bepul onlayn o‘rganing: harflar talaffuzi, harakatlar, tajvid qoidalari, audio misollar va testlar.";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead("Muallimi Soniy — arab alifbosini onlayn o‘rganish", homeDescription, "/", {
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          alternateName: ["Муаллими соний", "معلم ثاني"],
          url: absoluteUrl("/"),
          description: homeDescription,
          inLanguage: "uz",
        },
      ],
    }),
  component: HomePage,
});
