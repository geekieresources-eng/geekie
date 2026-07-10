import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Award, CheckCircle2, Mail, GraduationCap, Briefcase, BookOpen, Users, Sparkles, MapPin } from "lucide-react";
import founder from "@/assets/founder.jpg.asset.json";

export const Route = createFileRoute("/founder")({
  head: () => ({
    meta: [
      { title: "Mr. Christian Akpan, Founder & CEO — Geekie I-Solutions" },
      { name: "description", content: "Christian Akpan — TETFUND Research Fellow, computer scientist, software engineer, data scientist, and AI specialist. Founder & CEO of Geekie I-Solutions Limited with 20+ years of multidisciplinary practice." },
      { property: "og:title", content: "Mr. Christian Akpan — Founder & CEO, Geekie I-Solutions" },
      { property: "og:description", content: "20+ years in Multidisciplinary Research, Software Engineering, Data Analytics, Cybersecurity, and Tutoring. 40,000+ trained across Nigeria." },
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
          knowsAbout: [
            "Artificial Intelligence", "Machine Learning", "Software Engineering",
            "Data Science", "Cybersecurity", "Cloud Computing",
            "Multidisciplinary Research", "EdTech", "Statistical Analysis",
          ],
          alumniOf: "TETFUND Research Fellowship",
        }),
      },
    ],
  }),
  component: FounderPage,
});

const expertise = [
  "Artificial Intelligence", "Machine Learning", "Deep Learning",
  "Software Engineering", "Full-Stack Development", "Data Science",
  "Data Analytics", "Cybersecurity", "Cloud Computing",
  "Business Analytics", "Multidisciplinary Research", "Research Methodology",
  "Statistical Analysis (SPSS / SmartPLS / NVIVO)", "EdTech Strategy", "Technology Strategy",
];

const stack = [
  { name: "Python (Django)", area: "Server-side framework" },
  { name: "PHP / Laravel", area: "Full-stack development" },
  { name: "HTML5 / CSS3 / SCSS", area: "Web structure & design" },
  { name: "JavaScript", area: "Event-driven programming" },
  { name: "SQL / MySQL", area: "Database operations" },
  { name: "Bootstrap", area: "UI framework" },
  { name: "Data Science / ML", area: "Predictive algorithms" },
  { name: "Power BI / Excel", area: "Business analytics" },
];

const certifications = [
  { org: "Thinkcloudly India", year: "2025" },
  { org: "TETFUND — Certificate of Fellowship", year: "2024" },
  { org: "TETFUND Research Fair", year: "2024" },
  { org: "Heroes Nation Consulting", year: "2024" },
  { org: "Empirical Studies & Communication Development Centre", year: "2024" },
  { org: "International Statistical Institute (ISI)", year: "2024" },
  { org: "Genomac Institute Inc.", year: "2024" },
  { org: "Workmate Technologies", year: "2024" },
  { org: "ASUP (multiple conferences)", year: "2022–2024" },
  { org: "Dexa", year: "2023" },
  { org: "Tim-R Consult", year: "2023" },
  { org: "Google", year: "2020" },
  { org: "Institute of Disaster Management (IDMSS)", year: "2020" },
  { org: "Hacelat Professionals (Project / Business / HRM / CRM)", year: "2019" },
];

