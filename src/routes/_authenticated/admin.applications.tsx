import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Download } from "lucide-react";

type App = {
  id: string; full_name: string; email: string; phone: string | null;
  job_title: string | null; cover_letter: string | null; cv_url: string | null;
  status: string; created_at: string;
};

export const Route = createFileRoute("/_authenticated/admin/applications")({
  component: ApplicationsPage,
});

function ApplicationsPage() {
  const [rows, setRows] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setRows((data as App[]) ?? []);
        setLoading(false);
      });
  }, []);

  const downloadCv = async (path: string) => {
    const { data, error } = await supabase.storage.from("cvs").download(path);
    if (error || !data) return alert(error?.message ?? "Could not download this CV");
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = path.split("/").pop() || "applicant-cv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Job applications</h1>
      <p className="mt-2 text-muted-foreground">{rows.length} application{rows.length === 1 ? "" : "s"}</p>
      {loading ? (
        <div className="mt-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : (
        <div className="mt-6 space-y-3">
          {rows.map((r) => (
            <article key={r.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div>
                  <div className="font-semibold">{r.full_name}</div>
                  <div className="text-sm text-muted-foreground">{r.email}{r.phone ? ` · ${r.phone}` : ""}</div>
                  {r.job_title && <div className="mt-1 text-sm">Applying for: <span className="font-medium">{r.job_title}</span></div>}
                </div>
                <div className="flex items-center gap-3">
                  {r.cv_url && (
                    <button onClick={() => { if (r.cv_url) void downloadCv(r.cv_url); }} className="btn-accent text-xs">
                      <Download className="h-3.5 w-3.5" /> CV
                    </button>
                  )}
                  <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              {r.cover_letter && <p className="mt-3 text-sm whitespace-pre-wrap text-foreground/85">{r.cover_letter}</p>}
            </article>
          ))}
          {rows.length === 0 && <p className="text-sm text-muted-foreground">No applications yet.</p>}
        </div>
      )}
    </div>
  );
}
