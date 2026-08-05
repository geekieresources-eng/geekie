import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import {
  OUTLOOK_PILLARS, PUBLICATIONS, PUBLICATION_KINDS, STATUS_LABEL,
  type Publication, type PublicationStatus,
} from "@/lib/publications";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Search, FileText, ExternalLink } from "lucide-react";

const SITE = "https://geekie.lovable.app";
const URL = `${SITE}/future-of-african-education`;
const TITLE = "The Future of African Education — Research & Annual Outlooks | Geekie I-Solutions";
const DESC =
  "Annual outlooks, research reports and policy briefs on school digital transformation in Africa, published by Geekie I-Solutions Limited.";

export const Route = createFileRoute("/future-of-african-education")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "The Future of African Education" },
      { property: "og:description", content: DESC },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "The Future of African Education" },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "The Future of African Education",
          description: DESC,
          url: URL,
          publisher: { "@type": "Organization", name: "Geekie I-Solutions Limited", url: SITE },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What is The Future of African Education?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "It is Geekie I-Solutions' thought-leadership programme: an annual outlook plus research reports, policy briefs and field notes on school digital transformation across Africa.",
              },
            },
            {
              "@type": "Question",
              name: "Who are these publications written for?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "School proprietors and principals, ministries and education agencies, development partners and investors working on African education systems.",
              },
            },
            {
              "@type": "Question",
              name: "How can I receive a publication?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Contact Geekie I-Solutions through the contact page to request a copy or to be notified when a specific report is released.",
              },
            },
          ],
        }),
      },
    ],
  }),
  component: FutureOfAfricanEducationPage,
});

function FutureOfAfricanEducationPage() {
  const [items, setItems] = useState<Publication[]>(PUBLICATIONS);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<string>("All");
  const [year, setYear] = useState<string>("All");

  // Admin-managed library entries take over as soon as they load.
  useEffect(() => {
    void (async () => {
      const { data } = await supabase
        .from("publications")
        .select("id, slug, title, kind, year, status, abstract, themes, url")
        .order("sort_order", { ascending: true })
        .order("year", { ascending: false });
      if (data && data.length) {
        setItems(
          data.map((r) => ({
            id: r.slug ?? r.id,
            title: r.title,
            kind: r.kind as Publication["kind"],
            year: r.year,
            status: r.status as PublicationStatus,
            abstract: r.abstract ?? "",
            themes: r.themes ?? [],
            ...(r.url ? { url: r.url } : {}),
          })),
        );
      }
    })();
  }, []);

  const years = useMemo(
    () => ["All", ...Array.from(new Set(items.map((p) => String(p.year)))).sort((a, b) => Number(b) - Number(a))],
    [items],
  );

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((p) => {
      if (kind !== "All" && p.kind !== kind) return false;
      if (year !== "All" && String(p.year) !== year) return false;
      if (!needle) return true;
      return (
        p.title.toLowerCase().includes(needle) ||
        p.abstract.toLowerCase().includes(needle) ||
        p.themes.some((t) => t.toLowerCase().includes(needle))
      );
    });
  }, [items, q, kind, year]);

  const field =
    "rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--sky-bright)]";

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Thought Leadership"
        title={<>The Future of <span className="text-gradient">African Education</span></>}
        description="Our signature research programme. Each year we publish an outlook on where school digital transformation in Africa actually stands — followed by reports, policy briefs and field notes drawn from work inside real schools."
      >
        <div className="flex flex-wrap gap-3">
          <a href="#library" className="btn-accent">Browse the library <ArrowRight className="h-4 w-4" /></a>
          <Link to="/contact" className="btn-ghost-light">Request a publication</Link>
        </div>
      </PageHeader>

      {/* Pillars */}
      <section className="container-x py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl md:text-4xl font-bold">What we study</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Four pillars frame every outlook we publish. They are the variables that decide whether a school
            transforms or simply buys software.
          </p>
        </div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {OUTLOOK_PILLARS.map((p, i) => (
            <article key={p.title} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="text-xs font-semibold tracking-[0.18em] uppercase text-[color:var(--ember)]">
                Pillar {i + 1}
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Library */}
      <section id="library" className="bg-muted/40 border-y border-border scroll-mt-24">
        <div className="container-x py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl md:text-4xl font-bold">Publications library</h2>
              <p className="mt-3 text-muted-foreground">
                Search the outlooks, reports and briefs in our programme. Titles marked “In preparation” or
                “Planned” are on the publishing calendar — contact us to be notified on release.
              </p>
            </div>
          </div>

          <div className="mt-8 grid sm:grid-cols-[1.6fr_1fr_1fr] gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search titles, abstracts and themes"
                aria-label="Search publications"
                className={`${field} w-full pl-9`}
              />
            </div>
            <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Filter by type" className={field}>
              <option value="All">All types</option>
              {PUBLICATION_KINDS.map((k) => <option key={k}>{k}</option>)}
            </select>
            <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Filter by year" className={field}>
              {years.map((y) => <option key={y} value={y}>{y === "All" ? "All years" : y}</option>)}
            </select>
          </div>

          <p className="mt-4 text-sm text-muted-foreground" role="status">
            {results.length} {results.length === 1 ? "publication" : "publications"}
          </p>

          <div className="mt-6 grid md:grid-cols-2 gap-5">
            {results.map((p) => (
              <article key={p.id} className="rounded-2xl border border-border bg-card p-6 shadow-card flex flex-col">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-[color:var(--deep)]/10 text-[color:var(--deep)] px-2.5 py-1 font-semibold">{p.kind}</span>
                  <span className="text-muted-foreground">{p.year}</span>
                  <span className="ml-auto rounded-full border border-border px-2.5 py-1 text-muted-foreground">
                    {STATUS_LABEL[p.status]}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold leading-snug">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.abstract}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.themes.map((t) => (
                    <span key={t} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">{t}</span>
                  ))}
                </div>
                <div className="mt-5 pt-4 border-t border-border">
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-[color:var(--deep)] hover:underline">
                      <FileText className="h-4 w-4" /> Read publication <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link to="/contact" className="inline-flex items-center gap-1.5 text-sm font-medium text-[color:var(--deep)] hover:underline">
                      Request notification <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>

          {results.length === 0 && (
            <div className="mt-10 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
              No publications match that search. Try a different term or clear the filters.
            </div>
          )}
        </div>
      </section>

      <section className="container-x py-20">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-14 shadow-glow flex flex-col lg:flex-row lg:items-center gap-8 justify-between">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white">Work with our research team.</h2>
            <p className="mt-3 text-white/75 max-w-xl">
              Ministries, development partners and school groups commission readiness studies, evaluations and
              policy briefs through GSSI.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/gssi" className="btn-accent">Explore GSSI</Link>
            <Link to="/contact" className="btn-ghost-light">Contact the team</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
