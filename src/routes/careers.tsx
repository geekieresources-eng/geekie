import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Briefcase, GraduationCap, Sparkles, Loader2, CheckCircle2, X, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Careers — Geekie I-Solutions" },
      { name: "description", content: "Jobs, internships, and graduate programs at Geekie I-Solutions Limited. Build your career at a global technology innovation company." },
      { property: "og:title", content: "Careers — Geekie I-Solutions" },
      { property: "og:description", content: "Jobs, internships, and graduate programs." },
      { property: "og:url", content: "/careers" },
    ],
    links: [{ rel: "canonical", href: "/careers" }],
  }),
  component: CareersPage,
});

type Job = {
  id: string;
  title: string;
  employment_type: string | null;
  location: string | null;
  summary: string | null;
  description: string | null;
  requirements: string | null;
};

const fallbackJobs: Job[] = [
  { id: "f1", title: "Senior Full-Stack Engineer", employment_type: "Full-time", location: "Hybrid · Abakaliki", summary: null, description: null, requirements: null },
  { id: "f2", title: "AI / Machine Learning Engineer", employment_type: "Full-time", location: "Remote (Nigeria)", summary: null, description: null, requirements: null },
  { id: "f3", title: "Cybersecurity Analyst", employment_type: "Full-time", location: "Hybrid · Abakaliki", summary: null, description: null, requirements: null },
];

function CareersPage() {
  const [active, setActive] = useState<string | null>(null);
  const [jobs, setJobs] = useState<Job[] | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("job_postings")
        .select("id,title,employment_type,location,summary,description,requirements")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      setJobs((data as Job[]) ?? []);
    })();
  }, []);

  const list = jobs === null ? null : jobs.length ? jobs : fallbackJobs;

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Careers"
        title={<>Build the technology <span className="text-gradient">Africa needs next</span>.</>}
        description="We're hiring engineers, researchers, designers, and educators who care about real impact."
      />

      <section className="container-x py-16 grid md:grid-cols-3 gap-5">
        {[
          { icon: Briefcase, t: "Full-time roles", d: "Engineering, AI, data, security, design, and product." },
          { icon: GraduationCap, t: "Internships", d: "6-month structured internships with real project ownership." },
          { icon: Sparkles, t: "Graduate Program", d: "12-month rotation across engineering, AI, and academy delivery." },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-7 shadow-card">
            <Icon className="h-6 w-6 text-[color:var(--ember)]" />
            <h3 className="mt-4 font-display text-xl font-semibold">{t}</h3>
            <p className="mt-2 text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <section className="container-x pb-20">
        <h2 className="font-display text-2xl md:text-3xl font-bold">Open positions</h2>
        <div className="mt-6 divide-y divide-border border border-border rounded-2xl bg-card shadow-card">
          {list === null ? (
            <div className="p-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : list.map((j) => (
            <div key={j.id} className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-5">
              <div className="flex-1">
                <div className="font-display text-lg font-semibold">{j.title}</div>
                <div className="text-sm text-muted-foreground">{[j.employment_type, j.location].filter(Boolean).join(" · ") || "—"}</div>
                {j.summary && <p className="mt-2 text-sm text-foreground/75">{j.summary}</p>}
                {(j.description || j.requirements) && (
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer text-[color:var(--deep)] font-medium">View details</summary>
                    {j.description && <div className="mt-2 whitespace-pre-wrap text-foreground/80">{j.description}</div>}
                    {j.requirements && <div className="mt-3"><div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">Requirements</div><div className="whitespace-pre-wrap text-foreground/80">{j.requirements}</div></div>}
                  </details>
                )}
              </div>
              <button onClick={() => setActive(j.title)} className="btn-primary text-sm self-start sm:self-auto">Apply</button>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-muted/40 p-7 text-center">
          <p className="text-muted-foreground">Don't see the right role?</p>
          <button onClick={() => setActive("General Application")} className="mt-3 inline-flex btn-accent">Send a general application</button>
        </div>
      </section>

      {active && <ApplyDialog jobTitle={active} onClose={() => setActive(null)} />}
    </SiteLayout>
  );
}


function ApplyDialog({ jobTitle, onClose }: { jobTitle: string; onClose: () => void }) {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", cover_letter: "" });
  const [cv, setCv] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const name = form.full_name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    if (name.length < 2 || name.length > 120) { setStatus("error"); setErr("Please enter your full name (2–120 characters)."); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 255) { setStatus("error"); setErr("Please enter a valid email address."); return; }
    if (phone && !/^[+()\d\s-]{7,20}$/.test(phone)) { setStatus("error"); setErr("Please enter a valid phone number."); return; }
    if (form.cover_letter.trim().length > 5000) { setStatus("error"); setErr("Cover letter must be under 5,000 characters."); return; }
    setStatus("loading");
    try {
      let cv_url: string | null = null;
      if (cv) {
        if (cv.size > 10 * 1024 * 1024) throw new Error("CV must be under 10 MB");
        const ext = (cv.name.split(".").pop() || "pdf").toLowerCase();
        if (!["pdf", "doc", "docx"].includes(ext)) throw new Error("CV must be a PDF or Word document");
        const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("cvs").upload(path, cv, {
          contentType: cv.type || undefined,
        });
        if (upErr) throw new Error("We couldn't upload your CV. Please check it's a PDF or Word file under 10 MB and try again.");
        cv_url = path;
      }
      const { error } = await supabase.from("applications").insert({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        job_title: jobTitle,
        cover_letter: form.cover_letter.trim() || null,
        cv_url,
      });
      if (error) throw new Error("We couldn't submit your application. Please check your details and try again.");
      setStatus("success");
    } catch (e) {
      setStatus("error");
      setErr(e instanceof Error ? e.message : "Submission failed");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-2xl border border-border shadow-card max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">Apply</div>
            <h3 className="font-display text-xl font-semibold">{jobTitle}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-md"><X className="h-4 w-4" /></button>
        </div>
        {status === "success" ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto text-green-600" />
            <h4 className="mt-3 font-display text-xl font-bold">Application submitted</h4>
            <p className="mt-2 text-sm text-muted-foreground">Thank you. Our team will review your application and reach out if there's a match.</p>
            <button onClick={onClose} className="btn-primary mt-6 mx-auto">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="p-5 space-y-3">
            <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            <textarea placeholder="Cover letter (optional)" rows={4} value={form.cover_letter} onChange={(e) => setForm({ ...form, cover_letter: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
            <label className="flex items-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 cursor-pointer hover:bg-muted">
              <Upload className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-foreground/80 flex-1 truncate">
                {cv ? cv.name : "Upload CV (PDF, DOC, DOCX — max 10 MB)"}
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setCv(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>
            {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
            <button disabled={status === "loading"} className="btn-primary w-full justify-center">
              {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" />} Submit application
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
