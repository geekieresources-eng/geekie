import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { GPORTAL_MODULES, getModule, type GPortalModule } from "@/lib/gportal-modules";
import {
  ArrowRight, ArrowLeft, Check, ClipboardList, MonitorCheck, Wallet, BookOpen,
  CalendarCheck, Compass, Sparkles, LayoutGrid, Users, UserRound, LineChart,
  Search, Brain, Table2, TrendingUp, FileBarChart, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  ClipboardList, MonitorCheck, Wallet, BookOpen, CalendarCheck, Compass, Sparkles,
  LayoutGrid, Users, UserRound, LineChart, Search, Brain, Table2, TrendingUp, FileBarChart,
};

const SITE = "https://geekie.lovable.app";

export const Route = createFileRoute("/gportal/$module")({
  loader: ({ params }) => {
    const mod = getModule(params.module);
    if (!mod) throw notFound();
    return { mod };
  },
  head: ({ params, loaderData }) => {
    const mod = loaderData?.mod;
    if (!mod) {
      return { meta: [{ title: "Module not found — GPortal Suite" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${mod.title} — GPortal Suite | Geekie I-Solutions`;
    const url = `${SITE}/gportal/${params.module}`;
    return {
      meta: [
        { title },
        { name: "description", content: mod.outcome },
        { property: "og:type", content: "product" },
        { property: "og:title", content: title },
        { property: "og:description", content: mod.outcome },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: mod.outcome },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: `${mod.title} — GPortal Suite`,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            description: mod.summary,
            url,
            publisher: { "@type": "Organization", name: "Geekie I-Solutions Limited", url: SITE },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: mod.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "GPortal Suite", item: `${SITE}/gportal` },
              { "@type": "ListItem", position: 2, name: mod.title, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: ModulePage,
  notFoundComponent: ModuleNotFound,
});

function ModuleNotFound() {
  return (
    <SiteLayout>
      <PageHeader eyebrow="GPortal Suite" title="Module not found" description="That module does not exist. Browse the full suite instead." />
      <section className="container-x py-16">
        <Link to="/gportal" className="btn-primary">All modules <ArrowRight className="h-4 w-4" /></Link>
      </section>
    </SiteLayout>
  );
}

function ModulePage() {
  const { mod } = Route.useLoaderData() as { mod: GPortalModule };
  const Icon = ICONS[mod.icon] ?? ClipboardList;

  const index = GPORTAL_MODULES.findIndex((m) => m.slug === mod.slug);
  const others = [...GPORTAL_MODULES.slice(index + 1), ...GPORTAL_MODULES.slice(0, index)].slice(0, 3);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="GPortal Suite Module"
        title={<>{mod.title}</>}
        description={mod.outcome}
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/demo" className="btn-accent">Book a Demo <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/contact" className="btn-ghost-light">Request a consultation</Link>
        </div>
      </PageHeader>

      <section className="container-x py-6">
        <Link to="/gportal" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> All 16 modules
        </Link>
      </section>

      {/* Illustration + summary */}
      <section className="container-x pb-16 grid lg:grid-cols-[1fr_1.1fr] gap-10 items-center">
        <div
          aria-hidden="true"
          className="relative rounded-3xl border border-border overflow-hidden shadow-card surface-deep aspect-[4/3] grid place-items-center"
        >
          <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,.25)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.25)_1px,transparent_1px)] [background-size:38px_38px]" />
          <div className="relative text-center px-8">
            <div className="mx-auto h-20 w-20 rounded-2xl grid place-items-center bg-white/12 backdrop-blur text-white">
              <Icon className="h-9 w-9" />
            </div>
            <div className="mt-5 font-display text-xl font-semibold text-white">{mod.title}</div>
            <div className="mt-1 text-xs uppercase tracking-[0.2em] text-white/60">Inside GPortal Suite</div>
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">What this module does</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">{mod.summary}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {mod.audience.map((a) => (
              <span key={a} className="rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium">{a}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-16 grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="font-display text-2xl font-bold">Capabilities</h2>
            <ul className="mt-5 space-y-3">
              {mod.capabilities.map((c) => (
                <li key={c} className="flex gap-3 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 mt-0.5 shrink-0 text-[color:var(--ember)]" /> {c}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold">Outcomes for the institution</h2>
            <ul className="mt-5 space-y-4">
              {mod.results.map((r) => (
                <li key={r} className="rounded-xl border border-border bg-card p-4 text-sm shadow-card">{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x py-16">
        <h2 className="font-display text-2xl font-bold">Frequently asked</h2>
        <div className="mt-6 grid md:grid-cols-2 gap-5">
          {mod.faqs.map((f) => (
            <article key={f.q} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h3 className="font-display text-base font-semibold">{f.q}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Related */}
      <section className="container-x pb-16">
        <h2 className="font-display text-xl font-bold">Explore related modules</h2>
        <div className="mt-5 grid sm:grid-cols-3 gap-4">
          {others.map((o) => {
            const OIcon = ICONS[o.icon] ?? ClipboardList;
            return (
              <Link
                key={o.slug}
                to="/gportal/$module"
                params={{ module: o.slug }}
                className="rounded-2xl border border-border bg-card p-5 shadow-card hover:border-[color:var(--sky-bright)] transition-colors"
              >
                <OIcon className="h-5 w-5 text-[color:var(--deep)]" />
                <div className="mt-3 font-display font-semibold text-sm">{o.title}</div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-3">{o.outcome}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="container-x pb-20">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-12 shadow-glow flex flex-col lg:flex-row lg:items-center gap-8 justify-between">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white">See {mod.title} with your own data.</h2>
            <p className="mt-3 text-white/75 max-w-xl">A guided walkthrough configured around your classes, policy and reporting requirements.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/demo" className="btn-accent">Book a Demo</Link>
            <Link to="/contact" className="btn-ghost-light">Request a consultation</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
