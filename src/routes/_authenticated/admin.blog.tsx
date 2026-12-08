import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { generateBlogDraft } from "@/lib/blog.functions";
import { Loader2, Plus, Sparkles, Trash2, Edit3, Eye, EyeOff, X, Upload, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { privateContentImageUrl } from "@/lib/content-images";



type Post = {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  excerpt: string | null;
  content: string;
  hero_image_url: string | null;
  tags: string[] | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
};

const EMPTY: Partial<Post> = {
  title: "",
  slug: "",
  category: "AI & Innovation",
  excerpt: "",
  content: "",
  hero_image_url: "",
  tags: [],
  is_published: false,
};

export const Route = createFileRoute("/_authenticated/admin/blog")({
  component: AdminBlogPage,
});

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function AdminBlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Post> | null>(null);
  const [saving, setSaving] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiCategory, setAiCategory] = useState("AI & Innovation");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => { void privateContentImageUrl("blog-images", editing?.hero_image_url).then(setPreview).catch(() => setPreview(null)); }, [editing?.hero_image_url]);
  const fileRef = useRef<HTMLInputElement>(null);
  const runDraft = useServerFn(generateBlogDraft);

  const uploadHero = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("blog-images").upload(path, file, { cacheControl: "3600", upsert: false });
      if (upErr) throw upErr;
      setEditing((e) => ({ ...(e ?? EMPTY), hero_image_url: path }));
      setPreview(await privateContentImageUrl("blog-images", path));
      toast.success("Hero image uploaded");
    } catch (e: any) {
      toast.error(e.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };


  const load = () => {
    setLoading(true);
    supabase
      .from("blog_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setPosts((data as Post[]) ?? []);
        setLoading(false);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    const payload = {
      title: (editing.title ?? "").trim(),
      slug: (editing.slug ?? slugify(editing.title ?? "")).trim(),
      category: (editing.category ?? "").trim() || "General",
      excerpt: (editing.excerpt ?? "").trim() || null,
      content: editing.content ?? "",
      hero_image_url: (editing.hero_image_url ?? "").trim() || null,
      tags: editing.tags && editing.tags.length ? editing.tags : [],
      is_published: !!editing.is_published,
      published_at: editing.is_published ? (editing.published_at ?? new Date().toISOString()) : null,
    };
    if (editing.id) {
      await supabase.from("blog_posts").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("blog_posts").insert(payload);
    }
    setSaving(false);
    setEditing(null);
    load();
  };

  const togglePublish = async (p: Post) => {
    await supabase
      .from("blog_posts")
      .update({
        is_published: !p.is_published,
        published_at: !p.is_published ? new Date().toISOString() : null,
      })
      .eq("id", p.id);
    load();
  };

  const remove = async (p: Post) => {
    if (!confirm(`Delete "${p.title}"?`)) return;
    await supabase.from("blog_posts").delete().eq("id", p.id);
    load();
  };

  const runAi = async () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const draft = await runDraft({ data: { topic: aiTopic.trim(), category: aiCategory } });
      setEditing({
        title: draft.title,
        slug: draft.slug,
        excerpt: draft.excerpt,
        content: draft.content,
        tags: draft.tags,
        category: aiCategory,
        hero_image_url: "",
        is_published: false,
      });
      setAiTopic("");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "AI draft failed");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Blog Posts</h1>
          <p className="mt-2 text-muted-foreground text-sm">
            {posts.length} article{posts.length === 1 ? "" : "s"} · Manage publications and AI-generated drafts.
          </p>
        </div>
        <button onClick={() => setEditing(EMPTY)} className="btn-primary text-xs">
          <Plus className="h-3.5 w-3.5" /> New post
        </button>
      </div>

      {/* AI Draft Composer */}
      <div className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-[color:var(--ember)]" />
          <h2 className="font-display font-semibold">AI-assisted draft</h2>
        </div>
        <p className="text-xs text-muted-foreground mb-3">
          Enter a topic; Geekie AI generates a full markdown article you can edit before publishing.
        </p>
        <div className="grid sm:grid-cols-[1fr_200px_auto] gap-3">
          <input
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder="e.g. How generative AI is reshaping African higher education"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
          <input
            value={aiCategory}
            onChange={(e) => setAiCategory(e.target.value)}
            placeholder="Category"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={runAi}
            disabled={aiLoading || !aiTopic.trim()}
            className="btn-accent text-xs disabled:opacity-60"
          >
            {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {aiLoading ? "Generating…" : "Generate draft"}
          </button>
        </div>
        {aiError && <div className="mt-2 text-xs text-destructive">{aiError}</div>}
      </div>

      {/* Post list */}
      {loading ? (
        <div className="mt-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : (
        <div className="mt-6 space-y-3">
          {posts.map((p) => (
            <article key={p.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-semibold truncate">{p.title}</h3>
                    <span
                      className={`text-[10px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded-full ${
                        p.is_published
                          ? "bg-[color:var(--sky)]/15 text-[color:var(--deep)]"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {p.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    /blog/{p.slug} · {new Date(p.created_at).toLocaleDateString()}
                    {p.category && ` · ${p.category}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePublish(p)}
                    className="btn-ghost-light text-xs"
                    style={{ color: "var(--foreground)", borderColor: "var(--border)" }}
                    title={p.is_published ? "Unpublish" : "Publish"}
                  >
                    {p.is_published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => setEditing(p)}
                    className="btn-ghost-light text-xs"
                    style={{ color: "var(--foreground)", borderColor: "var(--border)" }}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => remove(p)}
                    className="btn-ghost-light text-xs text-destructive"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {p.excerpt && <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{p.excerpt}</p>}
            </article>
          ))}
          {posts.length === 0 && (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No posts yet. Generate one with AI above or create manually.
            </p>
          )}
        </div>
      )}

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-4">
          <div className="bg-background rounded-2xl border border-border shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="font-display text-xl font-bold">
                {editing.id ? "Edit post" : "New post"}
              </h2>
              <button onClick={() => setEditing(null)} className="p-2 rounded-lg hover:bg-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="grid sm:grid-cols-[2fr_1fr] gap-3">
                <Field
                  label="Title"
                  value={editing.title ?? ""}
                  onChange={(v) =>
                    setEditing({ ...editing, title: v, slug: editing.slug || slugify(v) })
                  }
                />
                <Field
                  label="Slug"
                  value={editing.slug ?? ""}
                  onChange={(v) => setEditing({ ...editing, slug: slugify(v) })}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field
                  label="Category"
                  value={editing.category ?? ""}
                  onChange={(v) => setEditing({ ...editing, category: v })}
                />
                <Field
                  label="Tags (comma-separated)"
                  value={(editing.tags ?? []).join(", ")}
                  onChange={(v) =>
                    setEditing({
                      ...editing,
                      tags: v.split(",").map((t) => t.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
              <div>
                <label className="text-sm font-medium">Hero image</label>
                <div className="mt-1 grid sm:grid-cols-[160px_1fr] gap-3 items-start">
                  <div className="aspect-[16/10] rounded-lg border border-dashed border-border bg-muted/40 grid place-items-center overflow-hidden">
                    {editing.hero_image_url ? (
                      <img src={preview ?? undefined} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <ImagePlus className="h-6 w-6 text-muted-foreground" />
                    )}
                  </div>
                  <div className="space-y-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && uploadHero(e.target.files[0])}
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                      className="btn-ghost text-xs w-full justify-center"
                    >
                      {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      {uploading ? "Uploading…" : "Upload hero image"}
                    </button>
                    <input
                      value={editing.hero_image_url ?? ""}
                      onChange={(e) => setEditing({ ...editing, hero_image_url: e.target.value })}
                      placeholder="Or paste image URL"
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Excerpt</label>
                <textarea
                  rows={2}
                  value={editing.excerpt ?? ""}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Content (Markdown)</label>
                <textarea
                  rows={16}
                  value={editing.content ?? ""}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!editing.is_published}
                  onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })}
                />
                Publish immediately
              </label>
            </div>
            <div className="p-5 border-t border-border flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="btn-ghost-light text-xs" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
                Cancel
              </button>
              <button
                onClick={save}
                disabled={saving || !editing.title || !editing.content}
                className="btn-primary text-xs disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Save post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
      />
    </div>
  );
}
