import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { GPORTAL_MODULES } from "@/lib/gportal-modules";
import { RealtimeNotifications } from "@/components/admin/RealtimeNotifications";
import { FinanceSummary } from "@/components/finance/FinanceSummary";
import { financeOptions, defaultDates } from "@/components/finance/FinanceWorkspace";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  MessageSquare,
  GraduationCap,
  Briefcase,
  FileText,
  Loader2,
  BookOpen,
  Library,
  Quote,
  Image as ImageIcon,
  Sparkles,
  Users,
  Bot,
  Mail,
  CalendarCheck,
  TrendingUp,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [
    { title: "Company dashboard | Geekie I-Solutions Limited" },
    { name: "description", content: "Private company finances and website activity dashboard." },
    { property: "og:title", content: "Geekie company dashboard" },
    { property: "og:description", content: "Private financial and website administration." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex,nofollow" },
  ] }),
  loader: ({ context }) => { const { from, to } = defaultDates(); return context.queryClient.ensureQueryData(financeOptions(from, to)); },
  component: AdminDashboard,
});

type Dated = { created_at: string };
type Lead = Dated & {
  status: string;
  module_slug: string;
  module_title: string;
  source: string | null;
  cta_type: string | null;
  last_contacted_at: string | null;
};
type Ev = Dated & { section: string; event_type: string; module_slug: string | null; label: string | null };

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

const COLORS = ["#0ea5e9", "#f97316", "#1e3a8a", "#10b981", "#a855f7", "#ef4444", "#64748b"];

function dayKey(iso: string) {
  return iso.slice(0, 10);
}

