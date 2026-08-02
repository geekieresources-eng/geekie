import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Quote, Star, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/testimonials")({
  head: () => ({
    meta: [
      { title: "Testimonials — Geekie I-Solutions" },
      { name: "description", content: "What students, clients, partners, and organizations say about working with Geekie I-Solutions." },
      { property: "og:title", content: "Testimonials — Geekie I-Solutions" },
      { property: "og:description", content: "Stories from students, clients, partners, and organizations." },
      { property: "og:url", content: "/testimonials" },
    ],
    links: [{ rel: "canonical", href: "/testimonials" }],
  }),
  component: TestimonialsPage,
});

type Row = {
  id: string;
  name: string;
  role: string | null;
  group_name: string;
  quote: string;
  avatar_url: string | null;
  rating: number;
};

const groups = ["Students", "Clients", "Partners", "Organizations"];

async function signedUrl(path: string): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const { data } = await supabase.storage
    .from("testimonials")
    .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  return data?.signedUrl ?? null;
}

function TestimonialsPage() {
  const [items, setItems] = useState<Row[] | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("testimonials")
        .select("id,name,role,group_name,quote,avatar_url,rating")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      const rows = (data as Row[]) ?? [];
      const resolved = await Promise.all(
        rows.map(async (t) => ({ ...t, avatar_url: t.avatar_url ? await signedUrl(t.avatar_url) : null })),
      );
      setItems(resolved);
    })();
  }, []);


  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Testimonials"
        title={<>Voices from <span className="text-gradient">people we work with</span>.</>}
        description="Students, clients, partners, and organizations across Nigeria and beyond share their stories of working with Geekie I-Solutions."
      />

      <section className="container-x py-20 space-y-16">
        {items === null ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : items.length === 0 ? (
          <div className="text-center text-muted-foreground py-10">No testimonials published yet.</div>
        ) : (
          groups.map((g) => {
            const list = items.filter((t) => t.group_name === g);
            if (!list.length) return null;
            return (
              <div key={g}>
                <div className="flex items-end justify-between mb-6">
                  <h2 className="font-display text-2xl md:text-3xl font-bold">{g}</h2>
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">
                    {list.length} stories
                  </div>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {list.map((t) => (
                    <figure key={t.id} className="rounded-2xl border border-border bg-card p-7 shadow-card flex flex-col">
                      <Quote className="h-7 w-7 text-[color:var(--sky-bright)]" />
                      <blockquote className="mt-4 text-foreground/85 leading-relaxed">"{t.quote}"</blockquote>
                      <div className="mt-5 flex gap-0.5">
                        {Array.from({ length: t.rating }).map((_, s) => (
                          <Star key={s} className="h-4 w-4 fill-[color:var(--ember)] text-[color:var(--ember)]" />
                        ))}
                      </div>
                      <figcaption className="mt-4 pt-4 border-t border-border flex items-center gap-3">
                        {t.avatar_url ? (
                          <img src={t.avatar_url} alt={t.name} className="h-11 w-11 rounded-full object-cover" />
                        ) : (
                          <div className="h-11 w-11 rounded-full grid place-items-center bg-muted text-sm font-semibold">
                            {t.name.slice(0, 1)}
                          </div>
                        )}
                        <div>
                          <div className="font-display font-semibold">{t.name}</div>
                          <div className="text-xs text-muted-foreground">{t.role ?? "—"}</div>
                        </div>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>

      <section className="container-x pb-24">
        <div className="rounded-3xl border border-border bg-muted/40 p-10 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold">Worked with us? We'd love your story.</h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">Send a short note about your experience and we'll feature it here with your permission.</p>
          <Link to="/contact" className="btn-primary mt-6 inline-flex">Share your testimonial</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
