import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

type Reg = {
  id: string; full_name: string; email: string; phone: string | null;
  city: string | null; course_title: string; course_slug: string;
  motivation: string | null; status: string; created_at: string;
};

export const Route = createFileRoute("/_authenticated/admin/registrations")({
  component: RegistrationsPage,
});

function RegistrationsPage() {
  const [rows, setRows] = useState<Reg[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("course_registrations")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setRows((data as Reg[]) ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Course registrations</h1>
      <p className="mt-2 text-muted-foreground">{rows.length} registration{rows.length === 1 ? "" : "s"}</p>
      {loading ? (
        <div className="mt-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{r.full_name}</div>
                    {r.city && <div className="text-xs text-muted-foreground">{r.city}</div>}
                  </td>
                  <td className="px-4 py-3">{r.course_title}</td>
                  <td className="px-4 py-3">
                    <div>{r.email}</div>
                    {r.phone && <div className="text-xs text-muted-foreground">{r.phone}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No registrations yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
