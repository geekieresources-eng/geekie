import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Geekie I-Solutions" },
      { name: "description", content: "Sign in or create an account to access Geekie I-Solutions." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      }
      navigate({ to: "/admin" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Account"
        title={<>{mode === "signup" ? "Create your account" : <>Sign in to <span className="text-gradient">Geekie</span></>}</>}
        description="Access your dashboard, registrations, and admin tools."
      />
      <section className="container-x pb-20">
        <div className="max-w-md mx-auto rounded-2xl border border-border bg-card p-8 shadow-card">
          <form onSubmit={onSubmit} className="space-y-4">
            {mode === "signup" && (
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-lg border border-border bg-background px-4 py-2.5"
              />
            )}
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-lg border border-border bg-background px-4 py-2.5"
            />
            <input
              required
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              className="w-full rounded-lg border border-border bg-background px-4 py-2.5"
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <button disabled={loading} className="btn-primary w-full justify-center">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signup" ? "Create account" : "Sign in"}
            </button>
          </form>
          <div className="mt-4 text-sm text-muted-foreground text-center">
            {mode === "signup" ? (
              <>Already have an account?{" "}
                <button onClick={() => setMode("signin")} className="text-[color:var(--deep)] font-medium">Sign in</button>
              </>
            ) : (
              <>New to Geekie?{" "}
                <button onClick={() => setMode("signup")} className="text-[color:var(--deep)] font-medium">Create an account</button>
              </>
            )}
          </div>
          <div className="mt-6 text-xs text-center text-muted-foreground">
            <Link to="/">← Back to site</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
