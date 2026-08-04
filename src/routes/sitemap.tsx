import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";

export const Route = createFileRoute("/sitemap")({
  head: () => ({
    meta: [
      { title: "Sitemap — Geekie I-Solutions" },
      { name: "description", content: "Browse all pages on the Geekie I-Solutions website." },
      { property: "og:title", content: "Sitemap — Geekie I-Solutions" },
      { property: "og:url", content: "/sitemap" },
    ],
    links: [{ rel: "canonical", href: "/sitemap" }],
  }),
  component: SitemapPage,
});

const groups = [
  { t: "Platform", l: [["/gportal", "GPortal Suite"], ["/schooldos", "SchoolDOS™"], ["/sstf", "SSTF® Framework"], ["/demo", "Book a Demo"]] },
  { t: "Company", l: [["/", "Home"], ["/about", "About Us"], ["/founder", "Founder"], ["/careers", "Careers"], ["/testimonials", "Testimonials"], ["/gallery", "Gallery"], ["/contact", "Contact"]] },
  { t: "Solutions", l: [["/solutions", "Solutions Overview"], ["/edtech", "EdTech Services"], ["/research", "Academic Research"], ["/consultancy", "Consultancy Services"]] },
  { t: "Institute & Research", l: [["/gssi", "GPortal Smart School Institute"], ["/academy", "Tech Skills Academy"], ["/future-of-african-education", "The Future of African Education"], ["/smart-school-revolution", "Smart School Revolution"], ["/blog", "AI Research Blog"]] },
  { t: "Legal", l: [["/privacy", "Privacy Policy"], ["/terms", "Terms & Conditions"], ["/cookies", "Cookie Policy"], ["/faq", "FAQ"]] },
] as const;


function SitemapPage() {
  return (
    <SiteLayout>
      <PageHeader eyebrow="Sitemap" title="All pages, one place." description="Every public page on geekie-i-solutions.com." />
      <section className="container-x py-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {groups.map((g) => (
          <div key={g.t}>
            <h2 className="font-display text-xl font-bold mb-3">{g.t}</h2>
            <ul className="space-y-2">
              {g.l.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="text-[color:var(--deep)] hover:underline">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}
