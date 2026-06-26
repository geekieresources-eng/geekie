import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Mail, Clock, Briefcase, Sparkles } from "lucide-react";

export const Route = createFileRoute("/academy")({
  head: () => ({
    meta: [
      { title: "Tech Skills Academy — Geekie I-Solutions" },
      { name: "description", content: "Industry-aligned tech training in software, data, AI, cloud, design, cybersecurity, and more. Hands-on, career-focused." },
      { property: "og:title", content: "Tech Skills Academy — Geekie I-Solutions" },
      { property: "og:description", content: "13 future-ready tracks. Practitioner-led. Career-focused." },
      { property: "og:url", content: "/academy" },
    ],
    links: [{ rel: "canonical", href: "/academy" }],
  }),
  component: AcademyPage,
});

const courses = [
  { slug: "software-engineering", title: "Software Engineering", duration: "6 months", skills: ["JavaScript", "React", "Node.js", "Databases", "DevOps"], careers: ["Software Engineer", "Full-Stack Developer"] },
  { slug: "cybersecurity", title: "Cybersecurity", duration: "5 months", skills: ["Network Security", "Ethical Hacking", "SOC", "Risk Mgmt"], careers: ["SOC Analyst", "Security Engineer"] },
  { slug: "data-science", title: "Data Science", duration: "6 months", skills: ["Python", "Statistics", "ML", "MLOps"], careers: ["Data Scientist", "ML Engineer"] },
  { slug: "data-analytics", title: "Data Analytics", duration: "4 months", skills: ["SQL", "Excel", "Power BI", "Tableau"], careers: ["Data Analyst", "BI Analyst"] },
  { slug: "ui-ux-design", title: "UI / UX Design", duration: "4 months", skills: ["Figma", "Research", "Prototyping", "Design Systems"], careers: ["Product Designer", "UX Designer"] },
  { slug: "graphics-design", title: "Graphics Design", duration: "3 months", skills: ["Photoshop", "Illustrator", "Branding"], careers: ["Graphic Designer", "Brand Designer"] },
  { slug: "cloud-computing", title: "Cloud Computing", duration: "5 months", skills: ["AWS", "Azure", "Docker", "Kubernetes"], careers: ["Cloud Engineer", "DevOps Engineer"] },
  { slug: "ai-prompt-engineering", title: "AI Prompt Engineering", duration: "2 months", skills: ["LLMs", "RAG", "Prompt design", "Eval"], careers: ["AI Prompt Engineer", "AI Product Specialist"] },
  { slug: "ai-automation", title: "AI Automation", duration: "3 months", skills: ["n8n", "Zapier", "LLM agents", "APIs"], careers: ["AI Automation Specialist"] },
  { slug: "digital-marketing", title: "Digital Marketing", duration: "3 months", skills: ["SEO", "Ads", "Content", "Analytics"], careers: ["Digital Marketer", "Growth Marketer"] },
  { slug: "business-analytics", title: "Business Analytics", duration: "4 months", skills: ["Modeling", "Forecasting", "Dashboards"], careers: ["Business Analyst"] },
  { slug: "product-management", title: "Product Design & Management", duration: "4 months", skills: ["Discovery", "Roadmapping", "Metrics"], careers: ["Product Manager"] },
  { slug: "project-management", title: "Project Management", duration: "3 months", skills: ["Agile", "Scrum", "PMP basics"], careers: ["Project Manager", "Scrum Master"] },
];

function AcademyPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Tech Skills Academy"
        title={<>Future-ready skills, taught by <span className="text-gradient">practitioners</span>.</>}
        description="Thirteen industry-aligned tracks across software, data, security, cloud, design, and AI. Hands-on. Career-focused. Globally certified."
      />
      <section className="container-x py-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => {
          const mailto = `mailto:geekiesolutions@gmail.com?subject=${encodeURIComponent(
            `Course Registration: ${c.title}`,
          )}&body=${encodeURIComponent(
            `Hello Geekie I-Solutions,\n\nI'd like to register for the ${c.title} course.\n\nFull Name:\nPhone:\nEmail:\nCity / State:\nWhy I want to take this course:\n\nThank you.`,
          )}`;
          return (
            <article key={c.slug} id={c.slug} className="rounded-2xl border border-border bg-card p-6 shadow-card flex flex-col scroll-mt-24">
              <h3 className="font-display text-xl font-semibold">{c.title}</h3>
              <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" /> {c.duration}
              </div>
              <div className="mt-4">
                <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground font-semibold flex items-center gap-1.5"><Sparkles className="h-3 w-3" /> Skills</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {c.skills.map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-full text-xs bg-muted border border-border">{s}</span>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground font-semibold flex items-center gap-1.5"><Briefcase className="h-3 w-3" /> Career outcomes</div>
                <p className="mt-2 text-sm text-foreground/80">{c.careers.join(" • ")}</p>
              </div>
              <a href={mailto} className="btn-accent mt-6 self-start text-sm"><Mail className="h-4 w-4" /> Register</a>
            </article>
          );
        })}
      </section>

      <section className="container-x pb-20">
        <div className="rounded-2xl border border-border bg-muted/40 p-8 text-center">
          <h3 className="font-display text-2xl font-bold">Training your organisation?</h3>
          <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
            We design custom corporate cohorts for banks, schools, government MDAs, and tech teams. Talk to us about
            scope, schedule, and certification.
          </p>
          <a href="mailto:geekiesolutions@gmail.com?subject=Corporate%20Training%20Enquiry" className="btn-primary mt-5 inline-flex">
            <Mail className="h-4 w-4" /> Request a corporate proposal
          </a>
        </div>
      </section>
    </SiteLayout>
  );
}
