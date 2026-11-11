import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Target, Eye, Compass, Lightbulb, Globe2, Sparkles, ArrowRight, Quote } from "lucide-react";
import founder from "@/assets/founder.jpg.asset.json";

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

      <section className="container-x py-14 md:py-20">
        <div className="mx-auto max-w-3xl space-y-5 text-base md:text-lg leading-relaxed text-foreground/85">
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
      </section>

      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-14 md:py-20 grid md:grid-cols-3 gap-5">
          {pillars.map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-6 md:p-7 shadow-card">
              <div className="h-12 w-12 rounded-xl grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-lg md:text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-sm md:text-base text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-14 md:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
          <div className="mx-auto w-full max-w-xs lg:max-w-none">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-[color:var(--sky-bright)]/25 to-[color:var(--ember)]/25 blur-xl"
              />
              <img
                src={founder.url}
                alt="Mr. Christian Akpan, Founder and CEO of Geekie I-Solutions Limited"
                loading="lazy"
                decoding="async"
                className="relative w-full rounded-3xl border border-border object-cover shadow-card"
              />
            </div>
          </div>
          <div className="text-center lg:text-left">
            <span className="eyebrow">From the Founder</span>
            <h2 className="mt-4 font-display text-2xl md:text-4xl font-bold leading-tight">
              A word from our <span className="text-gradient">Founder &amp; CEO</span>
            </h2>
            <div className="relative mt-6">
              <Quote aria-hidden="true" className="absolute -top-2 -left-1 h-8 w-8 text-[color:var(--ember)]/30" />
              <p className="pl-0 md:pl-8 text-base md:text-lg leading-relaxed text-foreground/85">
                "Every solution we build starts with one question: who does this empower? From training over
                40,000 learners across Nigeria to shipping software that organisations depend on daily, our
                mission has never changed — empower minds, drive innovation, and prove that world-class
                technology can be built right here in Africa."
              </p>
            </div>
            <div className="mt-6">
              <div className="font-display text-lg font-semibold">Mr. Christian Akpan</div>
              <div className="text-sm text-muted-foreground">Founder &amp; CEO, Geekie I-Solutions Limited</div>
            </div>
            <Link
              to="/founder"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[color:var(--sky-bright)] to-[color:var(--deep)] px-6 py-3 text-sm font-semibold text-white shadow-card transition hover:opacity-90"
            >
              Read the full founder profile <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-x py-14 md:py-20">
        <h2 className="font-display text-2xl md:text-4xl font-bold max-w-2xl">What makes us different</h2>
        <div className="mt-8 md:mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
