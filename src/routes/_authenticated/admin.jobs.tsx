import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/jobs")({
  component: () => (
    <div>
      <h1 className="font-display text-3xl font-bold">Job postings</h1>
      <p className="mt-2 text-muted-foreground">Create and manage open roles. Coming in the next phase.</p>
    </div>
  ),
});
