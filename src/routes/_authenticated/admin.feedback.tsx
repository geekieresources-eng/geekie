import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Loader2, ThumbsUp, ThumbsDown, Sparkles, AlertTriangle, CheckCircle2,
  Archive, RefreshCw, Wand2, Search,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/feedback")({
  component: AdminFeedback,
});

type Feedback = {
  id: string;
  message_id: string | null;
  rating: number;
  correction: string | null;
  question: string | null;
  answer: string | null;
  knowledge_topics: string[] | null;
  status: string;
  created_at: string;
};

type Knowledge = { id: string; topic: string; content: string; tags: string[] | null };

type TopicStat = {
  topic: string;
  knowledgeId: string | null;
  used: number;
  up: number;
  down: number;
  corrections: number;
  openCorrections: number;
  helpfulness: number | null;
  impact: number;
};

const STATUSES = ["new", "reviewed", "approved", "dismissed"] as const;

const statusStyles: Record<string, string> = {
  new: "bg-[color:var(--ember)]/12 text-[color:var(--ember)]",
  reviewed: "bg-[color:var(--sky-bright)]/15 text-[color:var(--deep)]",
  approved: "bg-emerald-500/12 text-emerald-700",
  dismissed: "bg-muted text-muted-foreground",
};

const label = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";

