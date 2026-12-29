import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/about-page";
import { ABOUT_FAQ, AUTHOR } from "@/lib/about-content";
import { BOOK_SOURCE } from "@/lib/book-source";
import { pageHead } from "@/lib/page-head";
import { breadcrumbJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "Muallimi Soniy kitobi: PDF yuklab olish va muallif haqida",
      "«Muallimi Soniy» kitobini PDF shaklida bepul yuklab oling. Kitob tarixi va muallif Ahmad Hodiy Maqsudiyning tarjimai holi.",
      "/about",
      {
        jsonLd: [
          breadcrumbJsonLd([
            { name: "Bosh sahifa", path: "/" },
            { name: "Muallimi Soniy haqida", path: "/about" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Book",
            name: BOOK_SOURCE.title,
            alternateName: ["Муаллими соний", "معلم ثاني"],
            author: {
              "@type": "Person",
              name: AUTHOR.name,
              birthDate: AUTHOR.birthDate,
              deathDate: AUTHOR.deathDate,
              image: absoluteUrl(AUTHOR.image),
            },
            description: BOOK_SOURCE.description,
            url: absoluteUrl("/about"),
          },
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
