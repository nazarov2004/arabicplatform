import { createFileRoute } from "@tanstack/react-router";
import { TestsPage } from "@/components/learning-pages";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/tests")({
  validateSearch: (search: Record<string, unknown>) => ({ lessonId: typeof search["lessonId"] === "string" ? search["lessonId"] : undefined }),
  head: () => pageHead("Testlar", "Muallimi Soniy — Testlar va shaxsiy o‘quv tajribasi."),
  component: TestsRoutePage,
});

function TestsRoutePage() {
  const { lessonId } = Route.useSearch();
  return <TestsPage lessonId={lessonId} />;
}
