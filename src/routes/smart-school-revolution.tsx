import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { ArrowRight, Megaphone, CalendarDays, Route as RouteIcon, Video, Lightbulb, Trophy, BookOpenText } from "lucide-react";

const TITLE = "The Smart School Revolution | Geekie I-Solutions";
const DESC =
  "A long-term movement to advance digital transformation across African education — summits, roadshows, webinars, innovation challenges and transformation stories led by Geekie I-Solutions Limited.";

export const Route = createFileRoute("/smart-school-revolution")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "The Smart School Revolution" },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://geekie.lovable.app/smart-school-revolution" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "The Smart School Revolution" },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://geekie.lovable.app/smart-school-revolution" }],
  }),
  component: RevolutionPage,
});

const manifesto = [
  "Every African child deserves to learn in an institution that knows them by data, not by guesswork.",
  "Digital transformation is a leadership decision before it is a technology purchase.",
  "Teachers should be supported by intelligent tools, never replaced by them.",
  "School data belongs to the school, and must be governed responsibly.",
  "Transformation must be measurable, certifiable and repeatable — not a slogan.",
];

const activities = [
  { icon: CalendarDays, title: "Annual Smart School Summit", body: "A yearly gathering of school leaders, policymakers, researchers and technology partners." },
  { icon: RouteIcon, title: "Roadshows", body: "Regional sessions taking Smart School practice directly to school communities." },
  { icon: Video, title: "Webinars", body: "Practical online clinics for principals, teachers and administrators." },
  { icon: Lightbulb, title: "Innovation Challenges", body: "Challenges inviting students and educators to build solutions for their own schools." },
  { icon: Trophy, title: "Awards", body: "Recognising institutions and individuals leading transformation, through GSSI." },
  { icon: BookOpenText, title: "Transformation Stories", body: "Documented journeys from paper-based operations to certified Smart Schools." },
];

function RevolutionPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow={undefined}
        title={<>Join the <span className="text-gradient">Smart School Revolution</span></>}
        description="A movement, not a campaign. We are working with schools, educators, governments and partners to make digitally transformed, AI-enabled education the norm across Africa — school by school, state by state."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn-accent">Join the Movement <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/sstf" className="btn-ghost-light">See the Framework</Link>
        </div>
      </PageHeader>

      <section className="container-x py-20 grid lg:grid-cols-[1fr_1.1fr] gap-12">
        <div>
          <span className="eyebrow" style={{ color: "var(--deep)", background: "color-mix(in oklch, var(--deep) 8%, transparent)", borderColor: "color-mix(in oklch, var(--deep) 20%, transparent)" }}>
            <Megaphone className="h-3 w-3" /> Movement Statement
          </span>
          <h2 className="mt-5 font-display text-3xl md:text-4xl font-bold">
            African education does not need more software. It needs a new operating standard.
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            The Smart School Revolution exists to move institutions from fragmented digitisation to a coherent,
            intelligent, accountable way of running a school — and to make that standard visible, teachable and
            certifiable.
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-8 shadow-card">
          <h3 className="font-display text-2xl font-bold">Our manifesto</h3>
          <ol className="mt-6 space-y-4">
            {manifesto.map((m, i) => (
              <li key={m} className="flex gap-4">
                <span className="font-display text-lg font-bold text-[color:var(--ember)]">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-muted-foreground">{m}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-20">
          <h2 className="font-display text-3xl md:text-4xl font-bold">How the movement shows up</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activities.map(({ icon: Icon, title, body }) => (
              <article key={title} className="rounded-2xl border border-border bg-card p-7 shadow-card">
                <Icon className="h-6 w-6 text-[color:var(--deep)]" />
                <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 text-xs text-muted-foreground">
            Dates for upcoming summits, roadshows and webinars are announced on this page and through our newsletter.
          </p>
        </div>
      </section>

      <section className="container-x py-20">
        <div className="surface-deep rounded-3xl px-8 md:px-14 py-14 shadow-glow">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white max-w-2xl">
            Bring the revolution to your school or state.
          </h2>
          <p className="mt-4 text-white/75 max-w-2xl">
            Schools, government agencies, NGOs and development partners are welcome to partner with us.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contact" className="btn-accent">Partner With Us</Link>
            <Link to="/gportal" className="btn-ghost-light">Explore GPortal Suite</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
