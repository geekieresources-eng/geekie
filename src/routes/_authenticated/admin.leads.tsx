import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Download } from "lucide-react";
import { csvDownload } from "@/lib/finance/engine";

export const Route = createFileRoute("/_authenticated/admin/leads")({
  component: AdminLeads,
});

type Lead = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  organisation: string;
  role: string | null;
  institution_size: string | null;
  module_slug: string;
  module_title: string;
  preferred_slot: string | null;
  message: string | null;
  status: string;
  last_contacted_at: string | null;
  created_at: string;
};

const STATUSES = ["new", "contacted", "demo-scheduled", "demo-delivered", "won", "lost"] as const;

const STATUS_STYLE: Record<string, string> = {
  new: "bg-[color:var(--sky)]/15 text-[color:var(--deep)]",
  contacted: "bg-amber-500/15 text-amber-700",
  "demo-scheduled": "bg-indigo-500/15 text-indigo-700",
  "demo-delivered": "bg-purple-500/15 text-purple-700",
  won: "bg-emerald-500/15 text-emerald-700",
  lost: "bg-muted text-muted-foreground",
};

const fmt = (v: string | null) =>
  v ? new Date(v).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—";

function AdminLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [moduleFilter, setModuleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from("demo_leads").select("*").order("created_at", { ascending: false });
    setLeads((data ?? []) as Lead[]);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const byModule = useMemo(() => {
    const map = new Map<string, { title: string; total: number; won: number }>();
    for (const l of leads) {
      const cur = map.get(l.module_slug) ?? { title: l.module_title, total: 0, won: 0 };
      cur.total += 1;
      if (l.status === "won") cur.won += 1;
      map.set(l.module_slug, cur);
    }
    return [...map.entries()].map(([slug, v]) => ({ slug, ...v })).sort((a, b) => b.total - a.total);
  }, [leads]);

  const summary = useMemo(() => {
    const won = leads.filter((l) => l.status === "won").length;
    const open = leads.filter((l) => l.status === "new" || l.status === "contacted").length;
    const last = leads.map((l) => l.last_contacted_at).filter(Boolean).sort().slice(-1)[0] ?? null;
    return {
      total: leads.length,
      open,
      conversion: leads.length ? Math.round((won / leads.length) * 100) : 0,
      last,
    };
  }, [leads]);

  const filtered = useMemo(
    () =>
      leads.filter(
        (l) =>
          (moduleFilter === "All" || l.module_slug === moduleFilter) &&
          (statusFilter === "All" || l.status === statusFilter),
      ),
    [leads, moduleFilter, statusFilter],
  );

  const maxTotal = byModule[0]?.total ?? 1;

  const setStatus = async (lead: Lead, status: string) => {
    const contactedAt = status === "new" ? null : new Date().toISOString();
    setLeads((prev) =>
      prev.map((l) => (l.id === lead.id ? { ...l, status, last_contacted_at: contactedAt ?? l.last_contacted_at } : l)),
    );
    await supabase
      .from("demo_leads")
      .update(contactedAt ? { status, last_contacted_at: contactedAt } : { status })
      .eq("id", lead.id);
  };

  const markContacted = async (lead: Lead) => {
    const now = new Date().toISOString();
    setLeads((prev) => prev.map((l) => (l.id === lead.id ? { ...l, last_contacted_at: now } : l)));
    await supabase.from("demo_leads").update({ last_contacted_at: now }).eq("id", lead.id);
  };

  const exportCsv = () => {
    const head = ["Name", "Email", "Phone", "Institution", "Role", "Size", "Module", "Status", "Last contacted", "Created"];
    const body = filtered.map((l) =>
      [l.full_name, l.email, l.phone ?? "", l.organisation, l.role ?? "", l.institution_size ?? "", l.module_title, l.status, l.last_contacted_at ?? "", l.created_at]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[head.join(","), ...body].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "demo-leads.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const select =
    "rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--sky-bright)]";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Demo lead analytics</h1>
          <p className="mt-2 text-muted-foreground">Booking volume by GPortal module, conversion status and last contact.</p>
        </div>
        <button className="btn-primary" onClick={exportCsv}>
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total demo requests", value: String(summary.total), icon: Users },
          { label: "Open (new / contacted)", value: String(summary.open), icon: Clock },
          { label: "Conversion to won", value: `${summary.conversion}%`, icon: TrendingUp },
          { label: "Most recent contact", value: summary.last ? fmt(summary.last) : "—", icon: Clock },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <Icon className="h-5 w-5 text-[color:var(--ember)]" />
            <div className="mt-3 font-display text-2xl font-bold">{value}</div>
            <div className="text-sm text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-card">
        <h2 className="font-display text-xl font-semibold">Lead volume by module</h2>
        {byModule.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No demo requests recorded yet.</p>
        ) : (
          <div className="mt-5 space-y-3">
            {byModule.map((m) => (
              <div key={m.slug}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium">{m.title}</span>
                  <span className="text-muted-foreground">
                    {m.total} lead{m.total === 1 ? "" : "s"} · {m.won} won
                  </span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[color:var(--sky-bright)] to-[color:var(--deep)]"
                    style={{ width: `${Math.round((m.total / maxTotal) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)} aria-label="Filter by module" className={select}>
          <option value="All">All modules</option>
          {byModule.map((m) => (
            <option key={m.slug} value={m.slug}>
              {m.title}
            </option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status" className={select}>
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 space-y-3">
        {loading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
        {!loading && filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
            No leads match these filters.
          </div>
        )}
        {filtered.map((l) => (
          <article key={l.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-1 font-semibold ${STATUS_STYLE[l.status] ?? "bg-muted"}`}>{l.status}</span>
              <span className="rounded-full bg-[color:var(--deep)]/10 text-[color:var(--deep)] px-2.5 py-1">{l.module_title}</span>
              <span className="text-muted-foreground">Requested {fmt(l.created_at)}</span>
              <span className="text-muted-foreground">· Last contact {fmt(l.last_contacted_at)}</span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">
              {l.full_name} — {l.organisation}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              <a href={`mailto:${l.email}`} className="hover:underline">
                {l.email}
              </a>
              {l.phone ? ` · ${l.phone}` : ""} {l.role ? `· ${l.role}` : ""} {l.institution_size ? `· ${l.institution_size}` : ""}
            </p>
            {l.preferred_slot && <p className="mt-1 text-sm text-muted-foreground">Preferred: {l.preferred_slot}</p>}
            {l.message && <p className="mt-2 text-sm whitespace-pre-wrap">{l.message}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <select value={l.status} onChange={(e) => setStatus(l, e.target.value)} aria-label="Conversion status" className={select}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted" onClick={() => markContacted(l)}>
                Mark contacted now
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
