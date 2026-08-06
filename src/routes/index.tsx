import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Brain, Code2, ShieldCheck, BarChart3, GraduationCap, Database,
  ArrowRight, Sparkles, Users, MapPin, Award, CheckCircle2, Globe2,
} from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { HomeArticles } from "@/components/site/HomeArticles";
import { ClientsMarquee } from "@/components/site/ClientsMarquee";
import { FeaturedProgrammes } from "@/components/site/FeaturedProgrammes";
import { GPORTAL_MODULES } from "@/lib/gportal-modules";

import heroImg from "@/assets/hero-ai.jpg";
import ogImage from "@/assets/og-image.jpg";
import globeNetwork from "@/assets/globe-network.jpg";
import founder from "@/assets/founder.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Geekie I-Solutions — Africa's School Digital Transformation Company" },
      { name: "description", content: "Geekie I-Solutions builds GPortal Suite, Africa's AI-powered School Digital Operating System, and leads school digital transformation through SchoolDOS™, the SSTF® framework and GSSI training." },
      // Open Graph (Facebook, LinkedIn, WhatsApp, most platforms)
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Geekie I-Solutions Limited" },
      { property: "og:title", content: "Geekie I-Solutions — Empowering Minds, Driving Innovations" },
      { property: "og:description", content: "Geekie I-Solutions builds GPortal Suite, Africa's AI-powered School Digital Operating System, and leads school digital transformation through SchoolDOS™, the SSTF® framework and GSSI training." },
      { property: "og:url", content: "/" },
      { property: "og:image", content: ogImage },
      { property: "og:image:width", content: "1216" },
      { property: "og:image:height", content: "640" },
      { property: "og:image:alt", content: "Geekie I-Solutions Limited — Empowering Minds, Driving Innovations" },
      { property: "og:locale", content: "en_US" },
      // Twitter / X
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@GeekieResources" },
      { name: "twitter:creator", content: "@GeekieResources" },
      { name: "twitter:title", content: "Geekie I-Solutions — Empowering Minds, Driving Innovations" },
      { name: "twitter:description", content: "Geekie I-Solutions builds GPortal Suite, Africa's AI-powered School Digital Operating System, and leads school digital transformation through SchoolDOS™, the SSTF® framework and GSSI training." },
      { name: "twitter:image", content: ogImage },
      { name: "twitter:image:alt", content: "Geekie I-Solutions Limited" },
      // LinkedIn (uses og:*) + extra hints
      { property: "article:publisher", content: "https://www.linkedin.com/in/christian-akpan-45a04716" },
      // Facebook (uses og:*) + optional app hints
      { property: "og:see_also", content: "https://www.facebook.com/GeekieSolutionsLimited" },
      // Google / general
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
      { name: "google", content: "notranslate" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});


const solutions = [
  { icon: GraduationCap, title: "EdTech Platform", desc: "Student management, learning portals, AI-powered education systems." },
  { icon: Code2, title: "Software Engineering", desc: "Enterprise applications, ERP, mobile apps, and SmartPractice Pro." },
  { icon: Brain, title: "Data Science & AI", desc: "Machine learning, predictive models, automation, research analytics." },
  { icon: BarChart3, title: "Business Analytics", desc: "Dashboards, BI systems, data visualization, decision intelligence." },
  { icon: ShieldCheck, title: "Cybersecurity", desc: "Risk assessment, secure architecture, incident response, training." },
  { icon: Database, title: "Digital Transformation", desc: "AI strategy, process automation, end-to-end technology consulting." },
];

const trust = [
  { v: "20+", l: "Years of Experience" },
  { v: "40,000+", l: "Professionals Trained" },
  { v: "22+", l: "States Impacted" },
  { v: "150+", l: "Projects Delivered" },
];

const courses = [
  "Software Engineering", "Cybersecurity", "Data Science", "Data Analytics",
  "UI/UX Design", "Cloud Computing", "AI Prompt Engineering", "AI Automation",
  "Digital Marketing", "Product Management", "Graphics Design", "Project Management",
];

