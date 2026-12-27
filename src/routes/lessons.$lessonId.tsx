import { createFileRoute, notFound } from "@tanstack/react-router";
import { LessonPage } from "@/components/learning-pages";
import { lessons } from "@/lib/learning-content";
import { pageHead } from "@/lib/page-head";
import { breadcrumbJsonLd, lessonDescription, lessonJsonLd, lessonTitle } from "@/lib/seo";
export const Route = createFileRoute("/lessons/$lessonId")({
  // Unknown lessons must answer with a real 404 so search engines drop them.
  loader: ({ params }) => {
    if (!lessons.some((l) => l.id === params.lessonId)) throw notFound();
  },
  head: ({ params }) => {
    const lesson = lessons.find((l) => l.id === params.lessonId);
    const path = `/lessons/${params.lessonId}`;
    if (!lesson) {
      return pageHead("Dars topilmadi | Muallimi Soniy", "Bunday dars mavjud emas.", path, {
        index: false,
      });
    }
    return pageHead(lessonTitle(lesson), lessonDescription(lesson), path, {
      jsonLd: [
        lessonJsonLd(lesson),
        breadcrumbJsonLd([
          { name: "Bosh sahifa", path: "/" },
          { name: "Darslar", path: "/lessons" },
          { name: lesson.title, path },
        ]),
      ],
    });
  },
  component: Page,
  notFoundComponent: () => <LessonPage id="" />,
});
function Page() {
  const { lessonId } = Route.useParams();
  return <LessonPage key={lessonId} id={lessonId} />;
}
