import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Calendar, Tag } from "lucide-react";

type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  tags: string[] | null;
  hero_image_url: string | null;
  content: string;
  published_at: string | null;
  created_at: string;
};

async function fetchPost(slug: string): Promise<Post> {
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw notFound();
  return data as Post;
}

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => fetchPost(params.slug),
  head: ({ loaderData }) => {
    const p = loaderData;
    if (!p) return { meta: [{ title: "Article — Geekie I-Solutions" }] };
    const desc = (p.excerpt ?? p.title).slice(0, 160);
    return {
      meta: [
        { title: `${p.title} — Geekie I-Solutions Blog` },
        { name: "description", content: desc },
        { name: "keywords", content: (p.tags ?? []).join(", ") },
        { property: "og:type", content: "article" },
        { property: "og:title", content: p.title },
        { property: "og:description", content: desc },
        { property: "og:url", content: `/blog/${p.slug}` },
        ...(p.hero_image_url ? [{ property: "og:image", content: p.hero_image_url }] : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: p.title },
        { name: "twitter:description", content: desc },
        ...(p.hero_image_url ? [{ name: "twitter:image", content: p.hero_image_url }] : []),
      ],
      links: [{ rel: "canonical", href: `/blog/${p.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: p.title,
            description: desc,
            datePublished: p.published_at ?? p.created_at,
            image: p.hero_image_url ?? undefined,
            author: { "@type": "Organization", name: "Geekie I-Solutions Limited" },
            publisher: {
              "@type": "Organization",
              name: "Geekie I-Solutions Limited",
            },
            keywords: (p.tags ?? []).join(", "),
          }),
        },
      ],
    };
  },
  component: BlogPostPage,
  errorComponent: ({ error }) => (
    <SiteLayout>
      <div className="container-x py-24 text-center">
        <h1 className="font-display text-2xl font-bold">Couldn't load this article</h1>
        <p className="mt-2 text-muted-foreground text-sm">{error instanceof Error ? error.message : "Please try again."}</p>
        <Link to="/blog" className="btn-primary mt-6 inline-flex">Back to blog</Link>
      </div>
    </SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-x py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Article not found</h1>
        <p className="mt-2 text-muted-foreground">This story may have been unpublished or moved.</p>
        <Link to="/blog" className="btn-primary mt-6 inline-flex">Browse the blog</Link>
      </div>
    </SiteLayout>
  ),
});

function BlogPostPage() {
  const p = Route.useLoaderData();
  return (
    <SiteLayout>
      <article className="pb-24">
        {p.hero_image_url && (
          <div className="aspect-[21/9] w-full overflow-hidden bg-muted">
            <img src={p.hero_image_url} alt={p.title} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="container-x max-w-3xl mt-10">
          <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> All articles
          </Link>
          {p.category && (
            <div className="mt-6 text-[10px] uppercase tracking-[0.18em] font-semibold text-[color:var(--ember)]">
              {p.category}
            </div>
          )}
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            {p.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(p.published_at ?? p.created_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
            {p.tags && p.tags.length > 0 && (
              <span className="inline-flex items-center gap-1.5 flex-wrap">
                <Tag className="h-3.5 w-3.5" />
                {p.tags.join(", ")}
              </span>
            )}
          </div>
          {p.excerpt && (
            <p className="mt-6 text-lg text-foreground/80 leading-relaxed border-l-4 border-[color:var(--sky-bright)] pl-4">
              {p.excerpt}
            </p>
          )}
          <div className="mt-10 prose prose-lg max-w-none prose-headings:font-display prose-a:text-[color:var(--deep)] prose-img:rounded-xl">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{p.content}</ReactMarkdown>
          </div>
        </div>
      </article>
    </SiteLayout>
  );
}
