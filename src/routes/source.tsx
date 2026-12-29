import { createFileRoute, redirect } from "@tanstack/react-router";

// The book page was merged into /about; old links and search results keep working.
export const Route = createFileRoute("/source")({
  beforeLoad: () => {
    throw redirect({ to: "/about", statusCode: 301, replace: true });
  },
});
