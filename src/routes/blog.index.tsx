import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Loader2, ArrowRight, Calendar, Tag } from "lucide-react";
import { contentImageUrl } from "@/lib/content-images";

type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  tags: string[] | null;
  hero_image_url: string | null;
  published_at: string | null;
  created_at: string;
};

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "AI Research Blog — Geekie I-Solutions" },
      {
        name: "description",
        content:
          "Insights from Geekie I-Solutions on AI, EdTech, software engineering, cybersecurity, and Africa's digital transformation.",
      },
      { property: "og:title", content: "Geekie I-Solutions — AI Research Blog" },
      { property: "og:description", content: "AI, EdTech, and digital transformation insights." },
      { property: "og:url", content: "/blog" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/blog" }],
  }),
  component: BlogListPage,
});

function BlogListPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("blog_posts")
      .select("id, slug, title, excerpt, category, tags, hero_image_url, published_at, created_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setPosts((data as Post[]) ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="AI Research Blog"
        title={<>Ideas, research, and <span className="text-gradient">innovation stories</span>.</>}
        description="Long-form insights on AI, EdTech, software engineering, cybersecurity, and Africa's digital transformation — curated by Geekie I-Solutions."
      />

      <section className="container-x py-16">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg">No articles published yet.</p>
            <p className="text-sm mt-2">Check back soon — the Geekie team is preparing our first research briefings.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p) => (
              <Link
                key={p.id}
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="group rounded-2xl border border-border bg-card shadow-card overflow-hidden hover:shadow-lg transition"
              >
                {p.hero_image_url && (
                  <div className="aspect-[16/9] overflow-hidden bg-muted">
                    <img
                      src={contentImageUrl("blog-images", p.hero_image_url) ?? undefined}
                      alt={p.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition"
                    />
                  </div>
                )}
                <div className="p-5">
                  {p.category && (
                    <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[color:var(--ember)]">
                      {p.category}
                    </div>
                  )}
                  <h2 className="mt-2 font-display text-lg font-bold leading-snug group-hover:text-[color:var(--deep)]">
                    {p.title}
                  </h2>
                  {p.excerpt && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{p.excerpt}</p>
                  )}
                  <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(p.published_at ?? p.created_at).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[color:var(--deep)] font-medium">
                      Read <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                  {p.tags && p.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
                        >
                          <Tag className="h-2.5 w-2.5" />
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
