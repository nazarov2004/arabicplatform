import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/about-page";
import { ABOUT_FAQ } from "@/lib/about-content";
import { pageHead } from "@/lib/page-head";
import { breadcrumbJsonLd } from "@/lib/seo";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "Muallimi Soniy haqida — kitob, muallif va darslar",
      "Muallimi Soniy nima, uni kim yozgan va kitobdan qanday o‘rganiladi? Ahmad Hodiy Maqsudiy, darslar tartibi va ko‘p so‘raladigan savollar.",
      "/about",
      {
        jsonLd: [
          breadcrumbJsonLd([
            { name: "Bosh sahifa", path: "/" },
            { name: "Muallimi Soniy haqida", path: "/about" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: ABOUT_FAQ.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          },
        ],
      },
    ),
  component: AboutPage,
});
