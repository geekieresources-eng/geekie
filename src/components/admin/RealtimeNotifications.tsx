import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Bell, BellRing, BarChart3, MessageSquare, GraduationCap, Briefcase,
  Sparkles, Bot, Mail, Radio, Check, X,
} from "lucide-react";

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

const MAX = 60;

function rowToNotification(kind: Kind, row: Record<string, unknown>): Notification | null {
  const str = (k: string) => (typeof row[k] === "string" ? (row[k] as string) : null);
  const at = str("created_at") ?? new Date().toISOString();
  const id = `${kind}:${str("id") ?? at}`;
  const to = META[kind].to;

  switch (kind) {
    case "demo_lead":
      return {
        id, kind, at, to,
        title: `${str("full_name") ?? "Someone"} · ${str("organisation") ?? "Unknown organisation"}`,
        detail: `Interested in ${str("module_title") ?? "the GPortal Suite"}`,
        source: str("source"),
        ctaType: str("cta_type"),
      };
    case "contact_message":
      return {
        id, kind, at, to,
        title: `${str("name") ?? "Someone"}${str("organisation") ? ` · ${str("organisation")}` : ""}`,
        detail: str("subject") || (str("message") ?? "").slice(0, 90) || "New enquiry",
      };
    case "course_registration":
      return {
        id, kind, at, to,
        title: str("full_name") ?? "New registration",
        detail: `Registered for ${str("course_title") ?? "a course"}`,
      };
    case "application":
      return {
        id, kind, at, to,
        title: str("full_name") ?? "New applicant",
        detail: `Applied for ${str("job_title") ?? "an open role"}`,
      };
    case "programme_registration":
      return {
        id, kind, at, to,
        title: str("full_name") ?? "New registration",
        detail: `Joined ${str("programme_title") ?? "a featured programme"}`,
      };
    case "chat_message":
      return {
        id, kind, at, to,
        title: str("role") === "assistant" ? "Geekie AI replied" : "Visitor asked Geekie AI",
        detail: (str("content") ?? "").slice(0, 110),
      };
    case "newsletter":
      return { id, kind, at, to, title: str("email") ?? "New subscriber", detail: "Joined the mailing list" };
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

export function RealtimeNotifications() {
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [live, setLive] = useState(false);
  const seeded = useRef(false);

  const push = useCallback((n: Notification | null, announce: boolean) => {
    if (!n) return;
    setItems((prev) => {
      if (prev.some((p) => p.id === n.id)) return prev;
      return [n, ...prev].slice(0, MAX);
    });
    if (announce) {
      setUnread((u) => u + 1);
      toast(`${META[n.kind].label}: ${n.title}`, { description: n.detail });
    }
  }, []);

  // Seed with the most recent activity so the panel is useful on first paint.
  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;

    void (async () => {
      const [leads, messages, courses, apps, programmes, chats] = await Promise.all([
        supabase.from("demo_leads").select("id,full_name,organisation,module_title,source,cta_type,created_at").order("created_at", { ascending: false }).limit(8),
        supabase.from("contact_messages").select("id,name,organisation,subject,message,created_at").order("created_at", { ascending: false }).limit(8),
        supabase.from("course_registrations").select("id,full_name,course_title,created_at").order("created_at", { ascending: false }).limit(6),
        supabase.from("applications").select("id,full_name,job_title,created_at").order("created_at", { ascending: false }).limit(6),
        supabase.from("programme_registrations").select("id,full_name,programme_title,created_at").order("created_at", { ascending: false }).limit(6),
        supabase.from("chat_messages").select("id,role,content,created_at").order("created_at", { ascending: false }).limit(6),
      ]);

      const seed: Notification[] = [];
      const add = (kind: Kind, rows: unknown) => {
        for (const r of (rows as Array<Record<string, unknown>>) ?? []) {
          const n = rowToNotification(kind, r);
          if (n) seed.push(n);
        }
      };
      add("demo_lead", leads.data);
      add("contact_message", messages.data);
      add("course_registration", courses.data);
      add("application", apps.data);
      add("programme_registration", programmes.data);
      add("chat_message", chats.data);

      seed.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
      setItems(seed.slice(0, MAX));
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
        push(rowToNotification(kind, payload.new as Record<string, unknown>), true);
      });
    }
    channel.subscribe((status) => setLive(status === "SUBSCRIBED"));

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [push]);

  const grouped = useMemo(() => {
    const counts: Partial<Record<Kind, number>> = {};
    for (const i of items) counts[i.kind] = (counts[i.kind] ?? 0) + 1;
    return counts;
  }, [items]);

  return (
    <section className="rounded-2xl border border-border bg-card shadow-card" aria-label="Live activity">
      <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
        <span className="relative">
          {unread > 0 ? (
            <BellRing className="h-5 w-5 text-[color:var(--ember)]" />
          ) : (
            <Bell className="h-5 w-5 text-muted-foreground" />
          )}
          {unread > 0 && (
            <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[color:var(--ember)] px-1 text-[10px] font-bold text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </span>
        <div className="flex-1">
          <h2 className="font-display text-lg font-semibold">Live activity</h2>
          <p className="text-xs text-muted-foreground">
            New demo leads, form submissions and chat messages appear here the moment they happen.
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
        {unread > 0 && (
          <button
            onClick={() => setUnread(0)}
            className="rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted"
          >
            <Check className="mr-1 inline h-3.5 w-3.5" /> Mark all read
          </button>
        )}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted"
        >
          {open ? "Hide" : "Show"} feed
        </button>
      </div>

      <div className="flex flex-wrap gap-2 px-5 py-3">
        {(Object.keys(META) as Kind[])
          .filter((k) => grouped[k])
          .map((k) => {
            const Icon = META[k].icon;
            return (
              <Link
                key={k}
                to={META[k].to}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs hover:border-[color:var(--sky-bright)]"
              >
                <Icon className="h-3.5 w-3.5" style={{ color: META[k].accent }} />
                {META[k].label}
                <span className="font-semibold tabular-nums">{grouped[k]}</span>
              </Link>
            );
          })}
        {items.length === 0 && (
          <p className="text-xs text-muted-foreground">No recent activity yet — this panel fills up as visitors engage.</p>
        )}
      </div>

      {open && (
        <ul className="max-h-96 divide-y divide-border overflow-y-auto border-t border-border">
          {items.map((n) => {
            const Icon = META[n.kind].icon;
            return (
              <li key={n.id}>
                <Link to={n.to} className="flex gap-3 px-5 py-3 hover:bg-muted/50">
                  <span
                    className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                    style={{ background: `color-mix(in oklch, ${META[n.kind].accent} 14%, transparent)` }}
                  >
                    <Icon className="h-4 w-4" style={{ color: META[n.kind].accent }} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{n.title}</span>
                      <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
                        {META[n.kind].label}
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
                </Link>
              </li>
            );
          })}
          {items.length === 0 && (
            <li className="px-5 py-6 text-center text-sm text-muted-foreground">
              Waiting for the first event…
            </li>
          )}
        </ul>
      )}
    </section>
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
