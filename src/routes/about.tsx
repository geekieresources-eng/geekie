import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Target, Eye, Compass, Lightbulb, Globe2, Sparkles } from "lucide-react";
import globe from "@/assets/globe-network.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Geekie I-Solutions Limited" },
      { name: "description", content: "Learn about Geekie I-Solutions Limited, a technology innovation company solving real-world problems through software, AI, research, and digital education." },
      { property: "og:title", content: "About Geekie I-Solutions" },
      { property: "og:description", content: "Technology innovation company empowering minds and driving innovation." },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

function AboutPage() {
  const pillars = [
    { icon: Target, t: "Our Mission", d: "Use software, AI, and research to create opportunity, solve real problems, and accelerate Africa's digital transformation." },
    { icon: Eye, t: "Our Vision", d: "A future where African talent and African-built technology compete and lead on the global stage." },
    { icon: Compass, t: "Our Values", d: "Engineering excellence, intellectual honesty, lifelong learning, and impact you can measure." },
  ];

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="About Us"
        title={<>A technology company built to <span className="text-gradient">solve real problems</span>.</>}
        description="Geekie I-Solutions Limited combines engineering expertise, research capability, and emerging technologies to create solutions that empower individuals, organisations, and businesses."
      />

      <section className="container-x py-20 grid lg:grid-cols-[1.2fr_1fr] gap-12 items-center">
        <div className="space-y-5 text-lg leading-relaxed text-foreground/85">
          <p>
            Geekie I-Solutions Limited is a technology innovation company committed to solving real-world problems
            through software engineering, artificial intelligence, data intelligence, research, and digital education.
          </p>
          <p>
            We work at the intersection of engineering and education — building production systems for clients while
            training the next generation of technologists who will build the systems after that.
          </p>
          <p>
            From our headquarters in Abakaliki, Ebonyi State, we have trained more than 40,000 people across 22+
            states, delivered enterprise-grade software to organisations in the public and private sector, and
            partnered with global certification bodies to bring world-class curricula to Nigerian learners.
          </p>
        </div>
        <div className="relative">
          <img
            src={globe}
            alt="Global technology network"
            loading="lazy"
            className="rounded-3xl shadow-glow [animation:spin_40s_linear_infinite] motion-reduce:animate-none"
          />
        </div>

      </section>

      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-20 grid md:grid-cols-3 gap-5">
          {pillars.map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-7 shadow-card">
              <div className="h-12 w-12 rounded-xl grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-20">
        <h2 className="font-display text-3xl md:text-4xl font-bold max-w-2xl">What makes us different</h2>
        <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Lightbulb, t: "Research-driven", d: "Every solution starts with a real problem and ends with measurable impact." },
            { icon: Sparkles, t: "AI-native", d: "We don't bolt AI on — we design products with intelligence at the core." },
            { icon: Globe2, t: "Globally aligned", d: "Curricula and engineering practice mapped to international standards." },
            { icon: Target, t: "Outcome obsessed", d: "Trained talent gets hired; shipped software gets used." },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-2xl border border-border p-6">
              <Icon className="h-6 w-6 text-[color:var(--ember)]" />
              <div className="mt-4 font-display text-lg font-semibold">{t}</div>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
