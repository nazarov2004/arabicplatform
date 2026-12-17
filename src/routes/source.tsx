import { createFileRoute } from "@tanstack/react-router";
import { SourcePage } from "@/components/source-page";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/source")({
  head: () => pageHead("Asl manba", "Muallimi Soniy — kitobning asl nusxasini varaqlash va yuklab olish."),
  component: SourcePage,
});