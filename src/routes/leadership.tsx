import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { User, Linkedin, Mail, Globe, ArrowRight } from "lucide-react";
import founder from "@/assets/founder.jpg.asset.json";

export const Route = createFileRoute("/leadership")({
  head: () => ({
    meta: [
      { title: "Leadership & Governance — Geekie I-Solutions" },
      { name: "description", content: "Profiles, roles and professional links for the Board, Advisory Board and Leadership Team of Geekie I-Solutions Limited." },
      { property: "og:title", content: "Leadership & Governance — Geekie I-Solutions" },
      { property: "og:description", content: "Meet the people leading Africa's Smart School Revolution." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/leadership" }],
  }),
  component: LeadershipPage,
});

type Profile = {
  name: string;
  role: string;
  focus: string;
  bio: string;
  expertise: string[];
  photo?: string;
  links?: { linkedin?: string; email?: string; website?: string };
  profilePage?: boolean;
};

const groups: { title: string; intro: string; people: Profile[] }[] = [
  {
    title: "Board of Directors",
    intro: "Provides governance, strategic direction and oversight of the company's mission.",
    people: [
      {
        name: "Mr. Christian Akpan",
        role: "Founder & Group CEO",
        focus: "Vision, strategy & technology",
        bio: "Technology entrepreneur, software engineer, data scientist and AI specialist with over 20 years' experience. He founded Geekie I-Solutions to lead Africa's school digital transformation through the GPortal Suite, SchoolDOS™ and the SSTF® framework.",
        expertise: ["EdTech strategy", "AI & data science", "Software engineering", "Digital transformation"],
        photo: founder.url,
        links: { linkedin: "https://www.linkedin.com/in/christian-akpan-45a04716", email: "geekiesolutions@gmail.com" },
        profilePage: true,
      },
      {
        name: "Non-Executive Director",
        role: "Board Member — Governance & Strategy",
        focus: "Corporate governance",
        bio: "Oversees board governance, compliance and long-term strategy, ensuring the company grows responsibly and in line with its mission. Full profile to be announced.",
        expertise: ["Governance", "Risk & compliance", "Strategy"],
      },
      {
        name: "Non-Executive Director",
        role: "Board Member — Growth & Partnerships",
        focus: "Partnerships & expansion",
        bio: "Guides growth across African markets and strategic partnerships with governments, school groups and investors. Full profile to be announced.",
        expertise: ["Partnerships", "Market expansion", "Investor relations"],
      },
    ],
  },
  {
    title: "Advisory Board",
    intro: "Senior practitioners who sharpen our thinking on technology, education and business.",
    people: [
      { name: "Technology Advisor", role: "AI & Platform Strategy", focus: "Technology", bio: "Advises on AI, cloud architecture, cybersecurity and the GPortal platform roadmap.", expertise: ["AI", "Cloud", "Cybersecurity"] },
      { name: "Education Advisor", role: "Curriculum & Learning Outcomes", focus: "Education", bio: "Advises on pedagogy, teacher capacity, curriculum alignment and learner outcomes across our school partners.", expertise: ["Pedagogy", "Teacher training", "Assessment"] },
      { name: "Business Advisor", role: "Commercial Strategy", focus: "Business", bio: "Advises on pricing, enterprise engagement and sustainable commercial growth.", expertise: ["Commercial strategy", "Enterprise sales", "Finance"] },
    ],
  },
  {
    title: "Leadership Team",
    intro: "The operating leaders who deliver our products, research and programmes every day.",
    people: [
      { name: "Head of Engineering", role: "Engineering", focus: "Product delivery", bio: "Leads the engineering teams building and running the GPortal Suite and SchoolDOS™.", expertise: ["Software delivery", "Platform reliability"] },
      { name: "Head of AI Research", role: "Research & AI", focus: "Research", bio: "Leads applied AI research, Geekie AI and our Future of African Education publications.", expertise: ["Machine learning", "Education research"] },
      { name: "Head of Academy", role: "Education & GSSI", focus: "Training", bio: "Leads the GPortal Smart School Institute and Academy courses for educators and learners.", expertise: ["Professional development", "Curriculum design"] },
      { name: "Head of Operations", role: "Operations", focus: "Client success", bio: "Leads implementation, client success and day-to-day operations for partner schools.", expertise: ["Implementation", "Client success"] },
    ],
  },
];

function ProfileCard({ p }: { p: Profile }) {
  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card">
      <div className="flex items-center gap-4 min-w-0">
        {p.photo ? (
          <img src={p.photo} alt={p.name} loading="lazy" className="h-16 w-16 shrink-0 rounded-full object-cover object-top" />
        ) : (
          <div className="h-16 w-16 shrink-0 rounded-full grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-primary-foreground">
            <User className="h-7 w-7" />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold leading-tight">{p.name}</h3>
          <div className="text-sm text-[color:var(--deep)] font-medium">{p.role}</div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground mt-0.5">{p.focus}</div>
        </div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground leading-relaxed">{p.bio}</p>
      <ul className="mt-4 flex flex-wrap gap-1.5">
        {p.expertise.map((e) => (
          <li key={e} className="rounded-full bg-muted px-2.5 py-1 text-xs text-foreground/80">{e}</li>
        ))}
      </ul>
      {(p.links || p.profilePage) && (
        <div className="mt-auto pt-5 flex flex-wrap items-center gap-2">
          {p.links?.linkedin && (
            <a href={p.links.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on LinkedIn`} className="grid h-10 w-10 place-items-center rounded-lg border border-border hover:bg-muted"><Linkedin className="h-4 w-4" /></a>
          )}
          {p.links?.email && (
            <a href={`mailto:${p.links.email}`} aria-label={`Email ${p.name}`} className="grid h-10 w-10 place-items-center rounded-lg border border-border hover:bg-muted"><Mail className="h-4 w-4" /></a>
          )}
          {p.links?.website && (
            <a href={p.links.website} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} website`} className="grid h-10 w-10 place-items-center rounded-lg border border-border hover:bg-muted"><Globe className="h-4 w-4" /></a>
          )}
          {p.profilePage && (
            <Link to="/founder" className="ml-auto inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-[color:var(--deep)]">Full profile <ArrowRight className="h-4 w-4" /></Link>
          )}
        </div>
      )}
    </article>
  );
}

function LeadershipPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Leadership & Governance"
        title={<>The people behind <span className="text-gradient">Geekie I-Solutions</span>.</>}
        description="Our governance, advisory and operating teams bring engineering depth, research credibility and business judgement."
      />
      <section className="container-x py-12 md:py-16 space-y-14">
        {groups.map((g) => (
          <div key={g.title}>
            <h2 className="font-display text-2xl md:text-3xl font-bold">{g.title}</h2>
            <p className="mt-2 mb-6 text-muted-foreground max-w-2xl">{g.intro}</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {g.people.map((p) => <ProfileCard key={p.name + p.role} p={p} />)}
            </div>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}
