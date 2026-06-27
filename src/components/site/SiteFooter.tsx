import { Link } from "@tanstack/react-router";
import { Mail, MapPin } from "lucide-react";
import logo from "@/assets/geekie-logo.png.asset.json";
import { SOCIAL_LINKS } from "@/lib/social";

const cols = [
  {
    title: "Company",
    links: [
      { to: "/about", label: "About Us" },
      { to: "/founder", label: "Founder" },
      { to: "/leadership", label: "Leadership" },
      { to: "/careers", label: "Careers" },
      { to: "/testimonials", label: "Testimonials" },
      { to: "/gallery", label: "Gallery" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { to: "/solutions", label: "Overview" },
      { to: "/edtech", label: "EdTech Services" },
      { to: "/research", label: "Academic Research" },
      { to: "/consultancy", label: "Consultancy Services" },
      { to: "/solutions", label: "Software Engineering", hash: "software" },
      { to: "/solutions", label: "Data Science & AI", hash: "ai" },
    ],
  },
  {
    title: "Academy",
    links: [
      { to: "/academy", label: "All Courses" },
      { to: "/academy", label: "Software Engineering", hash: "software-engineering" },
      { to: "/academy", label: "Data Science", hash: "data-science" },
      { to: "/academy", label: "Cybersecurity", hash: "cybersecurity" },
      { to: "/academy", label: "AI Prompt Engineering", hash: "ai-prompt-engineering" },
    ],
  },
  {
    title: "Legal",
    links: [
      { to: "/privacy", label: "Privacy Policy" },
      { to: "/terms", label: "Terms & Conditions" },
      { to: "/cookies", label: "Cookie Policy" },
      { to: "/faq", label: "FAQ" },
      { to: "/sitemap", label: "Sitemap" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="surface-deep mt-24">
      <div className="container-x py-16 grid gap-12 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logo.url} alt="Geekie I-Solutions" width={42} height={42} className="h-10 w-10 object-contain" />
            <div className="leading-tight">
              <div className="font-display text-base font-bold text-white">Geekie I-Solutions</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/60">Limited</div>
            </div>
          </Link>
          <p className="mt-5 text-sm text-white/70 max-w-sm">
            A global technology innovation company building intelligent software, training future-ready talent, and driving Africa's digital transformation.
          </p>
          <div className="mt-6 space-y-2 text-sm text-white/70">
            <div className="flex items-start gap-2"><MapPin className="h-4 w-4 mt-0.5 text-[var(--sky-bright)]" /> No 23 Ezza Road, Opp WDC, Abakaliki, Ebonyi State, Nigeria</div>
            <a href="mailto:geekiesolutions@gmail.com" className="flex items-center gap-2 hover:text-white">
              <Mail className="h-4 w-4 text-[var(--sky-bright)]" /> geekiesolutions@gmail.com
            </a>
          </div>
          <div className="mt-6 flex gap-3">
            {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                className="h-9 w-9 rounded-full grid place-items-center border border-white/15 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {cols.map((col) => (
          <div key={col.title}>
            <div className="text-xs uppercase tracking-[0.18em] text-[var(--sky-bright)] font-semibold mb-4">{col.title}</div>
            <ul className="space-y-2.5">
              {col.links.map((l, i) => (
                <li key={i}>
                  <Link
                    to={l.to}
                    hash={"hash" in l ? l.hash : undefined}
                    className="text-sm text-white/70 hover:text-white transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-x py-5 flex flex-col sm:flex-row justify-between gap-2 text-xs text-white/55">
          <div>© {new Date().getFullYear()} Geekie I-Solutions Limited. All rights reserved.</div>
          <div>Empowering Minds, Driving Innovations.</div>
        </div>
      </div>
    </footer>
  );
}
