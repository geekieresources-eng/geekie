import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, Trash2, Save, Upload, Eye, EyeOff, ImagePlus, GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { privateContentImageUrl } from "@/lib/content-images";

export const Route = createFileRoute("/_authenticated/admin/gallery")({
  component: AdminGalleryPage,
});

type Item = {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  category: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

const CATEGORIES = ["Training Events", "Workshops", "Projects", "Conferences", "Technology Activities"];

const empty: Omit<Item, "id" | "created_at" | "updated_at"> = {
  title: "",
  description: "",
  image_url: "",
  category: "Training Events",
  sort_order: 0,
  is_published: true,
};

function AdminGalleryPage() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [editing, setEditing] = useState<Partial<Item> | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => { void privateContentImageUrl("gallery", editing?.image_url).then(setPreview).catch(() => setPreview(null)); }, [editing?.image_url]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    const rows = (data as Item[]) ?? [];
    setItems(rows);
    const urls = await Promise.all(rows.map(async (r) => [r.id, await privateContentImageUrl("gallery", r.image_url) ?? ""] as const));
    setPreviews(Object.fromEntries(urls));
  };
  useEffect(() => { load(); }, []);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("gallery").upload(path, file, { cacheControl: "3600", upsert: false });
      if (upErr) throw upErr;
      setEditing((e) => ({ ...(e ?? empty), image_url: path }));
      toast.success("Image uploaded");
    } catch (e: any) {
      toast.error(e.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.title?.trim() || !editing.image_url?.trim()) {
      toast.error("Title and image are required");
      return;
    }
    setSaving(true);
    const nextOrder =
      editing.sort_order && editing.sort_order > 0
        ? editing.sort_order
        : (items && items.length ? Math.max(...items.map((i) => i.sort_order)) + 1 : 1);
    const payload = {
      title: editing.title.trim(),
      description: editing.description ?? null,
      image_url: editing.image_url.trim(),
      category: editing.category ?? "Training Events",
      sort_order: Number(nextOrder) || 0,
      is_published: !!editing.is_published,
    };
    const { error } = editing.id
      ? await supabase.from("gallery_items").update(payload).eq("id", editing.id)
      : await supabase.from("gallery_items").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing.id ? "Gallery item updated" : "Photo added to gallery");
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this photo?")) return;
    const { error } = await supabase.from("gallery_items").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const togglePublish = async (i: Item) => {
    const { error } = await supabase.from("gallery_items").update({ is_published: !i.is_published }).eq("id", i.id);
    if (error) return toast.error(error.message);
    load();
  };

  const persistOrder = async (list: Item[]) => {
    setItems(list);
    // Assign sort_order = index+1 to each; batch updates
    await Promise.all(
      list.map((it, idx) =>
        it.sort_order === idx + 1
          ? Promise.resolve()
          : supabase.from("gallery_items").update({ sort_order: idx + 1 }).eq("id", it.id)
      )
    );
  };

  const move = async (id: string, dir: -1 | 1) => {
    if (!items) return;
    const idx = items.findIndex((i) => i.id === id);
    const j = idx + dir;
    if (idx < 0 || j < 0 || j >= items.length) return;
    const next = items.slice();
    [next[idx], next[j]] = [next[j], next[idx]];
    await persistOrder(next);
  };

  const onDrop = async (targetId: string) => {
    if (!items || !dragId || dragId === targetId) return;
    const from = items.findIndex((i) => i.id === dragId);
    const to = items.findIndex((i) => i.id === targetId);
    if (from < 0 || to < 0) return;
    const next = items.slice();
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setDragId(null);
    await persistOrder(next);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl font-bold">Gallery</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload photos, reorder them by drag & drop or with the arrow buttons, and organise by category.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setEditing({ ...empty })}>
          <Plus className="h-4 w-4" /> New photo
        </button>
      </div>

      {editing && (
        <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card space-y-4">
          <h2 className="font-display text-xl font-bold">{editing.id ? "Edit photo" : "New photo"}</h2>
          <div className="grid md:grid-cols-[220px_1fr] gap-6">
            <div>
              <div className="aspect-[4/3] rounded-xl border border-dashed border-border bg-muted/40 grid place-items-center overflow-hidden">
                {editing.image_url ? (
                  <img src={preview ?? undefined} alt="" className="h-full w-full object-cover" />
                ) : (
                  <ImagePlus className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="mt-2 w-full btn-ghost justify-center"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? "Uploading…" : "Upload image"}
              </button>
            </div>
            <div className="space-y-4">
              <Field label="Title *">
                <input className="input" value={editing.title ?? ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </Field>
              <Field label="Description / caption">
                <textarea className="input min-h-[80px]" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Category">
                  <select className="input" value={editing.category ?? "Training Events"} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                    {CATEGORIES.map((c) => (<option key={c}>{c}</option>))}
                  </select>
                </Field>
                <Field label="Sort order (0 = auto-append)">
                  <input className="input" type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
                </Field>
              </div>
              <Field label="Image URL (or upload above)">
                <input className="input" value={editing.image_url ?? ""} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="https://…" />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={!!editing.is_published} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} />
                Show on the public gallery
              </label>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
            </button>
          </div>
        </div>
      )}

      <div className="mt-8">
        {items === null ? (
          <div className="p-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground border border-border rounded-2xl bg-card">No gallery photos yet.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((i, idx) => (
              <div
                key={i.id}
                draggable
                onDragStart={() => setDragId(i.id)}
                onDragOver={(e) => { e.preventDefault(); }}
                onDrop={() => onDrop(i.id)}
                onDragEnd={() => setDragId(null)}
                className={`rounded-2xl border bg-card overflow-hidden shadow-card transition ${dragId === i.id ? "opacity-50 border-[color:var(--sky-bright)]" : "border-border"}`}
              >
                <div className="aspect-[4/3] bg-muted overflow-hidden relative">
                  <img src={previews[i.id]} alt={i.title} className="h-full w-full object-cover" />
                  <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-md bg-black/50 text-white text-[10px] cursor-grab">
                    <GripVertical className="h-3 w-3" /> #{idx + 1}
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[10px] uppercase tracking-[0.16em] font-semibold text-[color:var(--ember)]">{i.category}</div>
                      <div className="font-semibold mt-1">{i.title}</div>
                    </div>
                    <button onClick={() => togglePublish(i)} className={`text-xs px-2 py-1 rounded-full inline-flex items-center gap-1 shrink-0 ${i.is_published ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                      {i.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {i.is_published ? "Live" : "Draft"}
                    </button>
                  </div>
                  {i.description && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{i.description}</p>}
                  <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex gap-1">
                      <button className="btn-ghost px-2 py-1" onClick={() => move(i.id, -1)} disabled={idx === 0} title="Move up">
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button className="btn-ghost px-2 py-1" onClick={() => move(i.id, 1)} disabled={idx === items.length - 1} title="Move down">
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex gap-3">
                      <button className="text-[color:var(--deep)] font-medium hover:underline" onClick={() => setEditing(i)}>Edit</button>
                      <button className="text-destructive hover:underline inline-flex items-center gap-1" onClick={() => remove(i.id)}>
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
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
