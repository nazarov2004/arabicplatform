import { createFileRoute } from "@tanstack/react-router";
import { LessonsPage } from "@/components/learning-pages";
import { pageHead } from "@/lib/page-head";
import { breadcrumbJsonLd } from "@/lib/seo";
export const Route = createFileRoute("/lessons/")({
  head: () =>
    pageHead(
      "Arab tili darslari: alifbo, harakatlar, tajvid | Muallimi Soniy",
      "Muallimi Soniy kitobi bo‘yicha bepul arab tili darslari: arab harflari, harakatlar, madd, tashdid, tanvin, vaqf, idg‘om va imon kalimalari.",
      "/lessons",
      {
        jsonLd: [
          breadcrumbJsonLd([
            { name: "Bosh sahifa", path: "/" },
            { name: "Darslar", path: "/lessons" },
          ]),
        ],
      },
    ),
  component: LessonsPage,
});
