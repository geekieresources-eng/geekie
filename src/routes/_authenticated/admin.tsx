import { createFileRoute, Link, Outlet, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import logo from "@/assets/geekie-logo.png.asset.json";
import {
  LayoutDashboard, MessageSquare, GraduationCap, Briefcase, FileText,
  Quote, BookOpen, LogOut, ShieldAlert, Loader2,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/registrations", label: "Course Registrations", icon: GraduationCap },
  { to: "/admin/applications", label: "Job Applications", icon: Briefcase },
  { to: "/admin/jobs", label: "Job Postings", icon: FileText },
  { to: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { to: "/admin/blog", label: "Blog Posts", icon: BookOpen },
];

function AdminLayout() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  // Wait for role check
  const [roleChecked, setRoleChecked] = useState(false);
  useEffect(() => {
    if (!loading && user) {
      // small delay for the role query in useAuth
      const t = setTimeout(() => setRoleChecked(true), 400);
      return () => clearTimeout(t);
    }
  }, [loading, user]);

  const handleSignOut = async () => {
    setSigningOut(true);
    await supabase.auth.signOut();
    router.navigate({ to: "/auth", replace: true });
  };

  if (loading || !roleChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="max-w-md text-center rounded-2xl border border-border bg-card p-8 shadow-card">
          <ShieldAlert className="h-10 w-10 mx-auto text-[color:var(--ember)]" />
          <h1 className="mt-4 font-display text-2xl font-bold">Access restricted</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account ({user?.email}) does not have admin privileges. Please contact a Geekie administrator to be granted the admin role.
          </p>
          <button onClick={handleSignOut} className="btn-primary mt-6 mx-auto">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[260px_1fr] bg-muted/30">
      <aside className="border-r border-border bg-card flex flex-col">
        <Link to="/" className="flex items-center gap-2.5 px-5 py-5 border-b border-border">
          <img src={logo.url} alt="" className="h-8 w-8" />
          <div className="leading-tight">
            <div className="font-display text-sm font-bold">Geekie Admin</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">CMS Console</div>
          </div>
        </Link>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map(({ to, label, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground/75 hover:bg-muted hover:text-foreground transition"
              activeProps={{ className: "bg-[color:var(--sky)]/10 text-[color:var(--deep)] font-medium" }}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <div className="px-3 py-2 text-xs text-muted-foreground truncate">{user?.email}</div>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-foreground/75 hover:bg-muted"
          >
            {signingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            Sign out
          </button>
        </div>
      </aside>
      <main className="p-6 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
}
