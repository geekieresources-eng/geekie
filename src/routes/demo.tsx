import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { submitDemoRequest } from "@/lib/demo.functions";
import { COMPANY } from "@/lib/company";
import { GPORTAL_MODULES } from "@/lib/gportal-modules";
import { Loader2, CheckCircle2, Phone, Mail, MapPin, CalendarClock, CalendarPlus, CloudOff } from "lucide-react";
import { submitOrQueue } from "@/lib/offline-queue";


const TITLE = "Book a Demo — GPortal Suite | Geekie I-Solutions";
const DESC =
  "Book a guided demonstration of GPortal Suite, Africa's AI-powered School Digital Operating System, configured around your institution's own classes, grading policy and reporting needs.";

export const Route = createFileRoute("/demo")({
  validateSearch: (search: Record<string, unknown>): { source?: string; cta?: string } => {
    const out: { source?: string; cta?: string } = {};
    if (typeof search["source"] === "string") out.source = (search["source"] as string).slice(0, 60);
    if (typeof search["cta"] === "string") out.cta = (search["cta"] as string).slice(0, 30);
    return out;
  },
  head: () => ({

    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Book a GPortal Suite Demo" },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://geekie.lovable.app/demo" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Book a GPortal Suite Demo" },
      { name: "twitter:description", content: DESC },
    ],
    links: [{ rel: "canonical", href: "https://geekie.lovable.app/demo" }],
  }),
  component: DemoPage,
});

const roles = ["Proprietor / Board", "Principal / Head of School", "Administrator / Registrar", "Bursar / Finance", "Teacher", "Government / Agency", "NGO / Development Partner", "Other"];
const sizes = ["Under 200 learners", "200 – 500 learners", "500 – 1,000 learners", "Over 1,000 learners"];

const moduleOptions = [{ slug: "full-suite", title: "Full GPortal Suite" }, ...GPORTAL_MODULES.map((m) => ({ slug: m.slug, title: m.title }))];

const empty = { name: "", email: "", phone: "", organisation: "", role: roles[0], size: sizes[0], moduleSlug: "full-suite", preferred: "", message: "" };

