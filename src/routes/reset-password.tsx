import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Eye, EyeOff, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — Geekie I-Solutions" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Supabase parses the recovery hash and fires PASSWORD_RECOVERY
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(error.message);
    setDone(true);
    setTimeout(() => navigate({ to: "/auth" }), 2500);
  };

  return (
    <SiteLayout>
      <PageHeader eyebrow="Account" title="Set a new password" description="Choose a strong password you haven't used before." />
      <section className="container-x pb-20">
        <div className="max-w-md mx-auto rounded-2xl border border-border bg-card p-8 shadow-card">
          {done ? (
            <div className="text-center py-6">
              <CheckCircle2 className="h-10 w-10 mx-auto text-[color:var(--ember)]" />
              <h3 className="mt-3 font-display text-lg font-semibold">Password updated</h3>
              <p className="mt-2 text-sm text-muted-foreground">Redirecting you to sign in…</p>
            </div>
          ) : !ready ? (
            <div className="text-center py-6">
              <Loader2 className="h-6 w-6 mx-auto animate-spin text-muted-foreground" />
              <p className="mt-3 text-sm text-muted-foreground">Validating your reset link…</p>
              <p className="mt-4 text-xs text-muted-foreground">
                If nothing happens, request a new link from <Link to="/auth" className="text-[color:var(--deep)] font-medium">Sign in → Forgot password</Link>.
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              <PasswordField value={password} onChange={setPassword} show={showPw} onToggle={() => setShowPw((v) => !v)} placeholder="New password" />
              <PasswordField value={confirm} onChange={setConfirm} show={showPw} onToggle={() => setShowPw((v) => !v)} placeholder="Confirm new password" />
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button disabled={loading} className="btn-primary w-full justify-center">
                {loading && <Loader2 className="h-4 w-4 animate-spin" />} Update password
              </button>
            </form>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}

function PasswordField({
  value, onChange, show, onToggle, placeholder,
}: { value: string; onChange: (v: string) => void; show: boolean; onToggle: () => void; placeholder: string }) {
  return (
    <div className="relative">
      <input
        required
        minLength={8}
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-border bg-background px-4 py-2.5 pr-11"
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 px-3 flex items-center text-muted-foreground hover:text-foreground"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}
