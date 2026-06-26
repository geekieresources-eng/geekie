import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { User } from "lucide-react";

export const Route = createFileRoute("/leadership")({
  head: () => ({
    meta: [
      { title: "Leadership & Governance — Geekie I-Solutions" },
      { name: "description", content: "Meet the Board of Directors, Advisory Board, and Leadership Team of Geekie I-Solutions Limited." },
      { property: "og:title", content: "Leadership & Governance — Geekie I-Solutions" },
      { property: "og:description", content: "Board of Directors, Advisory Board, and Leadership Team." },
      { property: "og:url", content: "/leadership" },
    ],
    links: [{ rel: "canonical", href: "/leadership" }],
  }),
  component: LeadershipPage,
});

const board = [
  { name: "Mr. Christian Akpan", role: "Founder & CEO", bio: "Technology entrepreneur, software engineer, data scientist, and AI specialist with 20+ years' experience." },
  { name: "Board Member", role: "Non-Executive Director", bio: "Profile coming soon — appointed to oversee governance and strategy." },
  { name: "Board Member", role: "Non-Executive Director", bio: "Profile coming soon — focused on growth, partnerships, and risk." },
];

const advisory = [
  { name: "Advisor", role: "Technology Advisor", bio: "Senior practitioner advising on AI, software, and platform strategy." },
  { name: "Advisor", role: "Education Advisor", bio: "Education leader advising on curriculum, partnerships, and learner outcomes." },
  { name: "Advisor", role: "Business Advisor", bio: "Executive advising on commercial strategy and enterprise engagement." },
];

const team = [
  { name: "Head of Engineering", role: "Engineering" },
  { name: "Head of AI Research", role: "Research & AI" },
  { name: "Head of Academy", role: "Education" },
  { name: "Head of Operations", role: "Operations" },
];

function Card({ name, role, bio }: { name: string; role: string; bio?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
      <div className="h-14 w-14 rounded-full grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white">
        <User className="h-7 w-7" />
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold">{name}</h3>
      <div className="text-sm text-[color:var(--deep)] font-medium">{role}</div>
      {bio && <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{bio}</p>}
    </div>
  );
}

function LeadershipPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Leadership & Governance"
        title={<>The people behind <span className="text-gradient">Geekie I-Solutions</span>.</>}
        description="Our governance, advisory, and operating teams bring engineering depth, research credibility, and business judgement."
      />
      <section className="container-x py-16 space-y-16">
        {[
          { t: "Board of Directors", items: board },
          { t: "Advisory Board", items: advisory },
          { t: "Leadership Team", items: team },
        ].map((g) => (
          <div key={g.t}>
            <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">{g.t}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {g.items.map((p) => <Card key={p.name + p.role} {...p} />)}
            </div>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}
