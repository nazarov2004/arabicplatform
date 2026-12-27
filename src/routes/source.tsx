import { createFileRoute } from "@tanstack/react-router";
import { SourcePage } from "@/components/source-page";
import { BOOK_SOURCE } from "@/lib/book-source";
import { pageHead } from "@/lib/page-head";
import { absoluteUrl } from "@/lib/site";
export const Route = createFileRoute("/source")({
  head: () =>
    pageHead(
      "Muallimi Soniy PDF — kitobni bepul yuklab olish",
      "Ahmad Hodiy Maqsudiyning «Muallimi Soniy» kitobini PDF shaklida bepul yuklab oling: arab alifbosi, o‘qish qoidalari, misollar va mashqlar.",
      "/source",
      {
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "Book",
            name: BOOK_SOURCE.title,
            alternateName: ["Муаллими соний", "معلم ثاني"],
            author: { "@type": "Person", name: BOOK_SOURCE.author },
            description: BOOK_SOURCE.description,
            url: absoluteUrl("/source"),
          },
        ],
      },
    ),
  component: SourcePage,
});
