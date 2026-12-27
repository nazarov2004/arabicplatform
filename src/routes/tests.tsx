import { createFileRoute } from "@tanstack/react-router";
import { TestsPage } from "@/components/learning-pages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/tests")({
  validateSearch: (search: Record<string, unknown>) => ({ lessonId: typeof search["lessonId"] === "string" ? search["lessonId"] : undefined }),
  head: () => pageHead(
    "Arab alifbosi testlari onlayn | Muallimi Soniy",
    "Arab harflari va harakatlarni qanchalik bilishingizni bepul onlayn testlarda sinang: harfni tanish, tinglab mos matnni topish.",
    "/tests",
  ),
  component: TestsRoutePage,
});

function TestsRoutePage() {
  const { lessonId } = Route.useSearch();
  return <TestsPage lessonId={lessonId} />;
}
