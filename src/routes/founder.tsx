import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Award, CheckCircle2, Mail } from "lucide-react";
import founder from "@/assets/founder.jpg.asset.json";

export const Route = createFileRoute("/founder")({
  head: () => ({
    meta: [
      { title: "Mr. Christian Akpan, Founder & CEO — Geekie I-Solutions" },
      { name: "description", content: "Mr. Christian Akpan is a technology entrepreneur, software engineer, data scientist, and AI specialist — Founder & CEO of Geekie I-Solutions Limited." },
      { property: "og:title", content: "Mr. Christian Akpan — Founder & CEO, Geekie I-Solutions" },
      { property: "og:description", content: "Two decades in technology and capacity building. 40,000+ trained across Nigeria." },
      { property: "og:image", content: founder.url },
      { property: "og:url", content: "/founder" },
    ],
    links: [{ rel: "canonical", href: "/founder" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Christian Akpan",
          jobTitle: "Founder & CEO",
          worksFor: { "@type": "Organization", name: "Geekie I-Solutions Limited" },
          image: founder.url,
          knowsAbout: ["Artificial Intelligence", "Machine Learning", "Software Engineering", "Data Science", "Cybersecurity", "Cloud Computing"],
        }),
      },
    ],
  }),
  component: FounderPage,
});

const expertise = [
  "Artificial Intelligence", "Machine Learning", "Deep Learning",
  "Software Engineering", "Data Science", "Cybersecurity",
  "Cloud Computing", "Business Analytics", "Research Methodology", "Technology Strategy",
];

const certifications = ["Microsoft", "IBM", "Cisco", "Meta", "CompTIA", "Coursera", "Udemy"];

function FounderPage() {
  return (
    <SiteLayout>
      <section className="surface-deep">
        <div className="container-x py-20 md:py-28 grid lg:grid-cols-[1fr_1.3fr] gap-12 items-center">
          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--ember)] opacity-40 blur-2xl" />
            <img
              src={founder.url}
              alt="Mr. Christian Akpan"
              className="relative rounded-3xl object-cover w-full aspect-[4/5] shadow-glow"
            />
          </div>
          <div>
            <span className="eyebrow"><Award className="h-3 w-3" /> Founder &amp; CEO</span>
            <h1 className="mt-5 font-display text-4xl md:text-6xl font-bold text-white">
              Mr. Christian <span className="text-gradient">Akpan</span>
            </h1>
            <p className="mt-3 text-[color:var(--sky-bright)] font-semibold tracking-wide">
              Technology Entrepreneur • Software Engineer • AI Specialist
            </p>
            <p className="mt-6 text-lg text-white/80 leading-relaxed">
              Mr. Christian Akpan is the Founder and CEO of Geekie I-Solutions Limited, a technology organisation focused
              on software innovation, AI adoption, technology education, analytics, and research-driven solutions.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="mailto:geekiesolutions@gmail.com" className="btn-accent"><Mail className="h-4 w-4" /> Contact the Founder</a>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-20 grid lg:grid-cols-[2fr_1fr] gap-12">
        <div className="space-y-5 text-lg leading-relaxed text-foreground/85">
          <h2 className="font-display text-3xl font-bold">Biography</h2>
          <p>
            With over two decades of experience in technology development and capacity building, Christian has trained
            more than 40,000 individuals across Nigeria, helping students, professionals, entrepreneurs, and
            organisations acquire future-ready digital skills.
          </p>
          <p>
            His work bridges software engineering practice, applied AI research, and digital education — a combination
            uniquely suited to the realities of building technology businesses in Africa today.
          </p>
          <p>
            His mission is simple: use technology and innovation to create opportunities, solve problems, and
            contribute to Africa's digital transformation.
          </p>

          <h3 className="font-display text-2xl font-bold pt-6">Areas of Expertise</h3>
          <ul className="grid sm:grid-cols-2 gap-2 not-prose">
            {expertise.map((e) => (
              <li key={e} className="flex items-center gap-2 text-base">
                <CheckCircle2 className="h-4 w-4 text-[color:var(--ember)]" /> {e}
              </li>
            ))}
          </ul>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">Certifications</div>
            <div className="mt-4 flex flex-wrap gap-2">
              {certifications.map((c) => (
                <span key={c} className="px-3 py-1.5 rounded-full text-sm font-medium bg-muted border border-border">{c}</span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">At a glance</div>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-muted-foreground">Experience</dt><dd className="font-semibold">20+ years</dd></div>
              <div><dt className="text-muted-foreground">People trained</dt><dd className="font-semibold">40,000+</dd></div>
              <div><dt className="text-muted-foreground">States reached</dt><dd className="font-semibold">22+</dd></div>
              <div><dt className="text-muted-foreground">Based in</dt><dd className="font-semibold">Abakaliki, Nigeria</dd></div>
            </dl>
          </div>
        </aside>
      </section>
    </SiteLayout>
  );
}
