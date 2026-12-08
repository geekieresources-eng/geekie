import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Bell, BellRing, BarChart3, MessageSquare, GraduationCap, Briefcase,
  Sparkles, Bot, Mail, Radio, Check, X, Search, ArrowRight, Download, CloudOff,
} from "lucide-react";

type TriageStatus = "new" | "in_progress" | "resolved";

const TRIAGE: Array<{ value: TriageStatus; label: string; className: string }> = [
  { value: "new", label: "New", className: "bg-[color:var(--ember)]/12 text-[color:var(--ember)]" },
  { value: "in_progress", label: "In Progress", className: "bg-amber-500/14 text-amber-700" },
  { value: "resolved", label: "Resolved", className: "bg-emerald-500/14 text-emerald-700" },
];

const triageMeta = (s: TriageStatus) => TRIAGE.find((t) => t.value === s) ?? TRIAGE[0]!;

const csvCell = (v: string) => { const safe = /^[=+\-@\t\r]/.test(v) ? "'" + v : v; return `"${safe.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`; };

type Kind =
  | "demo_lead"
  | "contact_message"
  | "course_registration"
  | "application"
  | "programme_registration"
  | "chat_message"
  | "newsletter";

type Notification = {
  id: string;
  kind: Kind;
  title: string;
  detail: string;
  source?: string | null;
  ctaType?: string | null;
  at: string;
  to: string;
  unread: boolean;
  fields: Array<[string, string]>;
  body?: string | null;
};

const META: Record<Kind, { label: string; icon: typeof Bell; to: string; accent: string }> = {
  demo_lead: { label: "Demo lead", icon: BarChart3, to: "/admin/leads", accent: "var(--ember)" },
  contact_message: { label: "Contact message", icon: MessageSquare, to: "/admin/messages", accent: "var(--sky-bright)" },
  course_registration: { label: "Course registration", icon: GraduationCap, to: "/admin/registrations", accent: "var(--sky-bright)" },
  application: { label: "Job application", icon: Briefcase, to: "/admin/applications", accent: "var(--deep)" },
  programme_registration: { label: "Programme registration", icon: Sparkles, to: "/admin/programmes", accent: "var(--ember)" },
  chat_message: { label: "Geekie AI chat", icon: Bot, to: "/admin/feedback", accent: "var(--deep)" },
  newsletter: { label: "Newsletter signup", icon: Mail, to: "/admin/messages", accent: "var(--sky-bright)" },
};

const KINDS = Object.keys(META) as Kind[];
const MAX = 80;

const clean = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);

