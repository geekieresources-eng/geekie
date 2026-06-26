import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Briefcase, GraduationCap, Sparkles, Mail } from "lucide-react";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Careers — Geekie I-Solutions" },
      { name: "description", content: "Jobs, internships, and graduate programs at Geekie I-Solutions Limited. Build your career at a global technology innovation company." },
      { property: "og:title", content: "Careers — Geekie I-Solutions" },
      { property: "og:description", content: "Jobs, internships, and graduate programs." },
      { property: "og:url", content: "/careers" },
    ],
    links: [{ rel: "canonical", href: "/careers" }],
  }),
  component: CareersPage,
});

const jobs = [
  { title: "Senior Full-Stack Engineer", type: "Full-time", location: "Hybrid · Abakaliki" },
  { title: "AI / Machine Learning Engineer", type: "Full-time", location: "Remote (Nigeria)" },
  { title: "Cybersecurity Analyst", type: "Full-time", location: "Hybrid · Abakaliki" },
  { title: "Product Designer (UI/UX)", type: "Full-time", location: "Remote" },
  { title: "Instructor — Software Engineering", type: "Contract", location: "Hybrid · Abakaliki" },
  { title: "Data Analyst", type: "Full-time", location: "Hybrid" },
];

function CareersPage() {
  const apply = (title: string) =>
    `mailto:geekiesolutions@gmail.com?subject=${encodeURIComponent(
      `Application: ${title}`,
    )}&body=${encodeURIComponent(
      `Hello Geekie I-Solutions,\n\nI'd like to apply for the ${title} role.\n\nFull Name:\nPhone:\nEmail:\nLinkedIn:\nPortfolio / GitHub:\n\nPlease attach your CV to this email.\n\nThank you.`,
    )}`;

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Careers"
        title={<>Build the technology <span className="text-gradient">Africa needs next</span>.</>}
        description="We're hiring engineers, researchers, designers, and educators who care about real impact."
      />

      <section className="container-x py-16 grid md:grid-cols-3 gap-5">
        {[
          { icon: Briefcase, t: "Full-time roles", d: "Engineering, AI, data, security, design, and product." },
          { icon: GraduationCap, t: "Internships", d: "6-month structured internships with real project ownership." },
          { icon: Sparkles, t: "Graduate Program", d: "12-month rotation across engineering, AI, and academy delivery." },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-7 shadow-card">
            <Icon className="h-6 w-6 text-[color:var(--ember)]" />
            <h3 className="mt-4 font-display text-xl font-semibold">{t}</h3>
            <p className="mt-2 text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <section className="container-x pb-20">
        <h2 className="font-display text-2xl md:text-3xl font-bold">Open positions</h2>
        <div className="mt-6 divide-y divide-border border border-border rounded-2xl bg-card shadow-card">
          {jobs.map((j) => (
            <div key={j.title} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5">
              <div>
                <div className="font-display text-lg font-semibold">{j.title}</div>
                <div className="text-sm text-muted-foreground">{j.type} · {j.location}</div>
              </div>
              <a href={apply(j.title)} className="btn-primary text-sm self-start sm:self-auto"><Mail className="h-4 w-4" /> Apply</a>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-muted/40 p-7 text-center">
          <p className="text-muted-foreground">Don't see the right role?</p>
          <a href="mailto:geekiesolutions@gmail.com?subject=General%20Application" className="mt-3 inline-flex btn-accent">
            <Mail className="h-4 w-4" /> Send a general application
          </a>
        </div>
      </section>
    </SiteLayout>
  );
}
