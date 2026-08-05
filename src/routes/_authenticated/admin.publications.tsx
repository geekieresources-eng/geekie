import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PUBLICATION_KINDS, STATUS_LABEL, type PublicationStatus } from "@/lib/publications";
import { Loader2, Plus, Trash2, Save, X, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/publications")({
  component: AdminPublications,
});

type Row = {
  id: string;
  slug: string;
  title: string;
  kind: string;
  year: number;
  status: string;
  abstract: string;
  themes: string[];
  url: string | null;
  is_published: boolean;
  sort_order: number;
};

const STATUSES: PublicationStatus[] = ["published", "in-preparation", "planned"];

const field =
  "mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--sky-bright)]";

function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

const blank = {
  slug: "",
  title: "",
  kind: PUBLICATION_KINDS[0] as string,
  year: new Date().getFullYear(),
  status: "in-preparation" as string,
  abstract: "",
  themes: "",
  url: "",
  is_published: false,
  sort_order: 0,
};

function AdminPublications() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("publications")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("year", { ascending: false });
    setRows((data ?? []) as Row[]);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const startNew = () => {
    setForm(blank);
    setEditing("new");
    setError(null);
  };

  const startEdit = (r: Row) => {
    setForm({
      slug: r.slug,
      title: r.title,
      kind: r.kind,
      year: r.year,
      status: r.status,
      abstract: r.abstract,
      themes: r.themes.join(", "),
      url: r.url ?? "",
      is_published: r.is_published,
      sort_order: r.sort_order,
    });
    setEditing(r.id);
    setError(null);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      slug: form.slug.trim() || slugify(form.title),
      title: form.title.trim(),
      kind: form.kind,
      year: Number(form.year) || new Date().getFullYear(),
      status: form.status,
      abstract: form.abstract.trim(),
      themes: form.themes.split(",").map((t) => t.trim()).filter(Boolean),
      url: form.url.trim() || null,
      is_published: form.is_published,
      sort_order: Number(form.sort_order) || 0,
    };
    const res =
      editing === "new"
        ? await supabase.from("publications").insert(payload)
        : await supabase.from("publications").update(payload).eq("id", editing as string);
    setSaving(false);
    if (res.error) {
      setError(res.error.message);
      return;
    }
    setEditing(null);
    void load();
  };

  const togglePublish = async (r: Row) => {
    await supabase.from("publications").update({ is_published: !r.is_published }).eq("id", r.id);
    void load();
  };

  const remove = async (r: Row) => {
    if (!confirm(`Delete “${r.title}”?`)) return;
    await supabase.from("publications").delete().eq("id", r.id);
    void load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Publications</h1>
          <p className="mt-2 text-muted-foreground">
            Manage “The Future of African Education” library — add, tag, edit and publish entries.
          </p>
        </div>
        <button className="btn-primary" onClick={startNew}>
          <Plus className="h-4 w-4" /> New publication
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card grid sm:grid-cols-2 gap-5">
          <h2 className="sm:col-span-2 font-display text-xl font-semibold">
            {editing === "new" ? "New publication" : "Edit publication"}
          </h2>

          <label className="text-sm font-medium sm:col-span-2">
            Title*
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={field} />
          </label>
          <label className="text-sm font-medium">
            Slug
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder={slugify(form.title) || "auto-generated"}
              className={field}
            />
          </label>
          <label className="text-sm font-medium">
            Type
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })} className={field}>
              {PUBLICATION_KINDS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Year
            <input
              type="number"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              className={field}
            />
          </label>
          <label className="text-sm font-medium">
            Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={field}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Abstract
            <textarea rows={4} value={form.abstract} onChange={(e) => setForm({ ...form, abstract: e.target.value })} className={field} />
          </label>
          <label className="text-sm font-medium">
            Tags / themes (comma separated)
            <input value={form.themes} onChange={(e) => setForm({ ...form, themes: e.target.value })} className={field} />
          </label>
          <label className="text-sm font-medium">
            Document link (optional)
            <input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://…" className={field} />
          </label>
          <label className="text-sm font-medium">
            Sort order
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
              className={field}
            />
          </label>
          <label className="text-sm font-medium flex items-center gap-2 mt-7">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
            />
            Visible on the public library
          </label>

          {error && (
            <p className="sm:col-span-2 text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          <div className="sm:col-span-2 flex gap-3">
            <button className="btn-primary" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
            </button>
            <button type="button" className="btn-ghost-light !text-foreground border border-border" onClick={() => setEditing(null)}>
              <X className="h-4 w-4" /> Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-8 space-y-3">
        {loading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
        {!loading && rows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
            No publications yet.
          </div>
        )}
        {rows.map((r) => (
          <article key={r.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[color:var(--deep)]/10 text-[color:var(--deep)] px-2.5 py-1 font-semibold">{r.kind}</span>
              <span className="text-muted-foreground">{r.year}</span>
              <span className="rounded-full border border-border px-2.5 py-1 text-muted-foreground">
                {STATUS_LABEL[r.status as PublicationStatus] ?? r.status}
              </span>
              <span className={`rounded-full px-2.5 py-1 ${r.is_published ? "bg-emerald-500/10 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                {r.is_published ? "Live" : "Hidden"}
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">{r.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">{r.abstract}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {r.themes.map((t) => (
                <span key={t} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <button className="rounded-lg border border-border px-3 py-1.5 hover:bg-muted" onClick={() => startEdit(r)}>
                Edit
              </button>
              <button className="rounded-lg border border-border px-3 py-1.5 hover:bg-muted inline-flex items-center gap-1.5" onClick={() => togglePublish(r)}>
                {r.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {r.is_published ? "Unpublish" : "Publish"}
              </button>
              <button className="rounded-lg border border-border px-3 py-1.5 text-destructive hover:bg-destructive/10 inline-flex items-center gap-1.5" onClick={() => remove(r)}>
                <Trash2 className="h-4 w-4" /> Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
