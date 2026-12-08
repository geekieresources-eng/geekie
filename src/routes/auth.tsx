import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Eye, EyeOff, CheckCircle2 } from "lucide-react";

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

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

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
        setSent(true);
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        navigate({ to: "/admin" });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setSent(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const heading = mode === "signup"
    ? "Create your account"
    : mode === "forgot"
    ? "Reset your password"
    : <>Sign in to <span className="text-gradient">Geekie</span></>;

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Account"
        title={<>{heading}</>}
        description={mode === "forgot" ? "We'll email you a secure link to set a new password." : "Access your dashboard, registrations, and admin tools."}
      />
      <section className="container-x pb-20">
        <div className="max-w-md mx-auto rounded-2xl border border-border bg-card p-8 shadow-card">
          {sent ? (
            <div className="text-center py-6">
              <CheckCircle2 className="h-10 w-10 mx-auto text-[color:var(--ember)]" />
              <h3 className="mt-3 font-display text-lg font-semibold">Check your inbox</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {mode === "signup" ? "Confirm your email using the link sent to " : "If an account exists for "} <span className="font-medium">{email}</span>{mode === "signup" ? ". Confirming your email does not grant administrator access." : ", a secure password-reset link is on its way."}
              </p>
              <button onClick={() => { setMode("signin"); setSent(false); }} className="btn-primary mt-6 mx-auto">
                Back to sign in
              </button>
            </div>
          ) : (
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
              {mode !== "forgot" && (
                <div className="relative">
                  <input
                    required
                    type={showPw ? "text" : "password"}
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 8 characters)"
                    className="w-full rounded-lg border border-border bg-background px-4 py-2.5 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground hover:text-foreground"
                  >
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              )}
              {mode === "signin" && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => { setMode("forgot"); setError(null); }}
                    className="text-xs text-[color:var(--deep)] font-medium hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button disabled={loading} className="btn-primary w-full justify-center">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}
              </button>
            </form>
          )}
          {!sent && (
            <div className="mt-4 text-sm text-muted-foreground text-center">
              {mode === "signup" && (
                <>Already have an account?{" "}
                  <button onClick={() => setMode("signin")} className="text-[color:var(--deep)] font-medium">Sign in</button>
                </>
              )}
              {mode === "signin" && (
                <>New to Geekie?{" "}
                  <button onClick={() => setMode("signup")} className="text-[color:var(--deep)] font-medium">Create an account</button>
                </>
              )}
              {mode === "forgot" && (
                <button onClick={() => setMode("signin")} className="text-[color:var(--deep)] font-medium">← Back to sign in</button>
              )}
            </div>
          )}
          <div className="mt-6 text-xs text-center text-muted-foreground">
            <Link to="/">← Back to site</Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
