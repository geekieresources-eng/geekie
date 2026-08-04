import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { GPORTAL_MODULES } from "@/lib/gportal-modules";

const BASE_URL = "https://geekie.lovable.app";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/gportal", changefreq: "weekly", priority: "0.95" },
          ...GPORTAL_MODULES.map((m) => ({
            path: `/gportal/${m.slug}`,
            changefreq: "monthly" as const,
            priority: "0.8",
          })),
          { path: "/schooldos", changefreq: "monthly", priority: "0.9" },
          { path: "/sstf", changefreq: "monthly", priority: "0.9" },
          { path: "/gssi", changefreq: "monthly", priority: "0.85" },
          { path: "/smart-school-revolution", changefreq: "weekly", priority: "0.85" },
          { path: "/future-of-african-education", changefreq: "weekly", priority: "0.85" },
          { path: "/demo", changefreq: "monthly", priority: "0.9" },
          { path: "/about", changefreq: "monthly", priority: "0.8" },
          { path: "/founder", changefreq: "monthly", priority: "0.7" },
          { path: "/leadership", changefreq: "monthly", priority: "0.6" },
          { path: "/solutions", changefreq: "weekly", priority: "0.9" },
          { path: "/edtech", changefreq: "weekly", priority: "0.85" },
          { path: "/research", changefreq: "weekly", priority: "0.8" },
          { path: "/consultancy", changefreq: "weekly", priority: "0.8" },
          { path: "/academy", changefreq: "weekly", priority: "0.9" },
          { path: "/testimonials", changefreq: "weekly", priority: "0.6" },
          { path: "/gallery", changefreq: "weekly", priority: "0.6" },
          { path: "/careers", changefreq: "weekly", priority: "0.7" },
          { path: "/blog", changefreq: "weekly", priority: "0.85" },
          { path: "/contact", changefreq: "monthly", priority: "0.7" },
          { path: "/faq", changefreq: "monthly", priority: "0.5" },
          { path: "/privacy", changefreq: "yearly", priority: "0.3" },
          { path: "/terms", changefreq: "yearly", priority: "0.3" },
          { path: "/cookies", changefreq: "yearly", priority: "0.3" },
          { path: "/sitemap", changefreq: "monthly", priority: "0.3" },
        ];


        const urls = entries
          .map(
            (e) =>
              `  <url>\n    <loc>${BASE_URL}${e.path}</loc>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
          )
          .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