function rowToNotification(kind: Kind, row: Record<string, unknown>, unread: boolean): Notification | null {
  const str = (k: string) => (typeof row[k] === "string" ? (row[k] as string) : null);
  const at = str("created_at") ?? new Date().toISOString();
  const id = `${kind}:${str("id") ?? at}`;
  const to = META[kind].to;
  const base = { id, kind, at, to, unread };
  const pairs = (...entries: Array<[string, string | null]>): Array<[string, string]> =>
    entries.filter((e): e is [string, string] => Boolean(clean(e[1])));

  switch (kind) {
    case "demo_lead":
      return {
        ...base,
        title: `${str("full_name") ?? "Someone"} · ${str("organisation") ?? "Unknown organisation"}`,
        detail: `Interested in ${str("module_title") ?? "the GPortal Suite"}`,
        source: str("source"),
        ctaType: str("cta_type"),
        body: str("message"),
        fields: pairs(
          ["Name", str("full_name")],
          ["Organisation", str("organisation")],
          ["Email", str("email")],
          ["Phone", str("phone")],
          ["Role", str("role")],
          ["Institution size", str("institution_size")],
          ["Module of interest", str("module_title")],
          ["Preferred slot", str("preferred_slot")],
          ["Status", str("status")],
        ),
      };
    case "contact_message":
      return {
        ...base,
        title: `${str("name") ?? "Someone"}${str("organisation") ? ` · ${str("organisation")}` : ""}`,
        detail: str("subject") || (str("message") ?? "").slice(0, 90) || "New enquiry",
        body: str("message"),
        fields: pairs(
          ["Name", str("name")],
          ["Organisation", str("organisation")],
          ["Email", str("email")],
          ["Subject", str("subject")],
          ["Status", str("status")],
        ),
      };
    case "course_registration":
      return {
        ...base,
        title: str("full_name") ?? "New registration",
        detail: `Registered for ${str("course_title") ?? "a course"}`,
        body: str("motivation"),
        fields: pairs(
          ["Name", str("full_name")],
          ["Course", str("course_title")],
          ["Email", str("email")],
          ["Phone", str("phone")],
          ["City", str("city")],
          ["Status", str("status")],
        ),
      };
    case "application":
      return {
        ...base,
        title: str("full_name") ?? "New applicant",
        detail: `Applied for ${str("job_title") ?? "an open role"}`,
        body: str("cover_letter"),
        fields: pairs(
          ["Name", str("full_name")],
          ["Role applied for", str("job_title")],
          ["Email", str("email")],
          ["Phone", str("phone")],
          ["Status", str("status")],
        ),
      };
    case "programme_registration":
      return {
        ...base,
        title: str("full_name") ?? "New registration",
        detail: `Joined ${str("programme_title") ?? "a featured programme"}`,
        body: str("notes"),
        fields: pairs(
          ["Name", str("full_name")],
          ["Programme", str("programme_title")],
          ["Email", str("email")],
          ["Phone", str("phone")],
        ),
      };
    case "chat_message":
      return {
        ...base,
        title: str("role") === "assistant" ? "Geekie AI replied" : "Visitor asked Geekie AI",
        detail: (str("content") ?? "").slice(0, 110),
        body: str("content"),
        fields: pairs(["Sent by", str("role") === "assistant" ? "Geekie AI" : "Visitor"]),
      };
    case "newsletter":
      return {
        ...base,
        title: str("email") ?? "New subscriber",
        detail: "Joined the mailing list",
        fields: pairs(["Email", str("email")]),
      };
    default:
      return null;
  }
}

const relative = (iso: string) => {
  const secs = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (secs < 60) return "just now";
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  return `${Math.floor(secs / 86400)}d ago`;
};

const fullDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { dateStyle: "full", timeStyle: "short" });

