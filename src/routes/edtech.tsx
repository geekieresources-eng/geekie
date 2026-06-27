import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { GraduationCap, BookOpen, Compass, School, MonitorPlay, ArrowRight, CheckCircle2, Play, Mail } from "lucide-react";

export const Route = createFileRoute("/edtech")({
  head: () => ({
    meta: [
      { title: "EdTech Services — Geekie I-Solutions" },
      { name: "description", content: "Intelligent EdTech platforms: Student Management Systems, LMS, AI Career Guidance, School Portals, and educational software." },
      { property: "og:title", content: "EdTech Services — Geekie I-Solutions" },
      { property: "og:description", content: "Software that powers modern schools, universities, and training providers." },
      { property: "og:url", content: "/edtech" },
    ],
    links: [{ rel: "canonical", href: "/edtech" }],
  }),
  component: EdTechPage,
});

const products = [
  {
    id: "sms",
    icon: School,
    title: "Student Management Systems",
    overview: "End-to-end student lifecycle platform: admissions, records, fees, attendance, results, and parent communication in one secure system.",
    features: ["Admissions & enrollment workflow", "Attendance & timetabling", "Fees, invoicing & receipts", "Grading, transcripts & report cards", "Parent / guardian portal", "Role-based access & audit logs"],
    benefits: ["Cut administrative time by up to 60%", "Real-time visibility for leadership", "Better parent engagement", "Compliance-ready record keeping"],
  },
  {
    id: "lms",
    icon: BookOpen,
    title: "Learning Management Platforms",
    overview: "Modern LMS for blended and online learning — courses, assessments, certifications, and analytics, mobile-first by default.",
    features: ["Course authoring & cohorts", "Live, recorded & self-paced delivery", "Quizzes, assignments & proctoring", "Certificates & digital badges", "Discussion forums & messaging", "Learning analytics dashboard"],
    benefits: ["Scale training without scaling cost", "Higher completion via engagement tools", "Evidence-based curriculum decisions", "Brandable, white-label deployment"],
  },
  {
    id: "career",
    icon: Compass,
    title: "AI Career Guidance Systems",
    overview: "AI-driven career discovery that matches students and graduates with pathways, courses, and opportunities based on aptitude and interest.",
    features: ["Aptitude & interest assessments", "AI career recommendation engine", "Skill-gap analysis", "Curated course & internship matches", "Mentor connection workflow", "Counsellor dashboard"],
    benefits: ["Reduce wrong-career drop-off", "Personalised guidance at scale", "Data for school placement teams", "Stronger graduate outcomes"],
  },
  {
    id: "portal",
    icon: MonitorPlay,
    title: "School Portals",
    overview: "Branded web portals that unify announcements, calendars, admissions, e-learning, and community for institutions.",
    features: ["CMS-driven content & news", "Online admissions & forms", "Integrated SMS / LMS modules", "Events & calendar sync", "Alumni & community spaces", "Multi-site / multi-campus support"],
    benefits: ["A single front door for stakeholders", "Reduced enquiry overhead", "Stronger institutional brand", "Mobile-friendly, accessible UI"],
  },
  {
    id: "software",
    icon: GraduationCap,
    title: "Educational Software Solutions",
    overview: "Bespoke EdTech products — exam systems, computer-based testing, e-libraries, lab simulators, and AI tutors — built to specification.",
    features: ["Custom CBT & exam engines", "E-libraries & digital repositories", "Virtual labs & simulators", "AI tutoring & chat assistants", "Integration with existing systems", "Security & data-residency options"],
    benefits: ["Fits your exact pedagogy", "Future-proof, owned IP", "Seamless integration", "Built for African connectivity realities"],
  },
];

function EdTechPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="EdTech Services"
        title={<>Intelligent platforms for <span className="text-gradient">modern education</span>.</>}
        description="Geekie I-Solutions develops EdTech that improves learning, administration, career guidance, and digital education delivery — for schools, universities, and training providers."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn-accent">Talk to our EdTech team</Link>
          <Link to="/academy" className="btn-ghost-light">Train your educators</Link>
        </div>
      </PageHeader>

      <section className="container-x py-20 space-y-20">
        {products.map((p, i) => {
          const Icon = p.icon;
          const demoMail = `mailto:geekiesolutions@gmail.com?subject=${encodeURIComponent(`Demo request: ${p.title}`)}&body=${encodeURIComponent(`Hello Geekie I-Solutions,\n\nPlease schedule a demo of ${p.title}.\n\nOrganisation:\nRole:\nPhone:\nPreferred date / time:\n\nThank you.`)}`;
          const contactMail = `mailto:geekiesolutions@gmail.com?subject=${encodeURIComponent(`Enquiry: ${p.title}`)}`;
          return (
            <article key={p.id} id={p.id} className="grid lg:grid-cols-[1fr_1.4fr] gap-10 items-start scroll-mt-24">
              <div>
                <div className="h-14 w-14 rounded-2xl grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white shadow-glow">
                  <Icon className="h-7 w-7" />
                </div>
                <div className="mt-4 text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">0{i + 1} · EdTech Product</div>
                <h2 className="mt-2 font-display text-3xl md:text-4xl font-bold">{p.title}</h2>
                <p className="mt-3 text-muted-foreground text-lg leading-relaxed">{p.overview}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={demoMail} className="btn-primary text-sm"><Play className="h-4 w-4" /> Request demo</a>
                  <a href={contactMail} className="btn-ghost-light text-sm" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}><Mail className="h-4 w-4" /> Contact sales</a>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                  <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--deep)] font-semibold">Features</div>
                  <ul className="mt-3 space-y-2 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-[color:var(--sky-bright)] mt-0.5 shrink-0" /> {f}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                  <div className="text-xs uppercase tracking-[0.16em] text-[color:var(--ember)] font-semibold">Benefits</div>
                  <ul className="mt-3 space-y-2 text-sm">
                    {p.benefits.map((b) => (
                      <li key={b} className="flex gap-2"><ArrowRight className="h-4 w-4 text-[color:var(--ember)] mt-0.5 shrink-0" /> {b}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="container-x pb-24">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-14 text-white relative overflow-hidden shadow-glow">
          <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[color:var(--ember)] opacity-30 blur-3xl" />
          <h2 className="font-display text-3xl md:text-4xl font-bold max-w-2xl">Bringing EdTech to your institution?</h2>
          <p className="mt-3 text-white/75 max-w-2xl">Tell us about your scale, learners, and timeline. We'll scope an EdTech roadmap that fits.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/contact" className="btn-accent">Start a conversation</Link>
            <Link to="/solutions" className="btn-ghost-light">See all solutions</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