function AdminFeedback() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [knowledge, setKnowledge] = useState<Knowledge[]>([]);
  const [usage, setUsage] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [ratingFilter, setRatingFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data: fb }, { data: kb }, { data: msgs }] = await Promise.all([
      supabase
        .from("chat_feedback")
        .select("id,message_id,rating,correction,question,answer,knowledge_topics,status,created_at")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase.from("chatbot_knowledge").select("id,topic,content,tags").order("topic"),
      supabase
        .from("chat_messages")
        .select("knowledge_topics")
        .eq("role", "assistant")
        .order("created_at", { ascending: false })
        .limit(1000),
    ]);

    const counts: Record<string, number> = {};
    for (const row of (msgs as Array<{ knowledge_topics: string[] | null }>) ?? []) {
      for (const t of row.knowledge_topics ?? []) counts[t] = (counts[t] ?? 0) + 1;
    }

    setFeedback((fb as Feedback[]) ?? []);
    setKnowledge((kb as Knowledge[]) ?? []);
    setUsage(counts);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Live-refresh when a visitor rates an answer while this page is open.
  useEffect(() => {
    const channel = supabase
      .channel("admin-chat-feedback")
      .on("postgres_changes", { event: "*", schema: "public", table: "chat_feedback" }, () => {
        void load();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [load]);

  const stats = useMemo<TopicStat[]>(() => {
    const map = new Map<string, TopicStat>();
    const ensure = (topic: string): TopicStat => {
      let s = map.get(topic);
      if (!s) {
        s = {
          topic,
          knowledgeId: knowledge.find((k) => k.topic === topic)?.id ?? null,
          used: usage[topic] ?? 0,
          up: 0,
          down: 0,
          corrections: 0,
          openCorrections: 0,
          helpfulness: null,
          impact: 0,
        };
        map.set(topic, s);
      }
      return s;
    };

    for (const k of knowledge) ensure(k.topic);
    for (const t of Object.keys(usage)) ensure(t);

    for (const f of feedback) {
      for (const t of f.knowledge_topics ?? []) {
        const s = ensure(t);
        if (f.rating > 0) s.up += 1;
        else s.down += 1;
        if (f.correction) {
          s.corrections += 1;
          if (f.status === "new" || f.status === "reviewed") s.openCorrections += 1;
        }
      }
    }

    for (const s of map.values()) {
      const rated = s.up + s.down;
      s.helpfulness = rated ? Math.round((s.up / rated) * 100) : null;
      // Impact = how often it is used, weighted up by negative signal that needs attention.
      s.impact = s.used + s.down * 3 + s.openCorrections * 5;
    }

    return Array.from(map.values()).sort((a, b) => b.impact - a.impact);
  }, [feedback, knowledge, usage]);

  const underperforming = stats.filter(
    (s) => s.helpfulness !== null && s.helpfulness < 60 && s.up + s.down >= 2,
  );

  const totals = useMemo(() => {
    const up = feedback.filter((f) => f.rating > 0).length;
    const down = feedback.filter((f) => f.rating < 0).length;
    return {
      up,
      down,
      total: feedback.length,
      helpfulness: up + down ? Math.round((up / (up + down)) * 100) : null,
      pending: feedback.filter((f) => f.status === "new").length,
      corrections: feedback.filter((f) => f.correction).length,
    };
  }, [feedback]);

  const visible = feedback.filter((f) => {
    if (statusFilter !== "all" && f.status !== statusFilter) return false;
    if (ratingFilter === "up" && f.rating < 0) return false;
    if (ratingFilter === "down" && f.rating > 0) return false;
    if (ratingFilter === "corrections" && !f.correction) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      const hay = `${f.question ?? ""} ${f.answer ?? ""} ${f.correction ?? ""} ${(f.knowledge_topics ?? []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const setStatus = async (id: string, status: string) => {
    setBusyId(id);
    const { data, error } = await supabase
      .from("chat_feedback")
      .update({ status })
      .eq("id", id)
      .select("id");
    setBusyId(null);
    if (error) return toast.error(error.message);
    if (!data?.length) return toast.error("Nothing was updated — permission denied.");
    setFeedback((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
    toast.success(`Marked as ${status}`);
  };

  /** Fold an approved correction into the knowledge entry the answer was grounded on. */
  const applyCorrection = async (f: Feedback) => {
    if (!f.correction) return;
    const topic = (f.knowledge_topics ?? [])[0];
    const entry = topic ? knowledge.find((k) => k.topic === topic) : undefined;
    if (!entry) {
      toast.error("No matching knowledge entry — edit the knowledge base manually, then mark this approved.");
      return;
    }
    if (
      !confirm(
        `Append this correction to the knowledge entry "${entry.topic}"? Geekie AI will use it on the next question.`,
      )
    )
      return;

    setBusyId(f.id);
    const stamped = `${entry.content.trimEnd()}\n\nCorrection (${new Date(f.created_at).toLocaleDateString("en-GB")}): ${f.correction.trim()}`;
    const { data, error } = await supabase
      .from("chatbot_knowledge")
      .update({ content: stamped })
      .eq("id", entry.id)
      .select("id,topic,content,tags");
    if (error || !data?.length) {
      setBusyId(null);
      return toast.error(error?.message ?? "Could not update the knowledge entry.");
    }
    setKnowledge((prev) => prev.map((k) => (k.id === entry.id ? (data[0] as Knowledge) : k)));
    setBusyId(null);
    await setStatus(f.id, "approved");
    toast.success(`Knowledge entry "${entry.topic}" updated`);
  };

  if (loading) {
    return (
      <div className="p-8">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Geekie AI Feedback & Knowledge Impact</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            See which knowledge entries answer the most questions, which ones visitors rate poorly, and approve
            corrections straight into the knowledge base.
          </p>
        </div>
        <button onClick={() => void load()} className="btn-accent min-h-11">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi title="Ratings received" value={String(totals.total)} icon={<Sparkles className="h-4 w-4" />} />
        <Kpi
          title="Helpfulness"
          value={totals.helpfulness === null ? "—" : `${totals.helpfulness}%`}
          icon={<ThumbsUp className="h-4 w-4" />}
          tone={totals.helpfulness !== null && totals.helpfulness < 60 ? "warn" : "good"}
        />
        <Kpi title="Negative ratings" value={String(totals.down)} icon={<ThumbsDown className="h-4 w-4" />} tone={totals.down ? "warn" : "good"} />
        <Kpi title="Corrections suggested" value={String(totals.corrections)} icon={<Wand2 className="h-4 w-4" />} />
        <Kpi title="Awaiting review" value={String(totals.pending)} icon={<AlertTriangle className="h-4 w-4" />} tone={totals.pending ? "warn" : "good"} />
      </div>

      {underperforming.length > 0 && (
        <section className="rounded-2xl border border-[color:var(--ember)]/40 bg-[color:var(--ember)]/5 p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold">
            <AlertTriangle className="h-4 w-4 text-[color:var(--ember)]" /> Underperforming knowledge entries
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Rated helpful less than 60% of the time. These are the entries to rewrite first.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {underperforming.map((s) => (
              <li key={s.topic} className="rounded-full border border-border bg-card px-3 py-1 text-xs">
                <span className="font-semibold">{s.topic}</span>{" "}
                <span className="text-muted-foreground">
                  {s.helpfulness}% · {s.up + s.down} ratings
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-6">
        <h2 className="font-display text-lg font-semibold">Knowledge entries ranked by impact</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Impact combines how often an entry grounds an answer with the negative feedback and open corrections
          attached to it.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2 pr-3 font-semibold">Knowledge topic</th>
                <th className="py-2 pr-3 font-semibold">Answers grounded</th>
                <th className="py-2 pr-3 font-semibold">Helpful</th>
                <th className="py-2 pr-3 font-semibold">Not helpful</th>
                <th className="py-2 pr-3 font-semibold">Helpfulness</th>
                <th className="py-2 pr-3 font-semibold">Open corrections</th>
                <th className="py-2 font-semibold">Impact</th>
              </tr>
            </thead>
            <tbody>
              {stats.slice(0, 40).map((s) => (
                <tr key={s.topic} className="border-b border-border/60">
                  <td className="py-2 pr-3">
                    <span className="font-medium">{s.topic}</span>
                    {!s.knowledgeId && (
                      <span className="ml-2 text-[10px] uppercase tracking-wide text-muted-foreground">retired</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 tabular-nums">{s.used}</td>
                  <td className="py-2 pr-3 tabular-nums text-emerald-700">{s.up}</td>
                  <td className="py-2 pr-3 tabular-nums text-[color:var(--ember)]">{s.down}</td>
                  <td className="py-2 pr-3">
                    {s.helpfulness === null ? (
                      <span className="text-muted-foreground">no ratings</span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                          <span
                            className="block h-full rounded-full"
                            style={{
                              width: `${s.helpfulness}%`,
                              background: s.helpfulness < 60 ? "var(--ember)" : "var(--sky-bright)",
                            }}
                          />
                        </span>
                        <span className="tabular-nums">{s.helpfulness}%</span>
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-3 tabular-nums">{s.openCorrections}</td>
                  <td className="py-2 font-semibold tabular-nums">{s.impact}</td>
                </tr>
              ))}
              {stats.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-muted-foreground">
                    No knowledge usage recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Review queue</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions, answers, topics"
                aria-label="Search feedback"
                className="rounded-lg border border-border bg-background py-2 pl-8 pr-3 text-sm outline-none focus:border-[color:var(--sky-bright)]"
              />
            </div>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              aria-label="Filter by rating"
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="all">All ratings</option>
              <option value="up">Helpful only</option>
              <option value="down">Not helpful only</option>
              <option value="corrections">With corrections</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by review status"
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="all">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {visible.map((f) => (
            <article key={f.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center gap-2">
                {f.rating > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    <ThumbsUp className="h-3 w-3" /> Helpful
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[color:var(--ember)]/12 px-2 py-0.5 text-xs font-semibold text-[color:var(--ember)]">
                    <ThumbsDown className="h-3 w-3" /> Not helpful
                  </span>
                )}
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusStyles[f.status] ?? "bg-muted"}`}>
                  {f.status}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(f.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                </span>
              </div>

              {f.question && (
                <p className="mt-3 text-sm">
                  <span className={label}>Question</span>
                  <br />
                  {f.question}
                </p>
              )}
              {f.answer && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs font-semibold text-muted-foreground">
                    Show the answer Geekie AI gave
                  </summary>
                  <p className="mt-2 whitespace-pre-wrap rounded-lg bg-muted/40 p-3 text-xs">{f.answer}</p>
                </details>
              )}
              {f.correction && (
                <div className="mt-3 rounded-lg border border-[color:var(--sky-bright)]/40 bg-[color:var(--sky-bright)]/8 p-3">
                  <div className={label}>Suggested correction</div>
                  <p className="mt-1 whitespace-pre-wrap text-sm">{f.correction}</p>
                </div>
              )}
              {(f.knowledge_topics ?? []).length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {(f.knowledge_topics ?? []).map((t) => (
                    <li key={t} className="rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] text-muted-foreground">
                      {t}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {f.correction && (
                  <button
                    onClick={() => void applyCorrection(f)}
                    disabled={busyId === f.id}
                    className="btn-primary"
                  >
                    {busyId === f.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                    Approve & update knowledge
                  </button>
                )}
                <button
                  onClick={() => void setStatus(f.id, "reviewed")}
                  disabled={busyId === f.id || f.status === "reviewed"}
                  className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50"
                >
                  <CheckCircle2 className="mr-1 inline h-4 w-4" /> Mark reviewed
                </button>
                <button
                  onClick={() => void setStatus(f.id, "dismissed")}
                  disabled={busyId === f.id || f.status === "dismissed"}
                  className="rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-muted disabled:opacity-50"
                >
                  <Archive className="mr-1 inline h-4 w-4" /> Dismiss
                </button>
              </div>
            </article>
          ))}
          {visible.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No feedback matches these filters yet. Ratings appear here as soon as visitors use the thumbs up/down
              buttons in the Geekie AI chat.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function Kpi({
  title,
  value,
  icon,
  tone = "neutral",
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  tone?: "neutral" | "good" | "warn";
}) {
  const toneClass =
    tone === "warn"
      ? "text-[color:var(--ember)]"
      : tone === "good"
        ? "text-emerald-700"
        : "text-[color:var(--deep)]";
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className={label}>{title}</span>
        <span className={toneClass}>{icon}</span>
      </div>
      <div className={`mt-2 font-display text-2xl font-bold ${toneClass}`}>{value}</div>
    </div>
  );
}