function HomePage() {
  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative overflow-hidden surface-deep">
        <img
          src={heroImg}
          alt=""
          width={1920}
          height={1280}
          className="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-screen"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[color:var(--deep-2)]" />
        <div className="container-x relative py-24 md:py-36">
          <span className="eyebrow"><Sparkles className="h-3 w-3" /> Africa&apos;s School Digital Transformation Company</span>
          <h1 className="mt-6 font-display text-5xl md:text-7xl font-bold text-white leading-[1.02] max-w-5xl">
            Leading Africa&apos;s <span className="text-gradient">Smart School Revolution</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg md:text-xl text-white/80">
            We build GPortal Suite — the AI-powered School Digital Operating System that runs admissions, results,
            examinations, finance, attendance and career guidance on one platform — and we walk schools through the
            change with our SSTF® transformation framework.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/gportal" className="btn-primary">Explore GPortal Suite <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/demo" className="btn-accent">Book a Demo</Link>
            <Link to="/smart-school-revolution" className="btn-ghost-light">Join the Revolution</Link>
          </div>


          {/* Trust strip */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
            {trust.map((t) => (
              <div key={t.l} className="glass-card rounded-2xl p-5">
                <div className="font-display text-3xl md:text-4xl font-bold text-white">{t.v}</div>
                <div className="text-xs uppercase tracking-[0.16em] text-white/65 mt-1">{t.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CERTIFICATIONS BAR */}
      <section className="border-y border-border bg-muted/40">
        <div className="container-x py-8">
          <div className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold">
            Globally certified — partnered with industry leaders
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-x-10 gap-y-3 text-foreground/80 font-display text-base md:text-lg font-semibold">
            <span>Microsoft</span><span>IBM</span><span>Cisco</span><span>Meta</span>
            <span>CompTIA</span><span>Coursera</span><span>Udemy</span><span>Google</span>
          </div>
        </div>
      </section>

      {/* FEATURED PROGRAMMES — admin-managed flyers with registration */}
      <FeaturedProgrammes />

      {/* GPORTAL SUITE */}
      <section className="container-x py-24">
        <div className="max-w-2xl">
          <span className="eyebrow" style={{ color: "var(--deep)", background: "color-mix(in oklch, var(--deep) 8%, transparent)", borderColor: "color-mix(in oklch, var(--deep) 20%, transparent)" }}>
            The EdTech Platform
          </span>
          <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold">
            GPortal Suite — one operating system for the whole school.
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            Sixteen connected modules replace disconnected spreadsheets, registers and paper files. Administration,
            academics, finance and guidance finally share one data layer.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GPORTAL_MODULES.slice(0, 8).map((m) => (
            <Link
              key={m.slug}
              to="/gportal/$module"
              params={{ module: m.slug }}
              className="group rounded-2xl border border-border bg-card p-6 shadow-card hover:-translate-y-1 hover:border-[color:var(--sky-bright)] transition-all"
            >
              <h3 className="font-display text-base font-semibold leading-snug">{m.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-3">{m.outcome}</p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--deep)] group-hover:gap-2.5 transition-all">
                View module <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/gportal" className="btn-primary">All 16 modules <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/demo" className="btn-accent">Book a demo</Link>
        </div>
      </section>

      {/* GLOBAL TECHNOLOGY INNOVATION */}
      <section className="container-x py-24">
        <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <div>
            <span className="eyebrow" style={{ color: "var(--sky-bright)", background: "color-mix(in oklch, var(--sky-bright) 10%, transparent)", borderColor: "color-mix(in oklch, var(--sky-bright) 25%, transparent)" }}>
              <Globe2 className="h-3 w-3" /> Global Technology Innovation
            </span>
            <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold">
              Empowering Minds, <span className="text-gradient">Driving Innovations</span>
            </h2>
            <p className="mt-4 text-muted-foreground text-lg leading-relaxed">
              Beyond the classroom, Geekie I-Solutions is a global technology innovation company.
              We build intelligent software, develop future technology leaders, and transform organisations
              through AI, software engineering, data intelligence, cybersecurity, and digital transformation
              — from Abakaliki to the world.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/solutions" className="btn-primary">Explore Solutions <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/about" className="btn-accent">About Us</Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] opacity-25 blur-2xl" />
            <img
              src={globeNetwork}
              alt="Global technology network connecting Africa and the world"
              loading="lazy"
              className="relative rounded-3xl shadow-card [animation:spin_40s_linear_infinite] motion-reduce:animate-none"
            />
          </div>
        </div>
      </section>

      {/* SCHOOLDOS / SSTF / GSSI */}
      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-24">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl md:text-5xl font-bold">Software alone never transformed a school.</h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Our EdTech practice pairs the platform with a concept, a method and an institute — so adoption survives
              the first term.
            </p>
          </div>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {[
              { to: "/schooldos" as const, t: "SchoolDOS™", d: "The School Digital Operating System — the idea that a school should run on one integrated data layer, not twelve disconnected tools." },
              { to: "/sstf" as const, t: "SSTF®", d: "Our Smart School Transformation Framework: a six-stage method that takes an institution from readiness assessment to measurable digital maturity." },
              { to: "/gssi" as const, t: "GSSI", d: "GPortal Smart School Institute — training and certification for principals, administrators and teachers who lead the change." },
            ].map((c) => (
              <Link key={c.t} to={c.to} className="group rounded-2xl border border-border bg-card p-7 shadow-card hover:-translate-y-1 hover:border-[color:var(--sky-bright)] transition-all">
                <h3 className="font-display text-xl font-semibold">{c.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{c.d}</p>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--deep)] group-hover:gap-2.5 transition-all">
                  Learn more <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* SOLUTIONS */}
      <section className="container-x py-24">
        <div className="max-w-2xl">
          <span className="eyebrow" style={{ color: "var(--deep)", background: "color-mix(in oklch, var(--deep) 8%, transparent)", borderColor: "color-mix(in oklch, var(--deep) 20%, transparent)" }}>
            Technology Ecosystem
          </span>
          <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold">
            A complete digital stack for the next generation of African and global enterprise.
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            Six integrated practice areas, one mission — build intelligent systems that solve real problems.
          </p>
        </div>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {solutions.map(({ icon: Icon, title, desc }) => (
            <Link
              key={title}
              to="/solutions"
              className="group rounded-2xl border border-border bg-card p-7 shadow-card hover:-translate-y-1 hover:border-[color:var(--sky-bright)] transition-all"
            >
              <div className="h-12 w-12 rounded-xl grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white shadow-glow">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{desc}</p>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--deep)] group-hover:gap-2.5 transition-all">
                Learn more <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ACADEMY PREVIEW */}
      <section className="bg-muted/40 border-y border-border">
        <div className="container-x py-24 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
          <div>
            <span className="eyebrow" style={{ color: "var(--ember)", background: "color-mix(in oklch, var(--ember) 10%, transparent)", borderColor: "color-mix(in oklch, var(--ember) 25%, transparent)" }}>
              Tech Skills Academy
            </span>
            <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold">
              Master the skills the future is hiring for.
            </h2>
            <p className="mt-4 text-muted-foreground text-lg">
              Our hands-on curriculum spans software, data, cloud, design, security, and AI — taught by practitioners,
              built for real careers.
            </p>
            <Link to="/academy" className="mt-7 btn-accent inline-flex">
              Browse Courses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {courses.map((c) => (
              <div key={c} className="rounded-xl border border-border bg-card px-4 py-3.5 text-sm font-medium shadow-card">
                {c}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDER SPOTLIGHT */}
      <section className="container-x py-24 grid lg:grid-cols-[1fr_1.2fr] gap-12 items-center">
        <div className="relative">
          <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--ember)] opacity-30 blur-2xl" />
          <img
            src={founder.url}
            alt="Mr. Christian Akpan, Founder & CEO of Geekie I-Solutions"
            loading="lazy"
            className="relative rounded-3xl shadow-card object-cover w-full aspect-[4/5]"
          />
        </div>
        <div>
          <span className="eyebrow"><Award className="h-3 w-3" /> Leadership</span>
          <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold">Mr. Christian Akpan</h2>
          <div className="mt-2 text-[color:var(--deep)] font-semibold">Founder &amp; Chief Executive Officer</div>
          <p className="mt-5 text-muted-foreground text-lg leading-relaxed">
            Technology entrepreneur, software engineer, data scientist, and AI specialist. Two decades of practice;
            40,000+ professionals trained. Mission: use technology to create opportunity and accelerate Africa's
            digital transformation.
          </p>
          <ul className="mt-6 grid sm:grid-cols-2 gap-2 text-sm">
            {["AI & Machine Learning", "Software Engineering", "Data Science", "Cybersecurity", "Cloud Computing", "Research & Strategy"].map((s) => (
              <li key={s} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[color:var(--ember)]" /> {s}</li>
            ))}
          </ul>
          <Link to="/founder" className="mt-7 inline-flex btn-primary">Read Full Profile <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="container-x pb-24">
        <div className="surface-deep rounded-3xl overflow-hidden relative px-8 md:px-14 py-14 md:py-20 shadow-glow">
          <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[color:var(--ember)] opacity-30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[color:var(--sky-bright)] opacity-30 blur-3xl" />
          <div className="relative grid lg:grid-cols-[1.4fr_1fr] gap-8 items-center">
            <div>
              <h2 className="font-display text-3xl md:text-5xl font-bold text-white">
                Ready to build something the world will use?
              </h2>
              <p className="mt-4 text-white/75 max-w-xl text-lg">
                Whether you need a product, a partner, or a pipeline of talent — let's talk.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link to="/contact" className="btn-accent">Start a Project</Link>
              <Link to="/academy" className="btn-ghost-light">Train Your Team</Link>
            </div>
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section className="container-x pb-24 grid md:grid-cols-3 gap-5">
        {[
          { icon: Users, t: "40,000+ trained", d: "Students, professionals, entrepreneurs, and organisations across Nigeria." },
          { icon: MapPin, t: "22+ states impacted", d: "Programs delivered nationwide, with growing reach across Africa." },
          { icon: Award, t: "Globally certified", d: "Aligned with Microsoft, IBM, Cisco, Meta, CompTIA, Coursera, Udemy." },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-7 shadow-card">
            <Icon className="h-6 w-6 text-[color:var(--ember)]" />
            <div className="mt-4 font-display text-xl font-semibold">{t}</div>
            <p className="mt-2 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      {/* BLOG / ARTICLES */}
      <HomeArticles />

      {/* CLIENTS MARQUEE (just before footer) */}
      <ClientsMarquee />
    </SiteLayout>
  );
}