export function RealtimeNotifications() {
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(true);
  const [live, setLive] = useState(false);
  const [kindFilter, setKindFilter] = useState<Kind | "all">("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Notification | null>(null);
  const [triage, setTriage] = useState<Record<string, TriageStatus>>({});
  const [triageFilter, setTriageFilter] = useState<TriageStatus | "all">("all");
  const seeded = useRef(false);

  const push = useCallback((n: Notification | null) => {
    if (!n) return;
    setItems((prev) => (prev.some((p) => p.id === n.id) ? prev : [n, ...prev].slice(0, MAX)));
    const offline = (n.source ?? "").startsWith("offline");
    toast(
      offline ? `Offline submission delivered: ${n.title}` : `${META[n.kind].label}: ${n.title}`,
      { description: offline ? `${META[n.kind].label} · ${n.detail}` : n.detail },
    );
  }, []);

  // Load saved triage states for the activity feed.
  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from("notification_triage").select("item_key,status");
      if (!data) return;
      const map: Record<string, TriageStatus> = {};
      for (const row of data) map[row.item_key] = row.status as TriageStatus;
      setTriage(map);
    })();
  }, []);

  const setTriageStatus = useCallback(async (n: Notification, status: TriageStatus) => {
    setTriage((prev) => ({ ...prev, [n.id]: status }));
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("notification_triage")
      .upsert(
        { item_key: n.id, kind: n.kind, status, updated_by: auth.user?.id ?? null },
        { onConflict: "item_key" },
      );
    if (error) toast.error("Couldn't save the status", { description: error.message });
  }, []);

  // Seed with the most recent activity so the panel is useful on first paint.
  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;

    void (async () => {
      const [leads, messages, courses, apps, programmes, chats, subs] = await Promise.all([
        supabase.from("demo_leads").select("id,full_name,organisation,email,phone,role,institution_size,module_title,preferred_slot,message,status,source,cta_type,created_at").order("created_at", { ascending: false }).limit(10),
        supabase.from("contact_messages").select("id,name,organisation,email,subject,message,status,created_at").order("created_at", { ascending: false }).limit(10),
        supabase.from("course_registrations").select("id,full_name,course_title,email,phone,city,motivation,status,created_at").order("created_at", { ascending: false }).limit(8),
        supabase.from("applications").select("id,full_name,job_title,email,phone,cover_letter,status,created_at").order("created_at", { ascending: false }).limit(8),
        supabase.from("programme_registrations").select("id,full_name,programme_title,email,phone,notes,created_at").order("created_at", { ascending: false }).limit(8),
        supabase.from("chat_messages").select("id,role,content,created_at").order("created_at", { ascending: false }).limit(8),
        supabase.from("newsletter_subscribers").select("id,email,created_at").order("created_at", { ascending: false }).limit(6),
      ]);

      const seed: Notification[] = [];
      const add = (kind: Kind, rows: unknown) => {
        for (const r of (rows as Array<Record<string, unknown>>) ?? []) {
          const n = rowToNotification(kind, r, false);
          if (n) seed.push(n);
        }
      };
      add("demo_lead", leads.data);
      add("contact_message", messages.data);
      add("course_registration", courses.data);
      add("application", apps.data);
      add("programme_registration", programmes.data);
      add("chat_message", chats.data);
      add("newsletter", subs.data);

      seed.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
      setItems((prev) => [...prev, ...seed.filter((s) => !prev.some((p) => p.id === s.id))].slice(0, MAX));
    })();
  }, []);

  useEffect(() => {
    const tables: Array<[Kind, string]> = [
      ["demo_lead", "demo_leads"],
      ["contact_message", "contact_messages"],
      ["course_registration", "course_registrations"],
      ["application", "applications"],
      ["programme_registration", "programme_registrations"],
      ["chat_message", "chat_messages"],
      ["newsletter", "newsletter_subscribers"],
    ];

    const channel = supabase.channel("admin-live-activity");
    for (const [kind, table] of tables) {
      channel.on("postgres_changes", { event: "INSERT", schema: "public", table }, (payload) => {
        push(rowToNotification(kind, payload.new as Record<string, unknown>, true));
      });
    }
    channel.subscribe((status) => setLive(status === "SUBSCRIBED"));

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [push]);

  const unreadByKind = useMemo(() => {
    const counts: Partial<Record<Kind, number>> = {};
    for (const i of items) if (i.unread) counts[i.kind] = (counts[i.kind] ?? 0) + 1;
    return counts;
  }, [items]);

  const totalByKind = useMemo(() => {
    const counts: Partial<Record<Kind, number>> = {};
    for (const i of items) counts[i.kind] = (counts[i.kind] ?? 0) + 1;
    return counts;
  }, [items]);

  const unreadTotal = items.filter((i) => i.unread).length;

  const visible = useMemo(
    () =>
      items.filter((i) => {
        if (kindFilter !== "all" && i.kind !== kindFilter) return false;
        if (triageFilter !== "all" && (triage[i.id] ?? "new") !== triageFilter) return false;
        if (unreadOnly && !i.unread) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          const hay = `${i.title} ${i.detail} ${i.body ?? ""} ${i.source ?? ""} ${i.ctaType ?? ""} ${i.fields
            .map((f) => f[1])
            .join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }),
    [items, kindFilter, triageFilter, triage, unreadOnly, query],
  );

  const triageCounts = useMemo(() => {
    const counts: Record<TriageStatus, number> = { new: 0, in_progress: 0, resolved: 0 };
    for (const i of items) counts[triage[i.id] ?? "new"] += 1;
    return counts;
  }, [items, triage]);

  const exportCsv = useCallback(() => {
    const fieldKeys = Array.from(new Set(visible.flatMap((i) => i.fields.map(([k]) => k))));
    const header = [
      "Received at", "Type", "Triage status", "Read", "Title", "Summary",
      "Source", "CTA type", ...fieldKeys, "Message",
    ];
    const rows = visible.map((i) => {
      const byKey = Object.fromEntries(i.fields);
      return [
        i.at,
        META[i.kind].label,
        triageMeta(triage[i.id] ?? "new").label,
        i.unread ? "Unread" : "Read",
        i.title,
        i.detail,
        i.source ?? "",
        i.ctaType ?? "",
        ...fieldKeys.map((k) => byKey[k] ?? ""),
        i.body ?? "",
      ].map((v) => csvCell(String(v)));
    });
    const csv = [header.map(csvCell).join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `geekie-activity-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [visible, triage]);

  const markRead = (id: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, unread: false } : i)));
  const markAllRead = () => setItems((prev) => prev.map((i) => ({ ...i, unread: false })));

  const openDetail = (n: Notification) => {
    markRead(n.id);
    setSelected({ ...n, unread: false });
  };

  return (
    <section className="rounded-2xl border border-border bg-card shadow-card" aria-label="Live activity">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
        <span className="relative">
          {unreadTotal > 0 ? (
            <BellRing className="h-5 w-5 text-[color:var(--ember)]" />
          ) : (
            <Bell className="h-5 w-5 text-muted-foreground" />
          )}
          {unreadTotal > 0 && (
            <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[color:var(--ember)] px-1 text-[10px] font-bold text-white">
              {unreadTotal > 99 ? "99+" : unreadTotal}
            </span>
          )}
        </span>
        <div className="flex-1 min-w-[12rem]">
          <h2 className="font-display text-lg font-semibold">Live activity</h2>
          <p className="text-xs text-muted-foreground">
            New demo leads, form submissions and chat messages appear here the moment they happen — click any item to
            see the full details.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            live ? "bg-emerald-500/12 text-emerald-700" : "bg-muted text-muted-foreground"
          }`}
        >
          <Radio className={`h-3 w-3 ${live ? "animate-pulse" : ""}`} />
          {live ? "Live" : "Connecting…"}
        </span>
        {unreadTotal > 0 && (
          <button onClick={markAllRead} className="rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted">
            <Check className="mr-1 inline h-3.5 w-3.5" /> Mark all read
          </button>
        )}
        <button
          onClick={exportCsv}
          disabled={visible.length === 0}
          className="rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted disabled:opacity-50"
        >
          <Download className="mr-1 inline h-3.5 w-3.5" /> Export CSV
        </button>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted"
        >
          {open ? "Hide" : "Show"} feed
        </button>
      </div>

      {/* Triage filters */}
      <div className="flex flex-wrap items-center gap-2 px-5 pt-3" role="group" aria-label="Filter by workflow status">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Status</span>
        <FilterChip active={triageFilter === "all"} onClick={() => setTriageFilter("all")} label="All" count={items.length} unread={0} />
        {TRIAGE.map((t) => (
          <FilterChip
            key={t.value}
            active={triageFilter === t.value}
            onClick={() => setTriageFilter(t.value)}
            label={t.label}
            count={triageCounts[t.value]}
            unread={0}
          />
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 px-5 py-3">
        <FilterChip
          active={kindFilter === "all"}
          onClick={() => setKindFilter("all")}
          label="Everything"
          count={items.length}
          unread={unreadTotal}
        />
        {KINDS.filter((k) => totalByKind[k]).map((k) => {
          const Icon = META[k].icon;
          return (
            <FilterChip
              key={k}
              active={kindFilter === k}
              onClick={() => setKindFilter(k)}
              label={META[k].label}
              count={totalByKind[k] ?? 0}
              unread={unreadByKind[k] ?? 0}
              icon={<Icon className="h-3.5 w-3.5" style={{ color: META[k].accent }} />}
            />
          );
        })}
        <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="h-3.5 w-3.5 accent-[color:var(--ember)]"
          />
          Unread only
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search activity"
            aria-label="Search live activity"
            className="w-48 rounded-lg border border-border bg-background py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[color:var(--sky-bright)]"
          />
        </div>
      </div>

      {open && (
        <ul className="max-h-[26rem] divide-y divide-border overflow-y-auto border-t border-border">
          {visible.map((n) => {
            const Icon = META[n.kind].icon;
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => openDetail(n)}
                  className={`flex w-full gap-3 px-5 py-3 text-left hover:bg-muted/50 ${
                    n.unread ? "bg-[color:var(--ember)]/[0.04]" : ""
                  }`}
                >
                  <span
                    className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                    style={{ background: `color-mix(in oklch, ${META[n.kind].accent} 14%, transparent)` }}
                  >
                    <Icon className="h-4 w-4" style={{ color: META[n.kind].accent }} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      {n.unread && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--ember)]" aria-label="Unread" />
                      )}
                      <span className="text-sm font-medium">{n.title}</span>
                      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                        {META[n.kind].label}
                      </span>
                      {(n.source ?? "").startsWith("offline") && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium">
                          <CloudOff className="h-3 w-3" /> Delivered after offline
                        </span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${triageMeta(triage[n.id] ?? "new").className}`}>
                        {triageMeta(triage[n.id] ?? "new").label}
                      </span>
                      <span className="ml-auto text-[11px] text-muted-foreground">{relative(n.at)}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">{n.detail}</span>
                    {(n.source || n.ctaType) && (
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        {n.source && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium">
                            source: {n.source}
                          </span>
                        )}
                        {n.ctaType && (
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              background: "color-mix(in oklch, var(--ember) 12%, transparent)",
                              color: "var(--ember)",
                            }}
                          >
                            CTA: {n.ctaType}
                          </span>
                        )}
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
          {visible.length === 0 && (
            <li className="px-5 py-6 text-center text-sm text-muted-foreground">
              {items.length === 0
                ? "Waiting for the first event…"
                : "Nothing matches these filters."}
            </li>
          )}
        </ul>
      )}

      {selected && (
        <DetailDialog
          item={selected}
          status={triage[selected.id] ?? "new"}
          onStatus={(s) => void setTriageStatus(selected, s)}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  count,
  unread,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  unread: number;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition ${
        active
          ? "border-[color:var(--sky-bright)] bg-[color:var(--deep)] text-white"
          : "border-border hover:border-[color:var(--sky-bright)]"
      }`}
    >
      {icon}
      {label}
      <span className="font-semibold tabular-nums">{count}</span>
      {unread > 0 && (
        <span className="rounded-full bg-[color:var(--ember)] px-1.5 text-[10px] font-bold text-white">{unread}</span>
      )}
    </button>
  );
}

function DetailDialog({
  item,
  status,
  onStatus,
  onClose,
}: {
  item: Notification;
  status: TriageStatus;
  onStatus: (s: TriageStatus) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const Icon = META[item.kind].icon;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${META[item.kind].label} details`}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border bg-card p-6 shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-start gap-3">
          <span
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
            style={{ background: `color-mix(in oklch, ${META[item.kind].accent} 14%, transparent)` }}
          >
            <Icon className="h-5 w-5" style={{ color: META[item.kind].accent }} />
          </span>
          <div className="flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {META[item.kind].label}
            </p>
            <h3 className="font-display text-lg font-semibold">{item.title}</h3>
            <p className="text-xs text-muted-foreground">{fullDate(item.at)}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1 hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>

        {(item.source || item.ctaType) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {item.source && (
              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">Source: {item.source}</span>
            )}
            {item.ctaType && (
              <span
                className="rounded-full px-2.5 py-1 text-xs font-semibold"
                style={{
                  background: "color-mix(in oklch, var(--ember) 12%, transparent)",
                  color: "var(--ember)",
                }}
              >
                CTA: {item.ctaType}
              </span>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Workflow status">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Status</span>
          {TRIAGE.map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={status === t.value}
              onClick={() => onStatus(t.value)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                status === t.value ? `${t.className} border-transparent` : "border-border hover:bg-muted"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <dl className="mt-4 grid gap-2 sm:grid-cols-2">
          {item.fields.map(([k, v]) => (
            <div key={k} className="rounded-xl border border-border p-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 break-words text-sm">{v}</dd>
            </div>
          ))}
        </dl>

        {item.body && (
          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Message</p>
            <p className="mt-1 whitespace-pre-wrap rounded-xl bg-muted/40 p-3 text-sm">{item.body}</p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <Link to={item.to} onClick={onClose} className="btn-primary">
            Open full record <ArrowRight className="h-4 w-4" />
          </Link>
          {item.fields.some(([k]) => k === "Email") && (
            <a
              href={`mailto:${item.fields.find(([k]) => k === "Email")?.[1] ?? ""}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold hover:bg-muted"
            >
              <Mail className="h-4 w-4" /> Reply by email
            </a>
          )}
          <button
            onClick={onClose}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 text-sm text-muted-foreground hover:bg-muted"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function DismissibleHint({ children }: { children: React.ReactNode }) {
  const [shown, setShown] = useState(true);
  if (!shown) return null;
  return (
    <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
      <span className="flex-1">{children}</span>
      <button onClick={() => setShown(false)} aria-label="Dismiss">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
