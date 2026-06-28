import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare, GraduationCap, Briefcase, FileText } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const [stats, setStats] = useState({ messages: 0, registrations: 0, applications: 0, jobs: 0 });

  useEffect(() => {
    (async () => {
      const [m, r, a, j] = await Promise.all([
        supabase.from("contact_messages").select("*", { count: "exact", head: true }),
        supabase.from("course_registrations").select("*", { count: "exact", head: true }),
        supabase.from("applications").select("*", { count: "exact", head: true }),
        supabase.from("job_postings").select("*", { count: "exact", head: true }),
      ]);
      setStats({
        messages: m.count ?? 0,
        registrations: r.count ?? 0,
        applications: a.count ?? 0,
        jobs: j.count ?? 0,
      });
    })();
  }, []);

  const cards = [
    { label: "Contact messages", value: stats.messages, icon: MessageSquare },
    { label: "Course registrations", value: stats.registrations, icon: GraduationCap },
    { label: "Job applications", value: stats.applications, icon: Briefcase },
    { label: "Job postings", value: stats.jobs, icon: FileText },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">Welcome to the Geekie I-Solutions CMS console.</p>
      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <Icon className="h-5 w-5 text-[color:var(--ember)]" />
            <div className="mt-3 text-3xl font-display font-bold">{value}</div>
            <div className="text-sm text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
