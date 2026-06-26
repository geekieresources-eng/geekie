import type { ReactNode } from "react";
import { SiteLayout } from "./SiteLayout";
import { PageHeader } from "./PageHeader";

export function LegalLayout({
  eyebrow, title, description, children,
}: { eyebrow: string; title: string; description?: string; children: ReactNode }) {
  return (
    <SiteLayout>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <article className="container-x py-16 max-w-3xl prose-legal">
        <div className="space-y-6 text-foreground/85 leading-relaxed [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-10 [&_h2]:mb-3 [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-2 [&_p]:text-[15.5px] [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_a]:text-[color:var(--deep)] [&_a]:underline">
          {children}
        </div>
        <p className="mt-12 text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" })}</p>
      </article>
    </SiteLayout>
  );
}
