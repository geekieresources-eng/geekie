import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { ArrowRight, BadgeCheck, Brain, UserCog, Shield, BookOpen, BarChart3, Trophy, Briefcase } from "lucide-react";

const TITLE = "GPortal Smart School Institute (GSSI) | Geekie I-Solutions";
const DESC =
  "GSSI is the training, certification and research arm of Geekie I-Solutions Limited — certifying Smart Schools, AI Teachers, Digital Principals and Digital Administrators across Africa.";

export const Route = createFileRoute("/gssi")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:title", content: "GPortal Smart School Institute (GSSI)" },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://geekie.lovable.app/gssi" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "GPortal Smart School Institute (GSSI)" },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://geekie.lovable.app/gssi" }],
  }),
  component: GssiPage,
});

const certifications = [
  { icon: BadgeCheck, title: "Smart School Certification", body: "Institution-level certification awarded on assessment against the SSTF® criteria." },
  { icon: Brain, title: "AI Teacher Certification", body: "For teachers using AI responsibly for planning, differentiation and assessment." },
  { icon: UserCog, title: "Digital Principal Certification", body: "For school leaders driving digital strategy, governance and data-led decisions." },
  { icon: Shield, title: "Digital Administrator Certification", body: "For registrars, bursars and administrators operating the school's digital systems." },
];

const programmes = [
  { icon: BookOpen, title: "Research Publications", body: "Applied research on educational technology, AI adoption and school transformation in African contexts." },
  { icon: BarChart3, title: "Annual Smart School Index", body: "A yearly benchmark of digital maturity across participating institutions." },
  { icon: Trophy, title: "Annual Smart School Awards", body: "Recognising schools, leaders and teachers advancing digital transformation." },
  { icon: Briefcase, title: "Executive Education", body: "Short leadership programmes for proprietors, boards and education policymakers." },
];

function GssiPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="GPortal Smart School Institute"
        title={<>Building the people who will run <span className="text-gradient">Africa's Smart Schools</span></>}
        description="GSSI is the training, certification, research and leadership arm of Geekie I-Solutions Limited. Software changes what a school can do; GSSI changes what its people can do with it."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/academy" className="btn-accent">Browse Programmes <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/contact" className="btn-ghost-light">Certify My School</Link>
        </div>
      </PageHeader>

      <section className="container-x py-20">
        <h2 className="font-display text-3xl md:text-4xl font-bold">Certifications</h2>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          Four certification tracks covering the institution and the roles that carry its transformation.
        </p>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {certifications.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-2xl border border-border bg-card p-7 shadow-card">
              <div className="h-11 w-11 rounded-xl grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-20">
          <h2 className="font-display text-3xl md:text-4xl font-bold">Research, benchmarks and leadership</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {programmes.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-2xl border border-border bg-card p-7 shadow-card">
                <Icon className="h-6 w-6 text-[color:var(--ember)]" />
                <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 text-xs text-muted-foreground">
            Institute programmes are delivered progressively; contact us for the current cohort calendar and
            certification criteria.
          </p>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-14 shadow-glow flex flex-col lg:flex-row gap-8 lg:items-center justify-between">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white max-w-2xl">
            Train your team. Certify your institution.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="btn-accent">Talk to GSSI</Link>
            <Link to="/sstf" className="btn-ghost-light">See the SSTF® stages</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
