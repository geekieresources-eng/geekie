import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/blog")({
  component: () => (
    <div>
      <h1 className="font-display text-3xl font-bold">Blog posts</h1>
      <p className="mt-2 text-muted-foreground">Review and publish AI-generated and editorial articles. Wired up in Phase 3.</p>
    </div>
  ),
});
