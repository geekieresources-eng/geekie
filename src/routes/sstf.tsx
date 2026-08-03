import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { ArrowRight, ClipboardCheck, Map, Rocket, Users, Brain, BadgeCheck } from "lucide-react";

const TITLE = "Smart School Transformation Framework (SSTF®) | Geekie I-Solutions";
const DESC =
  "SSTF® is Geekie I-Solutions' six-stage methodology for guiding schools through digital transformation: readiness assessment, roadmap, deployment, capacity building, AI adoption and Smart School certification.";

export const Route = createFileRoute("/sstf")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:title", content: "SSTF® — Smart School Transformation Framework" },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://geekie.lovable.app/sstf" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "SSTF® — Smart School Transformation Framework" },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://geekie.lovable.app/sstf" }],
  }),
  component: SstfPage,
});

const stages = [
  { icon: ClipboardCheck, title: "Digital Readiness Assessment", body: "We audit infrastructure, processes, data maturity, staff capability and leadership readiness, then benchmark the institution.", deliverable: "Digital Readiness Report & maturity score" },
  { icon: Map, title: "Transformation Roadmap", body: "A sequenced, budgeted plan matched to the school's calendar, priorities and capacity — not a generic checklist.", deliverable: "Costed multi-term roadmap" },
  { icon: Rocket, title: "Platform Deployment", body: "GPortal Suite is configured to the school's structure: classes, subjects, grading policy, fee structure and reporting.", deliverable: "Live SchoolDOS™ environment" },
  { icon: Users, title: "Capacity Building", body: "Structured training for administrators, teachers, bursars and support staff until the system is genuinely used.", deliverable: "Trained and certified staff cohort" },
  { icon: Brain, title: "AI Adoption", body: "Introduce AI lesson planning, analytics and predictive insight once clean institutional data exists to power it.", deliverable: "AI adoption plan & active dashboards" },
  { icon: BadgeCheck, title: "Smart School Certification", body: "Independent assessment against the SSTF® criteria, awarded through the GPortal Smart School Institute.", deliverable: "Smart School Certification" },
];

function SstfPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Proprietary Methodology"
        title={<>The Smart School <span className="text-gradient">Transformation Framework</span> (SSTF®)</>}
        description="Technology alone does not transform a school. SSTF® is the six-stage methodology we use to take an institution from paper-based operations to a certified, AI-enabled Smart School."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn-accent">Request a Consultation <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/gssi" className="btn-ghost-light">About GSSI Certification</Link>
        </div>
      </PageHeader>

      <section className="container-x py-20">
        <ol className="relative space-y-6 border-l border-border pl-6 md:pl-10">
          {stages.map(({ icon: Icon, title, body, deliverable }, i) => (
            <li key={title} className="relative rounded-2xl border border-border bg-card p-7 shadow-card">
              <span className="absolute -left-[2.1rem] md:-left-[3.1rem] top-8 h-9 w-9 rounded-full grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white">
                <Icon className="h-4 w-4" />
              </span>
              <div className="text-xs font-semibold tracking-[0.18em] uppercase text-[color:var(--ember)]">Stage {i + 1}</div>
              <h2 className="mt-2 font-display text-xl md:text-2xl font-semibold">{title}</h2>
              <p className="mt-3 text-muted-foreground leading-relaxed">{body}</p>
              <div className="mt-4 inline-flex rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium">
                Deliverable: {deliverable}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-16 grid md:grid-cols-3 gap-6">
          {[
            { t: "Evidence first", d: "Every engagement starts with measurement, so progress can be demonstrated rather than claimed." },
            { t: "People before platforms", d: "Adoption is a capacity problem before it is a software problem. Training is a stage, not an afterthought." },
            { t: "Certification as accountability", d: "Certification gives leadership, parents and partners a verifiable standard to point to." },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border border-border bg-card p-7 shadow-card">
              <div className="font-display text-lg font-semibold">{x.t}</div>
              <p className="mt-2 text-sm text-muted-foreground">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-14 shadow-glow flex flex-col lg:flex-row gap-8 lg:items-center justify-between">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white max-w-2xl">
            Begin with a Digital Readiness Assessment.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="btn-accent">Request Consultation</Link>
            <Link to="/demo" className="btn-ghost-light">Book a Demo</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
