import { createFileRoute, Link, Outlet, redirect, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import logo from "@/assets/geekie-logo.png.asset.json";
import {
  LayoutDashboard, MessageSquare, GraduationCap, Briefcase, FileText,
  Quote, BookOpen, LogOut, ShieldAlert, Loader2, Image as ImageIcon, Sparkles,
  Library, BarChart3, Globe2, Bot, Wallet, Menu, X,
} from "lucide-react";


export const Route = createFileRoute("/_authenticated/admin")({
  // Stricter, server-side role check runs before any admin route renders.
  beforeLoad: async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) throw redirect({ to: "/auth" });
    const { data: role } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!role) throw redirect({ to: "/", search: { unauthorized: 1 } as never });
  },
  component: AdminLayout,
});

const nav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/finance", label: "Finance Workstation", icon: Wallet },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/registrations", label: "Course Registrations", icon: GraduationCap },
  { to: "/admin/applications", label: "Job Applications", icon: Briefcase },
  { to: "/admin/jobs", label: "Job Postings", icon: FileText },
  { to: "/admin/programmes", label: "Featured Programmes", icon: Sparkles },
  { to: "/admin/testimonials", label: "Testimonials", icon: Quote },

  { to: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { to: "/admin/blog", label: "Blog Posts", icon: BookOpen },
  { to: "/admin/publications", label: "Publications", icon: Library },
  { to: "/admin/innovation", label: "Global Innovation Section", icon: Globe2 },
  { to: "/admin/leads", label: "Demo Lead Analytics", icon: BarChart3 },
  { to: "/admin/feedback", label: "AI Feedback & Knowledge", icon: Bot },
];

function AdminLayout() {
  const { user, isAdmin, loading } = useAuth();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleSignOut = async () => {
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    router.navigate({ to: "/auth", replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Belt-and-braces client guard (route beforeLoad already enforced this)
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="max-w-md text-center rounded-2xl border border-border bg-card p-8 shadow-card">
          <ShieldAlert className="h-10 w-10 mx-auto text-[color:var(--ember)]" />
          <h1 className="mt-4 font-display text-2xl font-bold">Access restricted</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account ({user?.email}) does not have admin privileges.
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
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center px-5 py-4 border-b border-border">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <img src={logo.url} alt="" className="h-8 w-8" />
          <div className="leading-tight">
            <div className="font-display text-sm font-bold">Geekie Admin</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Company Workstation</div>
          </div>
        </Link>
        <Button variant="ghost" size="icon" className="lg:hidden h-11 w-11 shrink-0" aria-label={menuOpen?'Close workstation menu':'Open workstation menu'} aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={()=>setMenuOpen(v=>!v)}>{menuOpen?<X/>:<Menu/>}</Button>
        </div>
        <nav id="admin-navigation" aria-label="Company administration" className={`${menuOpen?'block':'hidden'} lg:block flex-1 p-3 space-y-1`}>
          {nav.map(({ to, label, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              onClick={()=>setMenuOpen(false)}
              activeOptions={{ exact }}
              className="flex min-h-11 items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground/75 hover:bg-muted hover:text-foreground transition"
              activeProps={{ className: "bg-[color:var(--sky)]/10 text-[color:var(--deep)] font-medium" }}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className={`${menuOpen?'block':'hidden'} lg:block p-3 border-t border-border`}>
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
      <main className="min-w-0 p-4 sm:p-6 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
}
