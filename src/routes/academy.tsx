import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Clock, Briefcase, Sparkles, Loader2, CheckCircle2, X } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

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

type Course = (typeof courses)[number];

function AcademyPage() {
  const [active, setActive] = useState<Course | null>(null);

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Tech Skills Academy"
        title={<>Future-ready skills, taught by <span className="text-gradient">practitioners</span>.</>}
        description="Thirteen industry-aligned tracks across software, data, security, cloud, design, and AI. Hands-on. Career-focused. Globally certified."
      />
      <section className="container-x py-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {courses.map((c) => (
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
            <button onClick={() => setActive(c)} className="btn-accent mt-6 self-start text-sm">Register</button>
          </article>
        ))}
      </section>

      <section className="container-x pb-20">
        <div className="rounded-2xl border border-border bg-muted/40 p-8 text-center">
          <h3 className="font-display text-2xl font-bold">Training your organisation?</h3>
          <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
            We design custom corporate cohorts for banks, schools, government MDAs, and tech teams. Talk to us about
            scope, schedule, and certification.
          </p>
          <a href="/contact" className="btn-primary mt-5 inline-flex">Request a corporate proposal</a>
        </div>
      </section>

      {active && <RegisterDialog course={active} onClose={() => setActive(null)} />}
    </SiteLayout>
  );
}

function RegisterDialog({ course, onClose }: { course: Course; onClose: () => void }) {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", city: "", motivation: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErr(null);
    const { error } = await supabase.from("course_registrations").insert({
      course_slug: course.slug,
      course_title: course.title,
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      city: form.city.trim() || null,
      motivation: form.motivation.trim() || null,
    });
    if (error) { setStatus("error"); setErr(error.message); return; }
    setStatus("success");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-2xl border border-border shadow-card max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">Register</div>
            <h3 className="font-display text-xl font-semibold">{course.title}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-md"><X className="h-4 w-4" /></button>
        </div>
        {status === "success" ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto text-green-600" />
            <h4 className="mt-3 font-display text-xl font-bold">Registration received</h4>
            <p className="mt-2 text-sm text-muted-foreground">Our academy team will contact you with cohort dates and payment details.</p>
            <button onClick={onClose} className="btn-primary mt-6 mx-auto">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="p-5 space-y-3">
            <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            <input placeholder="City / State" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            <textarea placeholder="Why do you want to take this course?" rows={3} value={form.motivation} onChange={(e) => setForm({ ...form, motivation: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            {err && <p className="text-sm text-destructive">{err}</p>}
            <button disabled={status === "loading"} className="btn-primary w-full justify-center">
              {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" />} Submit registration
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
