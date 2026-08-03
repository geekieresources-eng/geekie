import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { ArrowRight, Building2, GraduationCap, Wallet, MessagesSquare, Compass, Brain, LineChart, Scale } from "lucide-react";

const TITLE = "SchoolDOS™ — The School Digital Operating System";
const DESC =
  "SchoolDOS™ is Geekie I-Solutions' concept of a single digital operating system for schools — connecting administration, academics, finance, communication, career guidance, AI and analytics.";

export const Route = createFileRoute("/schooldos")({
  head: () => ({
    meta: [
      { title: "SchoolDOS™ — School Digital Operating System | Geekie I-Solutions" },
      { name: "description", content: DESC },
      { property: "og:type", content: "article" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://geekie.lovable.app/schooldos" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://geekie.lovable.app/schooldos" }],
  }),
  component: SchoolDosPage,
});

const layers = [
  { icon: Building2, title: "Administration", body: "Admissions, staff records, timetabling and institutional workflow in one governed environment." },
  { icon: GraduationCap, title: "Academics", body: "Curriculum, assessment, results and academic records connected end to end." },
  { icon: Wallet, title: "Finance", body: "Fees, invoicing, receipts and financial reporting tied directly to student records." },
  { icon: MessagesSquare, title: "Communication", body: "Management, teachers, parents and learners sharing one accurate flow of information." },
  { icon: Compass, title: "Career Guidance", body: "CareerAid Clinic embedded in the school's day-to-day, not delivered as a one-off seminar." },
  { icon: Brain, title: "Artificial Intelligence", body: "Lesson planning, personalisation and early-warning intelligence layered on real institutional data." },
  { icon: LineChart, title: "Analytics", body: "Academic, financial and operational performance visible in one dashboard." },
  { icon: Scale, title: "Decision Support", body: "Leadership makes evidence-based decisions with the whole institution in view." },
];

const problems = [
  "Result software that cannot talk to the fees system.",
  "Attendance in a register, performance in a spreadsheet, finance in a notebook.",
  "Data that only becomes visible at the end of term — when it is too late to act.",
  "Every new need answered by buying yet another disconnected tool.",
];

function SchoolDosPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="The SchoolDOS™ Concept"
        title={<>A school is an institution. It deserves an <span className="text-gradient">operating system</span>.</>}
        description="SchoolDOS™ — the School Digital Operating System — is our answer to a structural problem in African education: schools are digitising in fragments, and fragments do not compound."
      >
        <Link to="/gportal" className="btn-accent">See SchoolDOS in action <ArrowRight className="h-4 w-4" /></Link>
      </PageHeader>

      <section className="container-x py-20 grid lg:grid-cols-2 gap-12">
        <div>
          <h2 className="font-display text-3xl md:text-4xl font-bold">Why disconnected software fails schools</h2>
          <ul className="mt-6 space-y-3">
            {problems.map((p) => (
              <li key={p} className="flex gap-3 text-muted-foreground">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--ember)]" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-border bg-card p-8 shadow-card">
          <h2 className="font-display text-2xl font-bold">What an operating system changes</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            An operating system does not simply store data — it coordinates every process that depends on that data.
            When a result is approved, the broadsheet, the parent portal, the analytics dashboard and the career profile
            all update from the same event. Nothing is re-entered. Nothing drifts out of sync. The institution begins to
            behave as one system rather than several offices.
          </p>
        </div>
      </section>

      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-20">
          <h2 className="font-display text-3xl md:text-4xl font-bold">The eight layers SchoolDOS™ connects</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {layers.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <Icon className="h-6 w-6 text-[color:var(--deep)]" />
                <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-14 shadow-glow">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white max-w-2xl">
            GPortal Suite is our implementation of SchoolDOS™.
          </h2>
          <p className="mt-4 text-white/75 max-w-2xl">
            The concept explains why schools need one system. GPortal Suite is the system.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/gportal" className="btn-accent">Explore GPortal Suite</Link>
            <Link to="/demo" className="btn-ghost-light">Book a Demo</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
