import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Sparkles, Brain, Code2, Compass, Workflow, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/consultancy")({
  head: () => ({
    meta: [
      { title: "Consultancy Services — Geekie I-Solutions" },
      { name: "description", content: "Digital transformation, AI, software, technology strategy, and business automation consulting." },
      { property: "og:title", content: "Consultancy Services — Geekie I-Solutions" },
      { property: "og:description", content: "Strategy, architecture, and automation — end to end." },
      { property: "og:url", content: "/consultancy" },
    ],
    links: [{ rel: "canonical", href: "/consultancy" }],
  }),
  component: ConsultancyPage,
});

const services = [
  { icon: Sparkles, title: "Digital Transformation Consulting", desc: "Roadmaps that move organisations from manual operations to digital-first, AI-enabled enterprises." },
  { icon: Brain, title: "AI Consulting", desc: "AI strategy, model selection, data readiness, responsible-AI governance, and production deployment." },
  { icon: Code2, title: "Software Consulting", desc: "Architecture reviews, tech-stack decisions, build-vs-buy, and engineering team coaching." },
  { icon: Compass, title: "Technology Strategy", desc: "Align technology investment with business outcomes — three-year stacks, budgets, and KPIs." },
  { icon: Workflow, title: "Business Automation", desc: "Identify, design, and ship automation across operations, finance, HR, marketing, and customer ops." },
];

function ConsultancyPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Consultancy"
        title={<>Strategy and execution, from <span className="text-gradient">one accountable team</span>.</>}
        description="We help leaders make confident technology decisions — and then we build the systems that deliver them."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn-accent">Book a strategy session</Link>
          <Link to="/solutions" className="btn-ghost-light">See our delivery capabilities</Link>
        </div>
      </PageHeader>

      <section className="container-x py-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-border bg-card p-7 shadow-card">
            <div className="h-12 w-12 rounded-xl grid place-items-center bg-gradient-to-br from-[color:var(--ember)] to-[color:var(--sky-bright)] text-white">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      <section className="container-x pb-24">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-14 text-white relative overflow-hidden">
          <h2 className="font-display text-3xl md:text-4xl font-bold max-w-3xl">From boardroom strategy to production systems.</h2>
          <p className="mt-3 text-white/75 max-w-2xl">Our consultants are practitioners — engineers, data scientists, and product leads. The advice you get is the advice we'd act on ourselves.</p>
          <Link to="/contact" className="btn-accent mt-7 inline-flex">Engage our consultants <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </SiteLayout>
  );
}
