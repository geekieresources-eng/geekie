import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { GraduationCap, Code2, Brain, BarChart3, Sparkles, ArrowRight, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/solutions")({
  head: () => ({
    meta: [
      { title: "Solutions — Geekie I-Solutions" },
      { name: "description", content: "Enterprise software, EdTech, data science & AI, business analytics, and digital transformation consulting." },
      { property: "og:title", content: "Technology Solutions — Geekie I-Solutions" },
      { property: "og:description", content: "A complete digital stack for the next generation of enterprise." },
      { property: "og:url", content: "/solutions" },
    ],
    links: [{ rel: "canonical", href: "/solutions" }],
  }),
  component: SolutionsPage,
});

const sections = [
  {
    id: "edtech",
    icon: GraduationCap,
    title: "EdTech Platform",
    intro: "Modern learning infrastructure for schools, universities, and training providers.",
    items: ["Student Management Systems", "Learning Platforms", "Career Guidance Systems", "Education Portals", "AI Learning Systems"],
  },
  {
    id: "software",
    icon: Code2,
    title: "Software Engineering",
    intro: "Bespoke products and enterprise systems engineered for scale.",
    items: ["Enterprise Applications", "ERP Systems", "SmartPractice Pro", "Business Websites", "Mobile Applications", "Custom Software"],
  },
  {
    id: "ai",
    icon: Brain,
    title: "Data Science & AI",
    intro: "Turn data into intelligence, and intelligence into automation.",
    items: ["Machine Learning", "Predictive Models", "AI Systems", "Process Automation", "Research Analytics"],
  },
  {
    id: "analytics",
    icon: BarChart3,
    title: "Business Analytics",
    intro: "Dashboards and decision systems your leadership will actually use.",
    items: ["Executive Dashboards", "BI Systems", "Data Visualization", "Decision Intelligence"],
  },
  {
    id: "consulting",
    icon: Sparkles,
    title: "Digital Transformation Consulting",
    intro: "Strategy, automation, and change — end to end.",
    items: ["Business Automation", "AI Strategy", "Technology Consulting", "Process Optimization"],
  },
  {
    id: "security",
    icon: ShieldCheck,
    title: "Cybersecurity",
    intro: "Protect what you've built. Stay ahead of what's next.",
    items: ["Security Architecture", "Risk Assessment", "Incident Response", "Security Awareness Training"],
  },
];

function SolutionsPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Solutions"
        title={<>Intelligent systems that move <span className="text-gradient">your business forward</span>.</>}
        description="Six integrated practice areas — engineered, researched, and deployed by a single team."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn-accent">Start a project</Link>
          <Link to="/academy" className="btn-ghost-light">Train your team</Link>
        </div>
      </PageHeader>

      <section className="container-x py-20 space-y-16">
        {sections.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={s.id} id={s.id} className="grid lg:grid-cols-[1fr_1.4fr] gap-10 items-start scroll-mt-24">
              <div>
                <div className="h-14 w-14 rounded-2xl grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white shadow-glow">
                  <Icon className="h-7 w-7" />
                </div>
                <h2 className="mt-5 font-display text-3xl md:text-4xl font-bold">{s.title}</h2>
                <p className="mt-3 text-muted-foreground text-lg">{s.intro}</p>
                <Link to="/contact" className="mt-5 inline-flex items-center gap-2 text-[color:var(--deep)] font-semibold">
                  Talk to our team <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {s.items.map((item) => (
                  <div key={item} className="rounded-xl border border-border bg-card px-5 py-4 shadow-card">
                    <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground font-semibold">
                      0{i + 1}
                    </div>
                    <div className="mt-1 font-display text-lg font-semibold">{item}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </SiteLayout>
  );
}