function DemoPage() {
  const { source, cta } = Route.useSearch();
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "queued" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [emailed, setEmailed] = useState(false);
  const submit = useServerFn(submitDemoRequest);

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg(null);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      organisation: form.organisation.trim(),
      role: form.role,
      size: form.size,
      moduleSlug: form.moduleSlug,
      moduleTitle: moduleOptions.find((m) => m.slug === form.moduleSlug)?.title ?? "Full GPortal Suite",
      preferred: form.preferred.trim(),
      message: form.message.trim(),
      source: source ?? "demo-page",
      ctaType: cta ?? "demo",
    };

    try {
      const outcome = await submitOrQueue("demo", payload, async () => {
        const res = await submit({ data: payload });
        setEmailed(Boolean(res?.delivery?.confirmationEmail));
      });
      setStatus(outcome === "queued" ? "queued" : "success");
      setForm(empty);
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };


  const field = "mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--sky-bright)]";

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Book a Demo"
        title={<>See what a <span className="text-gradient">Smart School</span> actually looks like.</>}
        description="Tell us about your institution and we will schedule a guided walkthrough of GPortal Suite with your own academic structure, grading policy and reporting requirements."
      />

      <section className="container-x py-16 grid lg:grid-cols-[1.4fr_1fr] gap-10">
        <div className="rounded-2xl border border-border bg-card p-7 md:p-9 shadow-card">
          {status === "queued" ? (
            <div className="py-12 text-center">
              <CloudOff className="mx-auto h-12 w-12 text-[color:var(--deep)]" />
              <h2 className="mt-5 font-display text-2xl font-bold">Saved — you're offline</h2>
              <p className="mt-3 text-muted-foreground max-w-md mx-auto">
                Your demo request is stored safely on this device and will be sent automatically the moment your
                connection returns. You can close this page in the meantime.
              </p>
              <button className="btn-primary mt-7" onClick={() => setStatus("idle")}>Book another demo</button>
            </div>
          ) : status === "success" ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[color:var(--ember)]" />
              <h2 className="mt-5 font-display text-2xl font-bold">Demo request received</h2>
              <p className="mt-3 text-muted-foreground max-w-md mx-auto">
                {emailed
                  ? "A confirmation email is on its way. Our team will contact you to confirm a date and time."
                  : "Our team will contact you to confirm a date and time."}{" "}
                For anything urgent, call {COMPANY.phones[0]}.
              </p>
              {COMPANY.schedulingUrl ? (
                <a href={COMPANY.schedulingUrl} target="_blank" rel="noopener noreferrer" className="btn-accent mt-7 inline-flex">
                  <CalendarPlus className="h-4 w-4" /> Pick a slot in our calendar
                </a>
              ) : null}
              <button className="btn-primary mt-7 ml-3" onClick={() => setStatus("idle")}>Book another demo</button>

            </div>
          ) : (
            <form onSubmit={onSubmit} className="grid sm:grid-cols-2 gap-5">
              <h2 className="sm:col-span-2 font-display text-2xl font-bold">Request your demonstration</h2>

              <label className="text-sm font-medium">Full name*
                <input required value={form.name} onChange={set("name")} className={field} autoComplete="name" />
              </label>
              <label className="text-sm font-medium">Work email*
                <input required type="email" value={form.email} onChange={set("email")} className={field} autoComplete="email" />
              </label>
              <label className="text-sm font-medium">Phone / WhatsApp
                <input value={form.phone} onChange={set("phone")} className={field} autoComplete="tel" />
              </label>
              <label className="text-sm font-medium">Institution / Organisation*
                <input required value={form.organisation} onChange={set("organisation")} className={field} autoComplete="organization" />
              </label>
              <label className="text-sm font-medium">Your role
                <select value={form.role} onChange={set("role")} className={field}>
                  {roles.map((r) => <option key={r}>{r}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium">Institution size
                <select value={form.size} onChange={set("size")} className={field}>
                  {sizes.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium sm:col-span-2">Module of interest
                <select value={form.moduleSlug} onChange={set("moduleSlug")} className={field}>
                  {moduleOptions.map((m) => <option key={m.slug} value={m.slug}>{m.title}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium sm:col-span-2">Preferred date &amp; time
                <input value={form.preferred} onChange={set("preferred")} placeholder="e.g. Tuesday 10am WAT" className={field} />
              </label>
              <label className="text-sm font-medium sm:col-span-2">What would you like us to focus on?
                <textarea rows={4} value={form.message} onChange={set("message")} className={field} />
              </label>

              {status === "error" && (
                <p className="sm:col-span-2 text-sm text-destructive" role="alert">{errorMsg ?? "Something went wrong. Please try again."}</p>
              )}

              <div className="sm:col-span-2">
                <button className="btn-primary" disabled={status === "loading"}>
                  {status === "loading" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : "Book my demo"}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <CalendarClock className="h-5 w-5 text-[color:var(--ember)]" />
            <h2 className="mt-3 font-display text-lg font-semibold">What to expect</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>45 minutes, online or on-site.</li>
              <li>Walkthrough of the modules relevant to your role.</li>
              <li>A short digital readiness conversation using SSTF®.</li>
              <li>Clear next steps and indicative timelines.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card space-y-3 text-sm">
            <div className="flex gap-2"><MapPin className="h-4 w-4 mt-0.5 text-[color:var(--deep)]" /> {COMPANY.address}</div>
            <a href={`mailto:${COMPANY.email}`} className="flex gap-2 hover:underline"><Mail className="h-4 w-4 mt-0.5 text-[color:var(--deep)]" /> {COMPANY.email}</a>
            {COMPANY.phones.map((p) => (
              <a key={p} href={`tel:${p}`} className="flex gap-2 hover:underline"><Phone className="h-4 w-4 mt-0.5 text-[color:var(--deep)]" /> {p}</a>
            ))}
            <a
              href={`https://wa.me/${COMPANY.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-accent mt-2 inline-flex text-xs"
            >
              Chat on WhatsApp
            </a>
          </div>
        </aside>
      </section>
    </SiteLayout>
  );
}
