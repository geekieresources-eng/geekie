import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, Trash2, Save, Star, Eye, EyeOff, Upload } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/testimonials")({
  component: AdminTestimonialsPage,
});

type Testimonial = {
  id: string;
  name: string;
  role: string | null;
  group_name: string;
  quote: string;
  avatar_url: string | null;
  rating: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

const empty: Omit<Testimonial, "id" | "created_at" | "updated_at"> = {
  name: "",
  role: "",
  group_name: "Students",
  quote: "",
  avatar_url: "",
  rating: 5,
  is_published: true,
};

async function signedUrl(path: string): Promise<string | null> {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const { data } = await supabase.storage.from("testimonials").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  return data?.signedUrl ?? null;
}

function AdminTestimonialsPage() {
  const [items, setItems] = useState<Testimonial[] | null>(null);
  const [editing, setEditing] = useState<(Partial<Testimonial> & { _avatar_path?: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const { data, error } = await supabase.from("testimonials").select("*").order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    const rows = (data as Testimonial[]) ?? [];
    // Resolve signed URLs for storage-based avatars
    const resolved = await Promise.all(
      rows.map(async (t) => ({ ...t, avatar_url: t.avatar_url ? await signedUrl(t.avatar_url) : null })),
    );
    setItems(resolved);
  };
  useEffect(() => {
    load();
  }, []);

  const uploadAvatar = async (file: File) => {
    if (!editing) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB");
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("testimonials").upload(path, file, { contentType: file.type });
      if (error) throw error;
      const url = await signedUrl(path);
      setEditing({ ...editing, avatar_url: path, _avatar_path: url ?? undefined });
      toast.success("Avatar uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.name?.trim() || !editing.quote?.trim()) {
      toast.error("Name and quote are required");
      return;
    }
    setSaving(true);
    const payload = {
      name: editing.name.trim(),
      role: editing.role ?? null,
      group_name: editing.group_name ?? "Students",
      quote: editing.quote.trim(),
      avatar_url: editing.avatar_url ?? null,
      rating: Math.max(1, Math.min(5, Number(editing.rating) || 5)),
      is_published: !!editing.is_published,
    };
    const { error } = editing.id
      ? await supabase.from("testimonials").update(payload).eq("id", editing.id)
      : await supabase.from("testimonials").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing.id ? "Testimonial updated" : "Testimonial posted");
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this testimonial?")) return;
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const togglePublish = async (t: Testimonial) => {
    const { error } = await supabase.from("testimonials").update({ is_published: !t.is_published }).eq("id", t.id);
    if (error) return toast.error(error.message);
    load();
  };

  const previewAvatar = editing?._avatar_path
    || (editing?.avatar_url?.startsWith("http") ? editing.avatar_url : null);

  return (
    <div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl font-bold">Testimonials</h1>
          <p className="mt-1 text-sm text-muted-foreground">Curate testimonials shown on the public site.</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing({ ...empty })}>
          <Plus className="h-4 w-4" /> New testimonial
        </button>
      </div>

      {editing && (
        <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card space-y-4">
          <h2 className="font-display text-xl font-bold">{editing.id ? "Edit testimonial" : "New testimonial"}</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Name *">
              <input className="input" value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </Field>
            <Field label="Role / title">
              <input className="input" value={editing.role ?? ""} onChange={(e) => setEditing({ ...editing, role: e.target.value })} />
            </Field>
            <Field label="Group">
              <select className="input" value={editing.group_name ?? "Students"} onChange={(e) => setEditing({ ...editing, group_name: e.target.value })}>
                <option>Students</option>
                <option>Clients</option>
                <option>Partners</option>
                <option>Organizations</option>
              </select>
            </Field>
            <Field label="Rating (1-5)">
              <input className="input" type="number" min={1} max={5} value={editing.rating ?? 5} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Avatar image">
            <div className="flex items-center gap-4">
              {previewAvatar ? (
                <img src={previewAvatar} alt="" className="h-16 w-16 rounded-full object-cover border border-border" />
              ) : (
                <div className="h-16 w-16 rounded-full grid place-items-center bg-muted text-lg font-semibold">
                  {(editing.name ?? "?").slice(0, 1)}
                </div>
              )}
              <label className="flex items-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-2.5 cursor-pointer hover:bg-muted">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                <span className="text-sm">{uploading ? "Uploading..." : "Upload image (max 5 MB)"}</span>
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
              </label>
              {editing.avatar_url && (
                <button type="button" className="text-xs text-destructive hover:underline"
                  onClick={() => setEditing({ ...editing, avatar_url: "", _avatar_path: undefined })}>Remove</button>
              )}
            </div>
          </Field>
          <Field label="Quote *">
            <textarea className="input min-h-[120px]" value={editing.quote ?? ""} onChange={(e) => setEditing({ ...editing, quote: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!editing.is_published} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} />
            Publish on the site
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
          <div className="col-span-full p-10 text-center text-sm text-muted-foreground border border-border rounded-2xl bg-card">No testimonials yet.</div>
        ) : (
          items.map((t) => (
            <div key={t.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex items-start gap-3">
                {t.avatar_url ? (
                  <img src={t.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <div className="h-10 w-10 rounded-full grid place-items-center bg-muted text-sm font-semibold">
                    {t.name.slice(0, 1)}
                  </div>
                )}
                <div className="flex-1">
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role ?? "—"} · {t.group_name}</div>
                </div>
                <button onClick={() => togglePublish(t)} className={`text-xs px-2 py-1 rounded-full inline-flex items-center gap-1 ${t.is_published ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                  {t.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {t.is_published ? "Live" : "Draft"}
                </button>
              </div>
              <p className="mt-3 text-sm text-foreground/80 italic">"{t.quote}"</p>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-0.5 text-[color:var(--ember)]">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <div className="text-xs">
                  <button className="text-[color:var(--deep)] font-medium hover:underline" onClick={() => setEditing(t)}>Edit</button>
                  <button className="ml-3 text-destructive hover:underline inline-flex items-center gap-1" onClick={() => remove(t.id)}>
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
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
