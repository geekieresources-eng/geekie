import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/testimonials")({
  component: () => (
    <div>
      <h1 className="font-display text-3xl font-bold">Testimonials</h1>
      <p className="mt-2 text-muted-foreground">Curate testimonials shown on the public site. Coming in the next phase.</p>
    </div>
  ),
});