const experience = [
  {
    period: "2023 – Present",
    org: "Geekie I-Solutions Limited, Abakaliki",
    role: "Founder, CEO & Research Expert",
    bullets: [
      "Founded and leads a technology organisation focused on software innovation, AI adoption, digital education, analytics, and research-driven solutions.",
      "Directs research hub operations, statistical analysis, and multidisciplinary consulting for institutional clients.",
      "Anchors data analysis and interpretation for research findings across academic and industry partners.",
      "Performs statistical analysis using SPSS, SmartPLS, and NVIVO.",
    ],
  },
  {
    period: "2023 – 2024",
    org: "CISCO UNiTes Integrated Nigeria Limited (FGGC)",
    role: "Lead Instructor",
    bullets: [
      "Taught Cybersecurity and IoT for the CISCO Global Challenge programme.",
      "Prepared students for CCNA exams using Packet Tracer labs.",
      "Delivered Data Processing and ICT curricula for WAEC / NECO candidates.",
    ],
  },
  {
    period: "2023 – 2024",
    org: "UCertify · VSkills · CISCO",
    role: "Remote Mentor",
    bullets: [
      "Conducted remote cybersecurity training sessions.",
      "Coached learners for job placement through structured workshops and career-guidance clinics.",
    ],
  },
  {
    period: "2020 – 2022",
    org: "Geekie I-Solutions Limited",
    role: "IT Personnel & Researcher",
    bullets: [
      "Taught Software Development, Data Analytics, and UI/UX Design across academy cohorts.",
      "Managed course design, curriculum, and academy operations.",
      "Conducted data analysis with Power BI and Advanced Excel.",
      "Produced market segmentation reports for product development.",
    ],
  },
  {
    period: "2019 – 2021",
    org: "Lakewood British School, Lagos",
    role: "Quality Assurance Personnel",
    bullets: [
      "Supervised educational compliance with government regulations.",
      "Managed curriculum blending across British and Nigerian frameworks.",
    ],
  },
];

const research = [
  "Medical & nursing sciences data studies",
  "Computer science and engineering",
  "Machine learning and artificial intelligence",
  "Cybersecurity and identity risk",
  "Social sciences and public policy",
  "Arts and humanities research support",
];

