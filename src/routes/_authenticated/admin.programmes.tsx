import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, Trash2, Save, Upload, Eye, EyeOff, Users, Download } from "lucide-react";
import { toast } from "sonner";
import { csvDownload } from "@/lib/finance/engine";
import { privateContentImageUrl } from "@/lib/content-images";

export const Route = createFileRoute("/_authenticated/admin/programmes")({
  component: AdminProgrammesPage,
});

type Programme = {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  flyer_url: string | null;
  cta_label: string | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type Registration = {
  id: string;
  programme_title: string;
  full_name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  created_at: string;
};

function exportRegistrationsCsv(rows: Registration[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Name", "Email", "Phone", "Programme", "Notes", "Registered at"];
  const lines = [
    header.map(esc).join(","),
    ...rows.map((r) =>
      [r.full_name, r.email, r.phone, r.programme_title, r.notes, new Date(r.created_at).toISOString()]
        .map(esc)
        .join(","),
    ),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `programme-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}


const empty: Omit<Programme, "id" | "created_at" | "updated_at"> = {
  title: "",
  subtitle: "",
  description: "",
  flyer_url: "",
  cta_label: "Register Now",
  start_date: null,
  end_date: null,
  is_active: true,
  sort_order: 0,
};

async function signedUrl(path: string): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const { data } = await supabase.storage.from("programme-flyers").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  return data?.signedUrl ?? null;
}

function AdminProgrammesPage() {
  const [items, setItems] = useState<(Programme & { _preview?: string | null })[] | null>(null);
  const [editing, setEditing] = useState<(Partial<Programme> & { _preview?: string | null }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [regs, setRegs] = useState<Registration[] | null>(null);
  const [showRegs, setShowRegs] = useState(false);

  const load = async () => {
    const { data, error } = await supabase.from("featured_programmes").select("*").order("sort_order").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    const rows = (data as Programme[]) ?? [];
    const resolved = await Promise.all(rows.map(async (p) => ({ ...p, _preview: p.flyer_url ? await signedUrl(p.flyer_url) : null })));
    setItems(resolved);
  };

  const loadRegs = async () => {
    const { data, error } = await supabase.from("programme_registrations").select("*").order("created_at", { ascending: false });
    if (error) return toast.error(error.message);
    setRegs((data as Registration[]) ?? []);
  };

  useEffect(() => { load(); }, []);

  const uploadFlyer = async (file: File) => {
    if (!editing) return;
    if (file.size > 10 * 1024 * 1024) return toast.error("Image must be under 10 MB");
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("programme-flyers").upload(path, file, { contentType: file.type });
      if (error) throw error;
      const url = await signedUrl(path);
      setEditing({ ...editing, flyer_url: path, _preview: url });
      toast.success("Flyer uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!editing?.title?.trim()) return toast.error("Title is required");
    setSaving(true);
    const payload = {
      title: editing.title.trim(),
      subtitle: editing.subtitle ?? null,
      description: editing.description ?? null,
      flyer_url: editing.flyer_url ?? null,
      cta_label: editing.cta_label ?? "Register Now",
      start_date: editing.start_date || null,
      end_date: editing.end_date || null,
      is_active: !!editing.is_active,
      sort_order: Number(editing.sort_order) || 0,
    };
    const { error } = editing.id
      ? await supabase.from("featured_programmes").update(payload).eq("id", editing.id)
      : await supabase.from("featured_programmes").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing.id ? "Programme updated" : "Programme posted");
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this programme? Registrations will be kept but unlinked.")) return;
    const { error } = await supabase.from("featured_programmes").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const toggle = async (p: Programme) => {
    const { error } = await supabase.from("featured_programmes").update({ is_active: !p.is_active }).eq("id", p.id);
    if (error) return toast.error(error.message);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl font-bold">Featured programmes</h1>
          <p className="mt-1 text-sm text-muted-foreground">Bootcamps, cohorts, discount rollouts — active programmes appear on the homepage with a registration form.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={() => { setShowRegs(true); loadRegs(); }}>
            <Users className="h-4 w-4" /> View registrations
          </button>
          <button className="btn-primary" onClick={() => setEditing({ ...empty })}>
            <Plus className="h-4 w-4" /> New programme
          </button>
        </div>
      </div>

      {editing && (
        <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card space-y-4">
          <h2 className="font-display text-xl font-bold">{editing.id ? "Edit programme" : "New programme"}</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Title *">
              <input className="input" value={editing.title ?? ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Field>
            <Field label="Subtitle">
              <input className="input" value={editing.subtitle ?? ""} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} placeholder="e.g. AI Bootcamp — Cohort 5" />
            </Field>
            <Field label="Start date">
              <input type="date" className="input" value={editing.start_date ?? ""} onChange={(e) => setEditing({ ...editing, start_date: e.target.value })} />
            </Field>
            <Field label="End date">
              <input type="date" className="input" value={editing.end_date ?? ""} onChange={(e) => setEditing({ ...editing, end_date: e.target.value })} />
            </Field>
            <Field label="CTA label">
              <input className="input" value={editing.cta_label ?? ""} onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })} />
            </Field>
            <Field label="Sort order">
              <input type="number" className="input" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Description">
            <textarea className="input min-h-[120px]" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </Field>
          <Field label="Flyer image">
            <div className="flex items-center gap-4">
              {editing._preview ? (
                <img src={editing._preview} alt="" className="h-32 w-32 rounded-lg object-cover border border-border" />
              ) : (
                <div className="h-32 w-32 rounded-lg grid place-items-center bg-muted text-xs text-muted-foreground border border-dashed border-border">No flyer</div>
              )}
              <label className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-2.5 cursor-pointer hover:bg-muted">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                <span className="text-sm">{uploading ? "Uploading..." : "Upload flyer (max 10 MB)"}</span>
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadFlyer(e.target.files[0])} />
              </label>
              {editing.flyer_url && (
                <button type="button" className="text-xs text-destructive hover:underline"
                  onClick={() => setEditing({ ...editing, flyer_url: "", _preview: null })}>Remove</button>
              )}
            </div>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
            Active (show on homepage)
          </label>
          <div className="flex gap-2 justify-end">
            <button className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 grid md:grid-cols-2 gap-4">
        {items === null ? (
          <div className="col-span-full p-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : items.length === 0 ? (
          <div className="col-span-full p-10 text-center text-sm text-muted-foreground border border-border rounded-2xl bg-card">No programmes yet.</div>
        ) : (
          items.map((p) => (
            <div key={p.id} className="rounded-2xl border border-border bg-card overflow-hidden shadow-card">
              {p._preview && <img src={p._preview} alt="" className="w-full h-40 object-cover" />}
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display font-bold">{p.title}</div>
                    {p.subtitle && <div className="text-xs text-muted-foreground">{p.subtitle}</div>}
                  </div>
                  <button onClick={() => toggle(p)} className={`text-xs px-2 py-1 rounded-full inline-flex items-center gap-1 ${p.is_active ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                    {p.is_active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {p.is_active ? "Live" : "Hidden"}
                  </button>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Order: {p.sort_order}</span>
                  <div>
                    <button className="text-[color:var(--deep)] font-medium hover:underline" onClick={() => setEditing({ ...p, _preview: p._preview })}>Edit</button>
                    <button className="ml-3 text-destructive hover:underline inline-flex items-center gap-1" onClick={() => remove(p.id)}>
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showRegs && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowRegs(false)}>
          <div className="bg-card rounded-2xl border border-border shadow-card max-w-3xl w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-display text-xl font-bold">Programme Registrations</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => exportRegistrationsCsv(regs ?? [])}
                  disabled={!regs || regs.length === 0}
                  className="btn-primary text-sm disabled:opacity-50"
                >
                  <Download className="h-4 w-4" /> Export CSV
                </button>
                <button onClick={() => setShowRegs(false)} className="text-sm text-muted-foreground hover:text-foreground">Close</button>
              </div>
            </div>
            <div className="p-5">
              {regs === null ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : regs.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">No registrations yet.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="text-xs uppercase text-muted-foreground">
                    <tr><th className="text-left p-2">Name</th><th className="text-left p-2">Email</th><th className="text-left p-2">Programme</th><th className="text-left p-2">Date</th></tr>
                  </thead>
                  <tbody>
                    {regs.map((r) => (
                      <tr key={r.id} className="border-t border-border">
                        <td className="p-2">{r.full_name}<div className="text-xs text-muted-foreground">{r.phone ?? "—"}</div></td>
                        <td className="p-2">{r.email}</td>
                        <td className="p-2">{r.programme_title}</td>
                        <td className="p-2 text-muted-foreground">{new Date(r.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">{label}</div>
      {children}
    </label>
  );
}
