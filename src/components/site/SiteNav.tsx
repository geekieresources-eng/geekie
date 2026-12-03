import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ChevronDown, LayoutDashboard, LogIn } from "lucide-react";
import logo from "@/assets/geekie-logo.png.asset.json";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

type NavLeaf = { to: string; label: string; hash?: string };
type NavItem = { label: string; to?: string } | { label: string; children: NavLeaf[] };

const nav: NavItem[] = [
  { label: "Home", to: "/" },
  {
    label: "Platform",
    children: [
      { to: "/gportal", label: "GPortal Suite" },
      { to: "/schooldos", label: "SchoolDOS™" },
      { to: "/sstf", label: "SSTF® Framework" },
      { to: "/demo", label: "Book a Demo" },
    ],
  },
  {
    label: "Solutions",
    children: [
      { to: "/solutions", label: "All Solutions" },
      { to: "/edtech", label: "EdTech Services" },
      { to: "/research", label: "Academic Research" },
      { to: "/consultancy", label: "Consultancy Services" },
    ],
  },
  {
    label: "Institute",
    children: [
      { to: "/gssi", label: "GPortal Smart School Institute" },
      { to: "/academy", label: "Academy Courses" },
      { to: "/future-of-african-education", label: "The Future of African Education" },
    ],
  },
  { label: "Revolution", to: "/smart-school-revolution" },
  {
    label: "Company",
    children: [
      { to: "/about", label: "About Us" },
      { to: "/founder", label: "Founder" },
      { to: "/leadership", label: "Leadership Team" },
      { to: "/careers", label: "Careers" },
      { to: "/blog", label: "AI Research Blog" },
      { to: "/testimonials", label: "Testimonials" },
      { to: "/gallery", label: "Gallery" },
      { to: "/faq", label: "FAQ" },
    ],
  },
  { label: "Contact", to: "/contact" },
];


export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { user, isAdmin } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // Close the menu whenever the page changes
  useEffect(() => { setOpen(false); setOpenGroup(null); }, [pathname]);

  // Lock background scroll + close on Escape while the phone menu is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => headerRef.current?.querySelector<HTMLAnchorElement>('#mobile-menu a')?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); return; }
      if (e.key !== "Tab") return;
      const controls = Array.from(headerRef.current?.querySelectorAll<HTMLElement>('a, button:not([disabled])') ?? []).filter(el => el.getClientRects().length > 0);
      const first = controls[0], last = controls.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(frame); document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); triggerRef.current?.focus(); };
  }, [open]);

  return (
    <header ref={headerRef} className="sticky top-0 z-70 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-x grid grid-cols-[minmax(0,1fr)_auto] h-16 items-center gap-3 lg:flex lg:justify-between">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <img src={logo.url} alt="Geekie I-Solutions" width={36} height={36} className="h-9 w-9 object-contain" />
          <div className="min-w-0 leading-tight">
            <div className="font-display text-[15px] font-bold truncate">Geekie I-Solutions</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Empowering Minds</div>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
          {nav.map((item) => {
            if ("to" in item && item.to) {
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="px-3 py-2 text-sm font-medium text-foreground/75 hover:text-foreground transition-colors rounded-md"
                  activeProps={{ className: "text-foreground" }}
                >
                  {item.label}
                </Link>
              );
            }
            const children = (item as { children: NavLeaf[] }).children;
            return (
              <div key={item.label} className="relative group">
                <Button variant="ghost"
                  type="button"
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-foreground/75 hover:text-foreground transition-colors rounded-md"
                >
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
                </Button>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all absolute top-full left-0 pt-2 min-w-[220px]">
                  <div className="rounded-xl border border-border bg-popover shadow-card overflow-hidden p-1.5">
                    {children.map((c) => (
                      <Link
                        key={c.to + c.label}
                        to={c.to}
                        className="block px-3 py-2 text-sm rounded-md hover:bg-muted text-foreground/80 hover:text-foreground"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {user ? (
            <Link to={isAdmin ? "/admin" : "/staff-bank-details"} className="btn-ghost-light text-xs" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
              <LayoutDashboard className="h-3.5 w-3.5" /> {isAdmin ? "Admin" : "My bank details"}
            </Link>
          ) : (
            <Link to="/auth" className="btn-ghost-light text-xs" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
              <LogIn className="h-3.5 w-3.5" /> Sign in
            </Link>
          )}
          <Link to="/demo" className="btn-accent text-xs">Book a Demo</Link>
        </div>

        <Button ref={triggerRef} variant="ghost" size="icon"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="lg:hidden grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-muted active:bg-muted"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="lg:hidden absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-border bg-background"
        >
          <nav aria-label="Mobile" className="container-x py-3 flex flex-col">
            {nav.map((item) => {
              if ("to" in item && item.to) {
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="flex min-h-12 items-center border-b border-border/60 text-base font-medium text-foreground/90 active:bg-muted"
                    activeProps={{ className: "text-[color:var(--deep)] font-semibold" }}
                    activeOptions={{ exact: true }}
                  >
                    {item.label}
                  </Link>
                );
              }
              const children = (item as { children: NavLeaf[] }).children;
              const isOpen = openGroup === item.label;
              return (
                <div key={item.label} className="border-b border-border/60">
                  <Button variant="ghost"
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenGroup(isOpen ? null : item.label)}
                    className="w-full flex min-h-12 h-auto px-0 items-center justify-between text-base font-medium text-foreground/90"
                  >
                    {item.label}
                    <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </Button>
                  {isOpen && (
                    <div className="mb-2 flex flex-col rounded-xl bg-muted/50 p-1">
                      {children.map((c) => (
                        <Link
                          key={c.to + c.label}
                          to={c.to}
                          onClick={() => setOpen(false)}
                          className="flex min-h-11 items-center rounded-lg px-3 text-[15px] text-foreground/80 active:bg-muted"
                          activeProps={{ className: "text-[color:var(--deep)] font-semibold" }}
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="mt-5 grid grid-cols-2 gap-3 pb-8">
              <Link to={user ? isAdmin ? "/admin" : "/staff-bank-details" : "/auth"} onClick={() => setOpen(false)} className="btn-ghost-light justify-center min-h-12" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
                {user ? <><LayoutDashboard className="h-4 w-4" /> {isAdmin ? "Admin" : "My bank details"}</> : <><LogIn className="h-4 w-4" /> Sign in</>}
              </Link>
              <Link to="/demo" onClick={() => setOpen(false)} className="btn-accent justify-center min-h-12">
                Book a Demo
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
