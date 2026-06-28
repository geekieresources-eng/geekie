import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

type Msg = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: string;
  created_at: string;
};

export const Route = createFileRoute("/_authenticated/admin/messages")({
  component: MessagesPage,
});

function MessagesPage() {
  const [rows, setRows] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setRows((data as Msg[]) ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Contact messages</h1>
      <p className="mt-2 text-muted-foreground">{rows.length} message{rows.length === 1 ? "" : "s"}</p>
      {loading ? (
        <div className="mt-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : (
        <div className="mt-6 space-y-3">
          {rows.map((r) => (
            <article key={r.id} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <div className="font-semibold">{r.name} <span className="text-sm font-normal text-muted-foreground">· {r.email}</span></div>
                  {r.subject && <div className="text-sm text-foreground/80">{r.subject}</div>}
                </div>
                <div className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString()}</div>
              </div>
              <p className="mt-3 text-sm whitespace-pre-wrap">{r.message}</p>
            </article>
          ))}
          {rows.length === 0 && <p className="text-sm text-muted-foreground">No messages yet.</p>}
        </div>
      )}
    </div>
  );
}