function lastDays(n: number) {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

async function rows<T>(table: string, select: string): Promise<T[]> {
  const { data, error } = await supabase
    .from(table as never)
    .select(select)
    .order("created_at", { ascending: false })
    .limit(5000);
  if (error) {
    console.warn(`[dashboard] ${table}:`, error.message);
    return [];
  }
  return (data as unknown as T[]) ?? [];
}

function Card({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <Icon className="h-5 w-5 text-[color:var(--ember)]" />
      <div className="mt-3 text-3xl font-display font-bold">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
      {sub && <div className="mt-1 text-xs text-muted-foreground/80">{sub}</div>}
    </div>
  );
}

function Panel({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <h2 className="font-display text-base font-semibold">{title}</h2>
      {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      <div className="mt-4 h-[260px]">{children}</div>
    </section>
  );
}

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  const [messages, setMessages] = useState<Array<Dated & { status: string }>>([]);
  const [registrations, setRegistrations] = useState<Array<Dated & { course_title: string; status: string }>>([]);
  const [applications, setApplications] = useState<Array<Dated & { job_title: string | null; status: string }>>([]);
  const [jobs, setJobs] = useState<Array<Dated & { is_published: boolean }>>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [events, setEvents] = useState<Ev[]>([]);
  const [posts, setPosts] = useState<Array<Dated & { is_published: boolean; category: string }>>([]);
  const [pubs, setPubs] = useState<Array<Dated & { is_published: boolean; kind: string }>>([]);
  const [testimonials, setTestimonials] = useState<Array<Dated & { is_published: boolean; rating: number }>>([]);
  const [gallery, setGallery] = useState<Array<Dated & { is_published: boolean; category: string }>>([]);
  const [programmes, setProgrammes] = useState<Array<Dated & { is_active: boolean }>>([]);
  const [progRegs, setProgRegs] = useState<Array<Dated & { programme_title: string }>>([]);
  const [subs, setSubs] = useState<Dated[]>([]);
  const [convos, setConvos] = useState<Dated[]>([]);
  const [chatMsgs, setChatMsgs] = useState<Array<Dated & { role: string }>>([]);

  useEffect(() => {
    (async () => {
      const [m, r, a, j, l, e, b, p, t, g, fp, pr, ns, cc, cm] = await Promise.all([
        rows<Dated & { status: string }>("contact_messages", "created_at,status"),
        rows<Dated & { course_title: string; status: string }>("course_registrations", "created_at,course_title,status"),
        rows<Dated & { job_title: string | null; status: string }>("applications", "created_at,job_title,status"),
        rows<Dated & { is_published: boolean }>("job_postings", "created_at,is_published"),
        rows<Lead>("demo_leads", "created_at,status,module_slug,module_title,source,cta_type,last_contacted_at"),
        rows<Ev>("section_events", "created_at,section,event_type,module_slug,label"),
        rows<Dated & { is_published: boolean; category: string }>("blog_posts", "created_at,is_published,category"),
        rows<Dated & { is_published: boolean; kind: string }>("publications", "created_at,is_published,kind"),
        rows<Dated & { is_published: boolean; rating: number }>("testimonials", "created_at,is_published,rating"),
        rows<Dated & { is_published: boolean; category: string }>("gallery_items", "created_at,is_published,category"),
        rows<Dated & { is_active: boolean }>("featured_programmes", "created_at,is_active"),
        rows<Dated & { programme_title: string }>("programme_registrations", "created_at,programme_title"),
        rows<Dated>("newsletter_subscribers", "created_at"),
        rows<Dated>("chat_conversations", "created_at"),
        rows<Dated & { role: string }>("chat_messages", "created_at,role"),
      ]);
      setMessages(m); setRegistrations(r); setApplications(a); setJobs(j); setLeads(l); setEvents(e);
      setPosts(b); setPubs(p); setTestimonials(t); setGallery(g); setProgrammes(fp); setProgRegs(pr);
      setSubs(ns); setConvos(cc); setChatMsgs(cm);
      setLoading(false);
    })();
  }, []);

  const since = useMemo(() => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - (days - 1));
    return d.toISOString().slice(0, 10);
  }, [days]);

  const inRange = <T extends Dated>(list: T[]) => list.filter((x) => dayKey(x.created_at) >= since);

  const timeline = useMemo(() => {
    const buckets = lastDays(days);
    const base = new Map(
      buckets.map((d) => [
        d,
        { date: d.slice(5), Leads: 0, Messages: 0, Registrations: 0, Applications: 0, "Chat sessions": 0 },
      ]),
    );
    const bump = (list: Dated[], field: "Leads" | "Messages" | "Registrations" | "Applications" | "Chat sessions") => {
      list.forEach((x) => {
        const row = base.get(dayKey(x.created_at));
        if (row) row[field] += 1;
      });
    };
    bump(leads, "Leads");
    bump(messages, "Messages");
    bump(registrations, "Registrations");
    bump(applications, "Applications");
    bump(convos, "Chat sessions");
    return [...base.values()];
  }, [days, leads, messages, registrations, applications, convos]);

  const leadsByModule = useMemo(() => {
    const map = new Map<string, { module: string; total: number; won: number }>();
    inRange(leads).forEach((l) => {
      const title =
        GPORTAL_MODULES.find((m) => m.slug === l.module_slug)?.title ?? l.module_title ?? l.module_slug;
      const cur = map.get(title) ?? { module: title, total: 0, won: 0 };
      cur.total += 1;
      if (l.status === "won") cur.won += 1;
      map.set(title, cur);
    });
    return [...map.values()].sort((a, b) => b.total - a.total).slice(0, 8);
  }, [leads, since]);

  const leadStatus = useMemo(() => {
    const map = new Map<string, number>();
    inRange(leads).forEach((l) => map.set(l.status, (map.get(l.status) ?? 0) + 1));
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [leads, since]);

  const eventsByType = useMemo(() => {
    const map = new Map<string, number>();
    inRange(events).forEach((e) => map.set(e.event_type, (map.get(e.event_type) ?? 0) + 1));
    return [...map.entries()]
      .map(([name, value]) => ({ name: name.replace(/_/g, " "), value }))
      .sort((a, b) => b.value - a.value);
  }, [events, since]);

  // Global Innovation CTA clicks split by CTA type (demo vs consultation vs explore)
  const innovationCtas = useMemo(() => {
    const map = new Map<string, number>([["demo", 0], ["consultation", 0], ["explore", 0]]);
    inRange(events)
      .filter((e) => e.section === "global-innovation")
      .forEach((e) => {
        const l = (e.label ?? "").toLowerCase();
        let type: string | null = null;
        if (e.event_type === "demo_booking_click" || l.includes("· demo")) type = "demo";
        else if (l.includes("consultation")) type = "consultation";
        else if (e.event_type === "cta_click") type = "explore";
        if (type) map.set(type, (map.get(type) ?? 0) + 1);
      });
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [events, since]);

  const conversionBySource = useMemo(() => {
    const map = new Map<string, { source: string; leads: number; won: number; contacted: number }>();
    inRange(leads).forEach((l) => {
      const key = l.source || "website";
      const cur = map.get(key) ?? { source: key, leads: 0, won: 0, contacted: 0 };
      cur.leads += 1;
      if (l.status === "won") cur.won += 1;
      if (l.last_contacted_at) cur.contacted += 1;
      map.set(key, cur);
    });
    return [...map.values()]
      .map((r) => ({ ...r, rate: r.leads ? Math.round((r.won / r.leads) * 100) : 0 }))
      .sort((a, b) => b.leads - a.leads);
  }, [leads, since]);

  const contentMix = useMemo(
    () => [
      { name: "Blog posts", published: posts.filter((p) => p.is_published).length, drafts: posts.filter((p) => !p.is_published).length },
      { name: "Publications", published: pubs.filter((p) => p.is_published).length, drafts: pubs.filter((p) => !p.is_published).length },
      { name: "Testimonials", published: testimonials.filter((p) => p.is_published).length, drafts: testimonials.filter((p) => !p.is_published).length },
      { name: "Gallery", published: gallery.filter((p) => p.is_published).length, drafts: gallery.filter((p) => !p.is_published).length },
      { name: "Jobs", published: jobs.filter((p) => p.is_published).length, drafts: jobs.filter((p) => !p.is_published).length },
      { name: "Programmes", published: programmes.filter((p) => p.is_active).length, drafts: programmes.filter((p) => !p.is_active).length },
    ],
    [posts, pubs, testimonials, gallery, jobs, programmes],
  );

  const chatTrend = useMemo(() => {
    const buckets = lastDays(days);
    const base = new Map(buckets.map((d) => [d, { date: d.slice(5), Questions: 0, Replies: 0 }]));
    chatMsgs.forEach((m) => {
      const row = base.get(dayKey(m.created_at));
      if (row) row[m.role === "assistant" ? "Replies" : "Questions"] += 1;
    });
    return [...base.values()];
  }, [chatMsgs, days]);

  const openLeads = leads.filter((l) => l.status === "new" || l.status === "contacted").length;
  const wonLeads = leads.filter((l) => l.status === "won").length;
  const conversion = leads.length ? Math.round((wonLeads / leads.length) * 100) : 0;
  const newMessages = messages.filter((m) => m.status === "new").length;

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-8 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading analytics…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Company dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Everything happening across the Geekie I-Solutions website — leads, enquiries, content, engagement and AI usage.
          </p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Date range">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              onClick={() => setDays(r.days)}
              aria-pressed={days === r.days}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition ${
                days === r.days
                  ? "border-[color:var(--sky-bright)] bg-[color:var(--deep)] text-white"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <FinanceSummary />
      <RealtimeNotifications />



      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card icon={CalendarCheck} label="Demo leads" value={leads.length} sub={`${inRange(leads).length} in last ${days} days`} />
        <Card icon={TrendingUp} label="Lead conversion" value={`${conversion}%`} sub={`${wonLeads} won · ${openLeads} open`} />
        <Card icon={MessageSquare} label="Contact messages" value={messages.length} sub={`${newMessages} unread`} />
        <Card icon={GraduationCap} label="Course registrations" value={registrations.length} sub={`${inRange(registrations).length} recent`} />
        <Card icon={Briefcase} label="Job applications" value={applications.length} sub={`${jobs.filter((j) => j.is_published).length} live roles`} />
        <Card icon={Sparkles} label="Programme sign-ups" value={progRegs.length} sub={`${programmes.filter((p) => p.is_active).length} active programmes`} />
        <Card icon={Bot} label="AI chat sessions" value={convos.length} sub={`${chatMsgs.length} messages exchanged`} />
        <Card icon={Mail} label="Newsletter subscribers" value={subs.length} sub={`${inRange(subs).length} recent`} />
        <Card icon={BookOpen} label="Blog posts" value={posts.length} sub={`${posts.filter((p) => p.is_published).length} published`} />
        <Card icon={Library} label="Publications" value={pubs.length} sub={`${pubs.filter((p) => p.is_published).length} published`} />
        <Card icon={Quote} label="Testimonials" value={testimonials.length} sub={`${testimonials.filter((t) => t.is_published).length} live`} />
        <Card icon={ImageIcon} label="Gallery items" value={gallery.length} sub={`${gallery.filter((g) => g.is_published).length} published`} />
      </div>

      <Panel title="Activity over time" description={`Daily leads, enquiries, registrations, applications and AI chats — last ${days} days.`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={timeline}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" fontSize={11} tickMargin={8} />
            <YAxis fontSize={11} allowDecimals={false} />
            <Tooltip />
            <Legend />
            {["Leads", "Messages", "Registrations", "Applications", "Chat sessions"].map((k, i) => (
              <Area key={k} type="monotone" dataKey={k} stackId="1" stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.25} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </Panel>

      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Demo leads by GPortal module" description="Total enquiries and won deals per module.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={leadsByModule} layout="vertical" margin={{ left: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis type="number" fontSize={11} allowDecimals={false} />
              <YAxis type="category" dataKey="module" width={140} fontSize={11} />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" name="Leads" fill={COLORS[0]} radius={[0, 4, 4, 0]} />
              <Bar dataKey="won" name="Won" fill={COLORS[1]} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Lead pipeline status" description="Conversion funnel across all demo bookings in range.">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={leadStatus} dataKey="value" nameKey="name" outerRadius={95} label>
                {leadStatus.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Global Innovation CTA clicks by type" description="Demo bookings vs consultation requests vs exploratory clicks.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={innovationCtas}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis fontSize={11} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" name="Clicks" radius={[6, 6, 0, 0]}>
                {innovationCtas.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Section engagement" description="All tracked marketing-section interactions by event type.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={eventsByType}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" fontSize={10} interval={0} angle={-15} textAnchor="end" height={60} />
              <YAxis fontSize={11} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" name="Events" fill={COLORS[2]} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Content library" description="Published vs draft items across every CMS module.">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={contentMix}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" fontSize={10} interval={0} angle={-15} textAnchor="end" height={60} />
              <YAxis fontSize={11} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="published" name="Published" stackId="c" fill={COLORS[0]} />
              <Bar dataKey="drafts" name="Draft / hidden" stackId="c" fill={COLORS[6]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Geekie AI usage" description="Questions asked and replies generated per day.">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chatTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" fontSize={11} />
              <YAxis fontSize={11} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Questions" stroke={COLORS[0]} strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Replies" stroke={COLORS[1]} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
        <h2 className="font-display text-base font-semibold">Conversion by lead source</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Where enquiries originate (home page sections, module pages, direct demo page) and how well each converts.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="py-2">Source</th>
                <th scope="col" className="py-2">Leads</th>
                <th scope="col" className="py-2">Contacted</th>
                <th scope="col" className="py-2">Won</th>
                <th scope="col" className="py-2">Conversion</th>
              </tr>
            </thead>
            <tbody>
              {conversionBySource.map((r) => (
                <tr key={r.source} className="border-t border-border/60">
                  <td className="py-2 font-medium">{r.source}</td>
                  <td className="py-2">{r.leads}</td>
                  <td className="py-2">{r.contacted}</td>
                  <td className="py-2">{r.won}</td>
                  <td className="py-2 font-semibold">{r.rate}%</td>
                </tr>
              ))}
              {conversionBySource.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-4 text-muted-foreground">
                    No leads recorded in this range yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h2 className="font-display text-base font-semibold flex items-center gap-2">
            <FileText className="h-4 w-4 text-[color:var(--ember)]" /> Top course registrations
          </h2>
          <ul className="mt-3 space-y-1 text-sm">
            {Object.entries(
              registrations.reduce<Record<string, number>>((acc, r) => {
                acc[r.course_title] = (acc[r.course_title] ?? 0) + 1;
                return acc;
              }, {}),
            )
              .sort((a, b) => b[1] - a[1])
              .slice(0, 6)
              .map(([k, v]) => (
                <li key={k} className="flex justify-between border-b border-border/60 py-1.5">
                  <span>{k}</span>
                  <span className="font-semibold">{v}</span>
                </li>
              ))}
            {registrations.length === 0 && <li className="text-muted-foreground">No registrations yet.</li>}
          </ul>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h2 className="font-display text-base font-semibold flex items-center gap-2">
            <Users className="h-4 w-4 text-[color:var(--ember)]" /> Applications by role
          </h2>
          <ul className="mt-3 space-y-1 text-sm">
            {Object.entries(
              applications.reduce<Record<string, number>>((acc, r) => {
                const k = r.job_title ?? "Unspecified";
                acc[k] = (acc[k] ?? 0) + 1;
                return acc;
              }, {}),
            )
              .sort((a, b) => b[1] - a[1])
              .slice(0, 6)
              .map(([k, v]) => (
                <li key={k} className="flex justify-between border-b border-border/60 py-1.5">
                  <span>{k}</span>
                  <span className="font-semibold">{v}</span>
                </li>
              ))}
            {applications.length === 0 && <li className="text-muted-foreground">No applications yet.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
