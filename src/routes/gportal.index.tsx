import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import {
  ArrowRight, ClipboardList, MonitorCheck, Wallet, BookOpen, CalendarCheck,
  Compass, Sparkles, LayoutGrid, Users, LineChart, Search, Brain, Table2,
  TrendingUp, FileBarChart,
} from "lucide-react";

const TITLE = "GPortal Suite — Africa's AI-Powered School Digital Operating System";
const DESC =
  "GPortal Suite unifies results, examinations, finance, attendance, career guidance, AI lesson planning and analytics into one intelligent operating system for schools.";

export const Route = createFileRoute("/gportal/")({
  head: () => ({
    meta: [
      { title: "GPortal Suite — AI-Powered School Operating System | Geekie I-Solutions" },
      { name: "description", content: DESC },
      { property: "og:type", content: "product" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://geekie.lovable.app/gportal" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://geekie.lovable.app/gportal" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "GPortal Suite",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          description: DESC,
          publisher: { "@type": "Organization", name: "Geekie I-Solutions Limited" },
        }),
      },
    ],
  }),
  component: GPortalPage,
});

const modules = [
  { icon: ClipboardList, title: "Student Result Management", outcome: "Results computed, approved and released in hours instead of weeks — with a permanent academic record for every learner." },
  { icon: MonitorCheck, title: "CBT Examination Management", outcome: "Schools run secure computer-based tests at scale and prepare students for national digital examinations." },
  { icon: Wallet, title: "Finance & Fee Management", outcome: "Bursars see every naira in real time; parents get transparent invoices and receipts." },
  { icon: BookOpen, title: "Assignment Management", outcome: "Teachers set, collect and grade work digitally, and learning continues beyond the classroom." },
  { icon: CalendarCheck, title: "Attendance Management", outcome: "Absence patterns surface early enough for the school to intervene, not just report." },
  { icon: Compass, title: "CareerAid Clinic", outcome: "Every student leaves with an evidence-based career direction instead of a guess." },
  { icon: Sparkles, title: "AI Lesson Planner", outcome: "Curriculum-aligned lesson plans in minutes, freeing teachers to teach." },
  { icon: LayoutGrid, title: "Curriculum Planner", outcome: "Scheme of work, coverage and pacing tracked across terms and classes." },
  { icon: Users, title: "Stakeholder Engagement", outcome: "Management, staff, parents and proprietors work from one shared source of truth." },
  { icon: Users, title: "Parent Portal", outcome: "Parents follow progress, attendance and fees without visiting the school office." },
  { icon: LineChart, title: "AI Analytics Dashboard", outcome: "Leadership decisions are grounded in live institutional data, not intuition." },
  { icon: Search, title: "Student Result Checker", outcome: "Secure self-service result access that removes queues and paperwork." },
  { icon: Brain, title: "Academic Intelligence", outcome: "Subject, class and teacher performance patterns made visible and comparable." },
  { icon: Table2, title: "Broadsheet System", outcome: "Whole-cohort performance on one sheet, generated automatically." },
  { icon: TrendingUp, title: "Predictive Analytics", outcome: "At-risk learners identified before failure, not after results are published." },
  { icon: FileBarChart, title: "School Reports", outcome: "Board-ready academic, financial and operational reporting on demand." },
];

const journey = [
  { stage: "Traditional School", note: "Paper registers, manual broadsheets, scattered records." },
  { stage: "Digital School", note: "Core processes move online; data becomes retrievable." },
  { stage: "Smart School", note: "Systems connect; leadership decides from live dashboards." },
  { stage: "AI-Powered School", note: "Intelligence predicts, recommends and personalises learning." },
];

function GPortalPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="GPortal Suite"
        title={<>Africa's AI-Powered <span className="text-gradient">School Digital Operating System</span></>}
        description="GPortal Suite is not school management software. It is the operating system a modern school runs on — one connected environment for administration, academics, finance, communication, career guidance and artificial intelligence."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/demo" className="btn-accent">Book a Demo <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/schooldos" className="btn-ghost-light">What is SchoolDOS™?</Link>
        </div>
      </PageHeader>

      {/* Origin */}
      <section className="border-b border-border bg-muted/40">
        <div className="container-x py-10 text-sm text-muted-foreground max-w-3xl">
          GPortal Suite evolved from <strong className="text-foreground">CareerAid Clinic</strong>, our career-guidance
          platform for secondary schools. Working inside schools showed us that career decisions, academic records,
          attendance and finance were all part of one problem — so we built one system to solve it.
        </div>
      </section>

      {/* Modules */}
      <section className="container-x py-20">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl md:text-5xl font-bold">Sixteen modules. One operating system.</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Each module is useful alone and transformative together. What matters is not the feature — it is the outcome
            it produces for the institution.
          </p>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map(({ icon: Icon, title, outcome }) => (
            <article key={title} className="rounded-2xl border border-border bg-card p-7 shadow-card">
              <div className="h-11 w-11 rounded-xl grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{outcome}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Transformation journey */}
      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-20">
          <h2 className="font-display text-3xl md:text-4xl font-bold">The transformation journey</h2>
          <div className="mt-10 grid md:grid-cols-4 gap-4">
            {journey.map((j, i) => (
              <div key={j.stage} className="relative rounded-2xl border border-border bg-card p-6 shadow-card">
                <div className="text-xs font-semibold tracking-[0.18em] uppercase text-[color:var(--ember)]">Stage {i + 1}</div>
                <div className="mt-2 font-display text-lg font-semibold">{j.stage}</div>
                <p className="mt-2 text-sm text-muted-foreground">{j.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-14 shadow-glow flex flex-col lg:flex-row lg:items-center gap-8 justify-between">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white">See GPortal Suite in your school.</h2>
            <p className="mt-3 text-white/75 max-w-xl">A guided walkthrough with your own academic calendar, classes and reporting requirements.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/demo" className="btn-accent">Book a Demo</Link>
            <Link to="/sstf" className="btn-ghost-light">Explore SSTF®</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
