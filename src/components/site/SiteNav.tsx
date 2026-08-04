import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, ChevronDown, LayoutDashboard, LogIn } from "lucide-react";
import logo from "@/assets/geekie-logo.png.asset.json";
import { useAuth } from "@/hooks/use-auth";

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
    label: "Leadership",
    children: [
      { to: "/founder", label: "Founder" },
      // { to: "/leadership", label: "Leadership Team" }, // hidden by request
    ],
  },
  {
    label: "Company",
    children: [
      { to: "/about", label: "About Us" },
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
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logo.url} alt="Geekie I-Solutions" width={36} height={36} className="h-9 w-9 object-contain" />
          <div className="leading-tight">
            <div className="font-display text-[15px] font-bold tracking-tight">Geekie I-Solutions</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Empowering Minds</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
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
                <button
                  type="button"
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-foreground/75 hover:text-foreground transition-colors rounded-md"
                >
                  {item.label}
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
                </button>
                <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all absolute top-full left-0 pt-2 min-w-[220px]">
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
            <Link to="/admin" className="btn-ghost-light text-xs" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
              <LayoutDashboard className="h-3.5 w-3.5" /> Admin
            </Link>
          ) : (
            <Link to="/auth" className="btn-ghost-light text-xs" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
              <LogIn className="h-3.5 w-3.5" /> Sign in
            </Link>
          )}
          <Link to="/demo" className="btn-accent text-xs">Book a Demo</Link>
        </div>

        <button
          aria-label="Toggle menu"
          className="lg:hidden p-2 rounded-md hover:bg-muted"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-border bg-background">
          <div className="container-x py-4 flex flex-col gap-1">
            {nav.map((item) => {
              if ("to" in item && item.to) {
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="py-2 text-sm font-medium text-foreground/85"
                  >
                    {item.label}
                  </Link>
                );
              }
              const children = (item as { children: NavLeaf[] }).children;
              const isOpen = openGroup === item.label;
              return (
                <div key={item.label} className="border-b border-border/60 last:border-0">
                  <button
                    type="button"
                    onClick={() => setOpenGroup(isOpen ? null : item.label)}
                    className="w-full flex items-center justify-between py-2 text-sm font-medium text-foreground/85"
                  >
                    {item.label}
                    <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="pl-3 pb-2 flex flex-col gap-1">
                      {children.map((c) => (
                        <Link
                          key={c.to + c.label}
                          to={c.to}
                          onClick={() => setOpen(false)}
                          className="py-1.5 text-sm text-foreground/70"
                        >
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <Link to="/demo" onClick={() => setOpen(false)} className="btn-accent mt-3 self-start text-xs">
              Book a Demo
            </Link>

          </div>
        </div>
      )}
    </header>
  );
}
