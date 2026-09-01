import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { GPORTAL_MODULES } from "@/lib/gportal-modules";
import { InnovationSectionView } from "@/components/site/GlobalInnovation";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, Save, BarChart3, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/innovation")({
  component: AdminInnovation,
});


type SectionRow = {
  id: string;
  eyebrow: string;
  heading: string;
  heading_highlight: string;
  body: string;
  background_image_url: string | null;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
  placement: string;
  is_active: boolean;
};

type Milestone = {
  id: string;
  year: string;
  title: string;
  detail: string;
  module_slug: string | null;
  sort_order: number;
  is_published: boolean;
};

type EventRow = { event_type: string; label: string | null; module_slug: string | null };

const PLACEMENTS = [
  { value: "after-gportal", label: "Right after The EdTech Platform" },
  { value: "before-ecosystem", label: "Immediately before Technology Ecosystem" },
  { value: "after-ecosystem", label: "After Technology Ecosystem" },
];

const input =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[color:var(--sky-bright)]";
const label = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";

function AdminInnovation() {
  const [section, setSection] = useState<SectionRow | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(true);


  const load = async () => {
    const [{ data: s }, { data: m }, { data: e }] = await Promise.all([
      supabase.from("innovation_section").select("*").order("created_at").limit(1).maybeSingle(),
      supabase.from("innovation_milestones").select("*").order("sort_order"),
      supabase
        .from("section_events")
        .select("event_type,label,module_slug")
        .eq("section", "global-innovation")
        .order("created_at", { ascending: false })
        .limit(1000),
    ]);
    setSection((s as SectionRow) ?? null);
    setMilestones((m as Milestone[]) ?? []);
    setEvents((e as EventRow[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const saveSection = async () => {
    if (!section) return;
    setSaving(true);
    // Only send editable columns — never created_at/updated_at that came back from select("*").
    const payload = {
      eyebrow: section.eyebrow,
      heading: section.heading,
      heading_highlight: section.heading_highlight,
      body: section.body,
      background_image_url: section.background_image_url,
      cta_primary_label: section.cta_primary_label,
      cta_primary_href: section.cta_primary_href,
      cta_secondary_label: section.cta_secondary_label,
      cta_secondary_href: section.cta_secondary_href,
      placement: section.placement,
      is_active: section.is_active,
    };
    const { data, error } = await supabase
      .from("innovation_section")
      .update(payload)
      .eq("id", section.id)
      .select("*");
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (!data || data.length === 0) {
      toast.error("Nothing was saved — your account no longer has permission to edit this section. Sign out and back in, then try again.");
      return;
    }
    setSection(data[0] as SectionRow);
    toast.success("Section updated — the home page now shows these changes");
  };

  const saveMilestone = async (ms: Milestone) => {
    const payload = {
      year: ms.year,
      title: ms.title,
      detail: ms.detail,
      module_slug: ms.module_slug,
      sort_order: ms.sort_order,
      is_published: ms.is_published,
    };
    const { data, error } = await supabase
      .from("innovation_milestones")
      .update(payload)
      .eq("id", ms.id)
      .select("*");
    if (error) return toast.error(error.message);
    if (!data || data.length === 0) return toast.error("Nothing was saved — permission denied for this milestone.");
    setMilestones((prev) => prev.map((m) => (m.id === ms.id ? (data[0] as Milestone) : m)));
    toast.success("Milestone saved");
  };

  const addMilestone = async () => {
    const { error } = await supabase.from("innovation_milestones").insert({
      year: String(new Date().getFullYear()),
      title: "New milestone",
      detail: "",
      sort_order: (milestones.at(-1)?.sort_order ?? 0) + 10,
    });
    if (error) toast.error(error.message);
    else void load();
  };

  const removeMilestone = async (id: string) => {
    const { error } = await supabase.from("innovation_milestones").delete().eq("id", id);
    if (error) toast.error(error.message);
    else setMilestones((prev) => prev.filter((p) => p.id !== id));
  };

  const set = <K extends keyof SectionRow>(key: K, value: SectionRow[K]) =>
    setSection((prev) => (prev ? { ...prev, [key]: value } : prev));

  const patch = (id: string, part: Partial<Milestone>) =>
    setMilestones((prev) => prev.map((m) => (m.id === id ? { ...m, ...part } : m)));

  const byType = events.reduce<Record<string, number>>((acc, e) => {
    acc[e.event_type] = (acc[e.event_type] ?? 0) + 1;
    return acc;
  }, {});
  const byModule = events
    .filter((e) => e.module_slug)
    .reduce<Record<string, number>>((acc, e) => {
      acc[e.module_slug!] = (acc[e.module_slug!] ?? 0) + 1;
      return acc;
    }, {});

  if (loading) {
    return (
      <div className="p-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Global Technology Innovation</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage the home page section content, its placement, call-to-action buttons and timeline milestones.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          aria-pressed={preview}
          className="btn-accent min-h-11"
        >
          {preview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {preview ? "Hide live preview" : "Show live preview"}
        </button>
      </div>

      {preview && section && (
        <section aria-label="Live preview" className="rounded-2xl border border-border overflow-hidden shadow-card">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Live preview — unsaved edits included
            </span>
            <span className="text-xs text-muted-foreground">
              {section.is_active ? "Visible on home page" : "Hidden from home page"} ·{" "}
              {PLACEMENTS.find((p) => p.value === section.placement)?.label}
            </span>
          </div>
          <InnovationSectionView
            section={section}
            milestones={milestones.filter((m) => m.is_published)}
            interactive={false}
          />
        </section>
      )}



      {section && (
        <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold">Section content</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <div className={label}>Eyebrow</div>
              <input className={input} value={section.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} />
            </div>
            <div>
              <div className={label}>Background image URL (optional)</div>
              <input
                className={input}
                placeholder="Leave blank to use the default artwork"
                value={section.background_image_url ?? ""}
                onChange={(e) => set("background_image_url", e.target.value || null)}
              />
            </div>
            <div>
              <div className={label}>Heading</div>
              <input className={input} value={section.heading} onChange={(e) => set("heading", e.target.value)} />
            </div>
            <div>
              <div className={label}>Highlighted heading words</div>
              <input
                className={input}
                value={section.heading_highlight}
                onChange={(e) => set("heading_highlight", e.target.value)}
              />
            </div>
          </div>
          <div>
            <div className={label}>Body</div>
            <textarea className={`${input} min-h-28`} value={section.body} onChange={(e) => set("body", e.target.value)} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <div className={label}>Primary CTA label</div>
              <input className={input} value={section.cta_primary_label} onChange={(e) => set("cta_primary_label", e.target.value)} />
            </div>
            <div>
              <div className={label}>Primary CTA link</div>
              <input className={input} value={section.cta_primary_href} onChange={(e) => set("cta_primary_href", e.target.value)} />
            </div>
            <div>
              <div className={label}>Secondary CTA label</div>
              <input className={input} value={section.cta_secondary_label} onChange={(e) => set("cta_secondary_label", e.target.value)} />
            </div>
            <div>
              <div className={label}>Secondary CTA link</div>
              <input className={input} value={section.cta_secondary_href} onChange={(e) => set("cta_secondary_href", e.target.value)} />
            </div>
            <div>
              <div className={label}>Placement on home page</div>
              <select className={input} value={section.placement} onChange={(e) => set("placement", e.target.value)}>
                {PLACEMENTS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-end gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={section.is_active}
                onChange={(e) => set("is_active", e.target.checked)}
                className="h-4 w-4"
              />
              Show this section on the home page
            </label>
          </div>
          <button onClick={saveSection} disabled={saving} className="btn-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save section
          </button>
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Innovation timeline milestones</h2>
          <button onClick={addMilestone} className="btn-accent">
            <Plus className="h-4 w-4" /> Add milestone
          </button>
        </div>
        <div className="space-y-4">
          {milestones.map((ms) => (
            <div key={ms.id} className="rounded-xl border border-border p-4 space-y-3">
              <div className="grid md:grid-cols-4 gap-3">
                <div>
                  <div className={label}>Year</div>
                  <input className={input} value={ms.year} onChange={(e) => patch(ms.id, { year: e.target.value })} />
                </div>
                <div className="md:col-span-2">
                  <div className={label}>Title</div>
                  <input className={input} value={ms.title} onChange={(e) => patch(ms.id, { title: e.target.value })} />
                </div>
                <div>
                  <div className={label}>Sort order</div>
                  <input
                    type="number"
                    className={input}
                    value={ms.sort_order}
                    onChange={(e) => patch(ms.id, { sort_order: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <div className={label}>Hover detail</div>
                <textarea
                  className={`${input} min-h-20`}
                  value={ms.detail}
                  onChange={(e) => patch(ms.id, { detail: e.target.value })}
                />
              </div>
              <div className="grid md:grid-cols-3 gap-3 items-end">
                <div>
                  <div className={label}>Attributed GPortal module</div>
                  <select
                    className={input}
                    value={ms.module_slug ?? ""}
                    onChange={(e) => patch(ms.id, { module_slug: e.target.value || null })}
                  >
                    <option value="">None</option>
                    {GPORTAL_MODULES.map((m) => (
                      <option key={m.slug} value={m.slug}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={ms.is_published}
                    onChange={(e) => patch(ms.id, { is_published: e.target.checked })}
                    className="h-4 w-4"
                  />
                  Published
                </label>
                <div className="flex gap-2 justify-end">
                  <button onClick={() => saveMilestone(ms)} className="btn-primary">
                    <Save className="h-4 w-4" /> Save
                  </button>
                  <button
                    onClick={() => removeMilestone(ms.id)}
                    className="rounded-lg border border-destructive/40 px-3 py-2 text-destructive"
                    aria-label="Delete milestone"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {milestones.length === 0 && <p className="text-sm text-muted-foreground">No milestones yet.</p>}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-lg font-semibold flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-[color:var(--ember)]" /> Section engagement
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Clicks and demo bookings triggered from the Global Technology Innovation section (last 1,000 events).
        </p>
        <div className="mt-5 grid md:grid-cols-2 gap-6">
          <div>
            <div className={label}>By event type</div>
            <ul className="mt-2 space-y-1 text-sm">
              {Object.entries(byType).map(([k, v]) => (
                <li key={k} className="flex justify-between border-b border-border/60 py-1.5">
                  <span>{k.replace(/_/g, " ")}</span>
                  <span className="font-semibold">{v}</span>
                </li>
              ))}
              {events.length === 0 && <li className="text-muted-foreground">No events recorded yet.</li>}
            </ul>
          </div>
          <div>
            <div className={label}>By attributed module</div>
            <ul className="mt-2 space-y-1 text-sm">
              {Object.entries(byModule)
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => (
                  <li key={k} className="flex justify-between border-b border-border/60 py-1.5">
                    <span>{GPORTAL_MODULES.find((m) => m.slug === k)?.title ?? k}</span>
                    <span className="font-semibold">{v}</span>
                  </li>
                ))}
              {Object.keys(byModule).length === 0 && (
                <li className="text-muted-foreground">No module-attributed events yet.</li>
              )}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
