import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Mail, MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { SOCIAL_LINKS } from "@/lib/social";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { submitOrQueue } from "@/lib/offline-queue";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Geekie I-Solutions" },
      { name: "description", content: "Get in touch with Geekie I-Solutions Limited. Abakaliki, Ebonyi State, Nigeria. geekiesolutions@gmail.com." },
      { property: "og:title", content: "Contact Geekie I-Solutions" },
      { property: "og:description", content: "Talk to us about projects, training, and partnerships." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", organisation: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "queued" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg(null);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      organisation: form.organisation.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    try {
      const outcome = await submitOrQueue("contact", payload, async () => {
        const { error } = await supabase.from("contact_messages").insert({
          name: payload.name,
          email: payload.email,
          organisation: payload.organisation || null,
          subject: payload.subject || null,
          message: payload.message,
        });
        if (error) throw new Error(error.message);
      });
      setStatus(outcome === "queued" ? "queued" : "success");
      setForm({ name: "", email: "", organisation: "", subject: "", message: "" });
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Please try again.");
    }
  };


  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Contact"
        title={<>Let's <span className="text-gradient">build something</span> together.</>}
        description="Projects, partnerships, training, press, or careers — we'd love to hear from you."
      />

      <section className="container-x py-16 grid lg:grid-cols-[1fr_1.4fr] gap-10">
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <MapPin className="h-5 w-5 text-[color:var(--ember)]" />
            <div className="mt-3 font-display text-lg font-semibold">Visit us</div>
            <p className="mt-1 text-sm text-muted-foreground">
              No 23 Ezza Road, Opp WDC,<br />Abakaliki, Ebonyi State, Nigeria
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <Mail className="h-5 w-5 text-[color:var(--ember)]" />
            <div className="mt-3 font-display text-lg font-semibold">Email</div>
            <a className="mt-1 inline-block text-sm text-[color:var(--deep)] font-medium" href="mailto:geekiesolutions@gmail.com">
              geekiesolutions@gmail.com
            </a>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">Follow us</div>
            <div className="mt-4 flex gap-3">
              {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="h-10 w-10 rounded-full grid place-items-center border border-border hover:bg-muted text-foreground/80 hover:text-foreground transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="rounded-2xl border border-border bg-card p-7 shadow-card space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Your name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
            <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Organisation" value={form.organisation} onChange={(v) => setForm({ ...form, organisation: v })} />
            <Field label="Subject" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} />
          </div>

          <div>
            <label className="text-sm font-medium">Message</label>
            <textarea
              required
              rows={6}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--sky-bright)]"
              placeholder="Tell us about your project, programme, or enquiry…"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={status === "loading"} className="btn-primary disabled:opacity-60">
              {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
              {status === "loading" ? "Sending…" : "Send message"}
            </button>
            {status === "success" && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[color:var(--deep)]">
                <CheckCircle2 className="h-4 w-4 text-[color:var(--ember)]" /> Thanks — we'll get back to you shortly.
              </span>
            )}
            {status === "queued" && (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[color:var(--deep)]">
                <CheckCircle2 className="h-4 w-4 text-[color:var(--ember)]" /> You're offline — your message is saved and
                will be sent automatically once you're back online.
              </span>
            )}
            {status === "error" && (
              <span className="text-sm text-destructive">Couldn't send: {errorMsg ?? "please try again."}</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">We typically respond within one business day.</p>
        </form>
      </section>
    </SiteLayout>
  );
}

function Field({
  label, value, onChange, type = "text", required,
}: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--sky-bright)]"
      />
    </div>
  );
}
