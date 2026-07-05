import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, Trash2, Save, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/jobs")({
  component: AdminJobsPage,
});

type Job = {
  id: string;
  slug: string;
  title: string;
  location: string | null;
  employment_type: string | null;
  summary: string | null;
  description: string | null;
  requirements: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

const empty: Omit<Job, "id" | "created_at" | "updated_at"> = {
  slug: "",
  title: "",
  location: "",
  employment_type: "Full-time",
  summary: "",
  description: "",
  requirements: "",
  is_published: false,
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [editing, setEditing] = useState<Partial<Job> | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data, error } = await supabase
      .from("job_postings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setJobs((data as Job[]) ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!editing) return;
    if (!editing.title?.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);
    const payload = {
      slug: editing.slug?.trim() || slugify(editing.title),
      title: editing.title.trim(),
      location: editing.location ?? null,
      employment_type: editing.employment_type ?? null,
      summary: editing.summary ?? null,
      description: editing.description ?? null,
      requirements: editing.requirements ?? null,
      is_published: !!editing.is_published,
    };
    const { error } = editing.id
      ? await supabase.from("job_postings").update(payload).eq("id", editing.id)
      : await supabase.from("job_postings").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success(editing.id ? "Job updated" : "Job posted");
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this job posting?")) return;
    const { error } = await supabase.from("job_postings").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  const togglePublish = async (j: Job) => {
    const { error } = await supabase
      .from("job_postings")
      .update({ is_published: !j.is_published })
      .eq("id", j.id);
    if (error) return toast.error(error.message);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl font-bold">Job postings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create and manage open roles. Published jobs appear on <code>/careers</code>.</p>
        </div>
        <button className="btn-primary" onClick={() => setEditing({ ...empty })}>
          <Plus className="h-4 w-4" /> New job
        </button>
      </div>

      {editing && (
        <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-card space-y-4">
          <h2 className="font-display text-xl font-bold">{editing.id ? "Edit job" : "New job"}</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Title *">
              <input className="input" value={editing.title ?? ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Field>
            <Field label="Slug (URL)">
              <input className="input" value={editing.slug ?? ""} placeholder="auto-generated" onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
            </Field>
            <Field label="Location">
              <input className="input" value={editing.location ?? ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
            </Field>
            <Field label="Employment type">
              <select className="input" value={editing.employment_type ?? ""} onChange={(e) => setEditing({ ...editing, employment_type: e.target.value })}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
                <option>Remote</option>
              </select>
            </Field>
          </div>
          <Field label="Short summary">
            <textarea className="input min-h-[80px]" value={editing.summary ?? ""} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} />
          </Field>
          <Field label="Description (Markdown)">
            <textarea className="input min-h-[160px] font-mono text-xs" value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </Field>
          <Field label="Requirements (Markdown)">
            <textarea className="input min-h-[120px] font-mono text-xs" value={editing.requirements ?? ""} onChange={(e) => setEditing({ ...editing, requirements: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!editing.is_published} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} />
            Publish immediately
          </label>
          <div className="flex gap-2 justify-end">
            <button className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn-primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-border bg-card overflow-hidden">
        {jobs === null ? (
          <div className="p-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : jobs.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">No job postings yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">Location</th>
                <th className="text-left px-4 py-3">Type</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j.id} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{j.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">{j.location ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{j.employment_type ?? "—"}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => togglePublish(j)} className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${j.is_published ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                      {j.is_published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {j.is_published ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button className="text-xs text-[color:var(--deep)] font-medium hover:underline" onClick={() => setEditing(j)}>Edit</button>
                    <button className="ml-3 text-xs text-destructive hover:underline inline-flex items-center gap-1" onClick={() => remove(j.id)}>
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
