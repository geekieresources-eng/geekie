import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Calendar, Loader2 } from "lucide-react";
import { contentImageUrl } from "@/lib/content-images";

type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  hero_image_url: string | null;
  published_at: string | null;
  created_at: string;
};

export function HomeArticles() {
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    supabase
      .from("blog_posts")
      .select("id, slug, title, excerpt, category, hero_image_url, published_at, created_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(6)
      .then(({ data }) => setPosts((data as Post[]) ?? []));
  }, []);

  if (posts && posts.length === 0) return null;

  return (
    <section className="bg-muted/40 border-y border-border">
      <div className="container-x py-24">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div className="max-w-2xl">
            <span
              className="eyebrow"
              style={{
                color: "var(--deep)",
                background: "color-mix(in oklch, var(--deep) 8%, transparent)",
                borderColor: "color-mix(in oklch, var(--deep) 20%, transparent)",
              }}
            >
              From the Research Blog
            </span>
            <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold">
              Latest ideas, research &amp; innovation stories.
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Insights on AI, EdTech, cybersecurity, and Africa's digital transformation — written by the Geekie team.
            </p>
          </div>
          <Link to="/blog" className="btn-primary">
            View all articles <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {posts === null ? (
          <div className="mt-12 flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((p) => (
              <a
                key={p.id}
                href={`/blog/${p.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-border bg-card shadow-card overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition"
              >
                <div className="aspect-[16/9] overflow-hidden bg-gradient-to-br from-[color:var(--sky-bright)]/20 to-[color:var(--deep)]/20">
                  {p.hero_image_url ? (
                    <img
                      src={contentImageUrl("blog-images", p.hero_image_url) ?? undefined}
                      alt={p.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition"
                    />
                  ) : (
                    <div className="h-full w-full grid place-items-center">
                      <span className="font-display text-3xl font-bold text-[color:var(--deep)]/40">
                        Geekie
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  {p.category && (
                    <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[color:var(--ember)]">
                      {p.category}
                    </div>
                  )}
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug group-hover:text-[color:var(--deep)] line-clamp-2">
                    {p.title}
                  </h3>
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
                    <span className="inline-flex items-center gap-1 text-[color:var(--deep)] font-semibold group-hover:gap-2 transition-all">
                      Read article <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