function FounderPage() {
  return (
    <SiteLayout>
      {/* HERO */}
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
              TETFUND Research Fellow • Computer Scientist • Software Engineer • AI Specialist • Techpreneur
            </p>
            <p className="mt-6 text-lg text-white/80 leading-relaxed">
              Christian Akpan is the Founder and CEO of Geekie I-Solutions Limited — a technology organisation
              focused on software innovation, AI adoption, technology education, analytics, and research-driven
              solutions across Nigeria and Africa.
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/70">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> Abakaliki, Nigeria</span>
              <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> 40,000+ trained</span>
              <span className="inline-flex items-center gap-1.5"><Sparkles className="h-4 w-4" /> 20+ years</span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="mailto:geekiesolutions@gmail.com" className="btn-accent"><Mail className="h-4 w-4" /> Contact the Founder</a>
            </div>
          </div>
        </div>
      </section>

      {/* BIOGRAPHY */}
      <section className="container-x py-20 grid lg:grid-cols-[2fr_1fr] gap-12">
        <div className="space-y-5 text-lg leading-relaxed text-foreground/85">
          <h2 className="font-display text-3xl font-bold">Biography</h2>
          <p>
            Christian Akpan is a <strong>Research Fellow of TETFUND</strong> and a computer scientist with more than
            twenty (20) years of progressive pre- and post-graduation specialization in
            <em> Multidisciplinary Research, Software Engineering, Data Analytics, Cybersecurity, and Tutoring</em>.
            He is a team-oriented practitioner who works effectively across every level of an organisation, with
            strong leadership and relationship-building skills.
          </p>
          <p>
            His research spans an unusually broad canvas — medical and nursing sciences, computer science and
            engineering, machine learning and artificial intelligence, social sciences, and the arts and humanities.
            His portfolio of Tech Skills is a testament to the many years he has spent in the industry and the
            considerable time and resources he has invested in personal and career development.
          </p>
          <p>
            Christian upholds institutional core values — enabling growth and driving the improvement and automation
            of work processes by deploying innovative, creative skills and modern technologies to co-achieve
            institutional goals. His focus: bring excellence to the general performance and reckoning of every
            organisation he serves.
          </p>
          <p>
            Through Geekie I-Solutions Limited, he has trained more than <strong>40,000 individuals across Nigeria</strong>,
            helping students, professionals, entrepreneurs, and organisations acquire future-ready digital skills.
            His mission is simple: use technology and innovation to create opportunities, solve problems, and
            contribute to Africa's digital transformation.
          </p>

          {/* EXPERTISE */}
          <h3 id="expertise" className="font-display text-2xl font-bold pt-6">Areas of Expertise</h3>
          <ul className="grid sm:grid-cols-2 gap-2 not-prose">
            {expertise.map((e) => (
              <li key={e} className="flex items-center gap-2 text-base">
                <CheckCircle2 className="h-4 w-4 text-[color:var(--ember)]" /> {e}
              </li>
            ))}
          </ul>

          {/* PROFESSIONAL SKILLS */}
          <h3 id="stack" className="font-display text-2xl font-bold pt-8">Technical Stack</h3>
          <div className="grid sm:grid-cols-2 gap-3 not-prose">
            {stack.map((s) => (
              <div key={s.name} className="rounded-xl border border-border bg-card p-4">
                <div className="font-display font-semibold">{s.name}</div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{s.area}</div>
              </div>
            ))}
          </div>

          {/* RESEARCH */}
          <h3 id="research" className="font-display text-2xl font-bold pt-8">Multidisciplinary Research Interests</h3>
          <ul className="grid sm:grid-cols-2 gap-2 not-prose">
            {research.map((r) => (
              <li key={r} className="flex items-center gap-2 text-base">
                <BookOpen className="h-4 w-4 text-[color:var(--sky-bright)]" /> {r}
              </li>
            ))}
          </ul>

          {/* EXPERIENCE */}
          <h3 id="experience" className="font-display text-2xl font-bold pt-8">Professional Experience</h3>
          <div className="space-y-6 not-prose">
            {experience.map((x) => (
              <div key={x.org + x.period} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">{x.period}</div>
                    <div className="font-display text-lg font-bold mt-1">{x.role}</div>
                    <div className="text-sm text-[color:var(--deep)] font-medium">{x.org}</div>
                  </div>
                  <Briefcase className="h-5 w-5 text-muted-foreground" />
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-foreground/80">
                  {x.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1 w-1 rounded-full bg-[color:var(--ember)] flex-shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* CERTIFICATIONS */}
          <h3 id="certifications" className="font-display text-2xl font-bold pt-8">Training & Certifications</h3>
          <div className="grid sm:grid-cols-2 gap-3 not-prose">
            {certifications.map((c) => (
              <div key={c.org + c.year} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                <GraduationCap className="h-5 w-5 text-[color:var(--ember)] mt-0.5" />
                <div>
                  <div className="font-semibold text-sm">{c.org}</div>
                  <div className="text-xs text-muted-foreground">{c.year}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SIDEBAR */}
        <aside className="space-y-4 lg:sticky lg:top-24 self-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">At a glance</div>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-muted-foreground">Experience</dt><dd className="font-semibold">20+ years</dd></div>
              <div><dt className="text-muted-foreground">People trained</dt><dd className="font-semibold">40,000+</dd></div>
              <div><dt className="text-muted-foreground">States reached</dt><dd className="font-semibold">22+</dd></div>
              <div><dt className="text-muted-foreground">Fellowship</dt><dd className="font-semibold">TETFUND Research Fellow</dd></div>
              <div><dt className="text-muted-foreground">Based in</dt><dd className="font-semibold">Abakaliki, Nigeria</dd></div>
            </dl>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">Jump to</div>
            <nav className="mt-3 flex flex-col gap-1.5 text-sm">
              <a href="#expertise" className="text-[color:var(--deep)] hover:underline">Areas of Expertise</a>
              <a href="#stack" className="text-[color:var(--deep)] hover:underline">Technical Stack</a>
              <a href="#research" className="text-[color:var(--deep)] hover:underline">Research Interests</a>
              <a href="#experience" className="text-[color:var(--deep)] hover:underline">Professional Experience</a>
              <a href="#certifications" className="text-[color:var(--deep)] hover:underline">Certifications</a>
            </nav>
          </div>
          <div className="rounded-2xl border border-border bg-[color:var(--deep)]/5 p-6">
            <div className="text-xs uppercase tracking-[0.18em] text-[color:var(--deep)] font-semibold">Book a consultation</div>
            <p className="mt-2 text-sm text-foreground/80">Available for advisory, research collaboration, and speaking engagements.</p>
            <a href="mailto:geekiesolutions@gmail.com" className="btn-primary mt-4 text-xs w-full justify-center"><Mail className="h-4 w-4" /> Get in touch</a>
          </div>
        </aside>
      </section>
    </SiteLayout>
  );
}
