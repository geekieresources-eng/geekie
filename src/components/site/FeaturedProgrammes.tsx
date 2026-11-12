import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Sparkles, CheckCircle2, X, Calendar } from "lucide-react";
import { toast } from "sonner";

type Programme = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  flyer_url: string | null;
  cta_label: string | null;
  start_date: string | null;
  end_date: string | null;
  _preview?: string | null;
};

async function signedUrl(path: string): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const { data } = await supabase.storage.from("programme-flyers").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  return data?.signedUrl ?? null;
}

export function FeaturedProgrammes() {
  const [items, setItems] = useState<Programme[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Programme | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("featured_programmes")
        .select("id,title,subtitle,description,flyer_url,cta_label,start_date,end_date")
        .eq("is_active", true)
        .order("sort_order")
        .order("created_at", { ascending: false });
      const rows = (data as Programme[]) ?? [];
      const resolved = await Promise.all(rows.map(async (p) => ({ ...p, _preview: p.flyer_url ? await signedUrl(p.flyer_url) : null })));
      setItems(resolved);
      setLoading(false);
    })();
  }, []);

  if (loading || items.length === 0) return null;

  return (
    <section className="container-x py-16">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="h-5 w-5 text-[color:var(--ember)]" />
        <span className="eyebrow" style={{ color: "var(--ember)", background: "color-mix(in oklch, var(--ember) 10%, transparent)", borderColor: "color-mix(in oklch, var(--ember) 25%, transparent)" }}>
          Featured Programmes
        </span>
      </div>
      <h2 className="font-display text-3xl md:text-4xl font-bold">Now open for registration</h2>

      <div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((p) => (
          <article key={p.id} className="rounded-2xl border border-border bg-card overflow-hidden shadow-card flex flex-col">
            {p._preview && (
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <img src={p._preview} alt={p.title} className="w-full h-full object-cover" loading="lazy" />
              </div>
            )}
            <div className="p-5 flex flex-col flex-1">
              <h3 className="font-display text-lg font-bold">{p.title}</h3>
              {p.subtitle && <p className="text-sm text-[color:var(--deep)] font-medium mt-0.5">{p.subtitle}</p>}
              {(p.start_date || p.end_date) && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {p.start_date && new Date(p.start_date).toLocaleDateString()}
                  {p.end_date && ` – ${new Date(p.end_date).toLocaleDateString()}`}
                </div>
              )}
              {p.description && <p className="mt-3 text-sm text-foreground/75 line-clamp-3">{p.description}</p>}
              <button onClick={() => setActive(p)} className="btn-accent mt-5 self-start text-sm">
                {p.cta_label || "Register Now"}
              </button>
            </div>
          </article>
        ))}
      </div>

      {active && <RegisterDialog programme={active} onClose={() => setActive(null)} />}
    </section>
  );
}

function RegisterDialog({ programme, onClose }: { programme: Programme; onClose: () => void }) {
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", notes: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [err, setErr] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    const name = form.full_name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    if (name.length < 2) e.full_name = "Please enter your full name (at least 2 characters).";
    if (name.length > 120) e.full_name = "Name must be under 120 characters.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) e.email = "Please enter a valid email address.";
    if (email.length > 255) e.email = "Email must be under 255 characters.";
    if (phone && !/^[+()\d\s-]{7,20}$/.test(phone)) e.phone = "Please enter a valid phone number.";
    if (form.notes.trim().length > 1000) e.notes = "Notes must be under 1000 characters.";
    setFieldErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!validate()) return;
    setStatus("loading");
    const { error } = await supabase.from("programme_registrations").insert({
      programme_id: programme.id,
      programme_title: programme.title,
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      notes: form.notes.trim() || null,
    });
    if (error) {
      setStatus("error"); setErr("We couldn't complete your registration. This programme may have closed — please refresh and try again."); return;
    }
    setStatus("success");
    toast.success("Registration submitted");
  };


  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-card rounded-2xl border border-border shadow-card max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">Register</div>
            <h3 className="font-display text-xl font-semibold">{programme.title}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-md"><X className="h-4 w-4" /></button>
        </div>
        {status === "success" ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto text-green-600" />
            <h4 className="mt-3 font-display text-xl font-bold">Registration received</h4>
            <p className="mt-2 text-sm text-muted-foreground">
              Thank you, {form.full_name.trim().split(" ")[0]}. Your place on <strong>{programme.title}</strong> has been recorded and a
              confirmation will be sent to <strong>{form.email.trim()}</strong>. Our team will be in touch shortly with next steps.
            </p>
            <button onClick={onClose} className="btn-primary mt-6 mx-auto">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="p-5 space-y-3">
            <div>
              <input placeholder="Full name" value={form.full_name} maxLength={120} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
              {fieldErrors.full_name && <p className="mt-1 text-xs text-destructive">{fieldErrors.full_name}</p>}
            </div>
            <div>
              <input type="email" placeholder="Email" value={form.email} maxLength={255} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
              {fieldErrors.email && <p className="mt-1 text-xs text-destructive">{fieldErrors.email}</p>}
            </div>
            <div>
              <input placeholder="Phone (optional)" value={form.phone} maxLength={20} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
              {fieldErrors.phone && <p className="mt-1 text-xs text-destructive">{fieldErrors.phone}</p>}
            </div>
            <div>
              <textarea placeholder="Anything we should know? (optional)" rows={3} maxLength={1000} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full rounded-lg border border-border bg-background px-4 py-2.5" />
              {fieldErrors.notes && <p className="mt-1 text-xs text-destructive">{fieldErrors.notes}</p>}
            </div>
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
