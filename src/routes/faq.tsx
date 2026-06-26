import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — Geekie I-Solutions" },
      { name: "description", content: "Frequently asked questions about training, software services, consultancy, AI services, registration, payments, and support." },
      { property: "og:title", content: "Frequently Asked Questions — Geekie I-Solutions" },
      { property: "og:url", content: "/faq" },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  }),
  component: FAQPage,
});

const FAQS = [
  { q: "What does Geekie I-Solutions do?", a: "We build software, deliver AI and data solutions, provide cybersecurity and consultancy, and train people in future-ready tech skills." },
  { q: "How do I register for a course?", a: "Visit our Academy page, choose a course, and click Register. This opens an email to geekiesolutions@gmail.com with a registration template." },
  { q: "How do I request a custom software project?", a: "Use our Contact page or email geekiesolutions@gmail.com with a brief description of your problem, timeline, and budget range." },
  { q: "Are your certifications recognised?", a: "Our curricula align with leading global providers including Microsoft, IBM, Cisco, Meta, CompTIA, Coursera, and Udemy." },
  { q: "Do you offer corporate / group training?", a: "Yes. We design custom corporate cohorts for banks, schools, government agencies, and tech teams." },
  { q: "What payment methods do you accept?", a: "Bank transfer and supported online payment providers. Specific details are provided at registration." },
  { q: "Do you offer refunds?", a: "Refunds are considered case-by-case according to the policy of the specific course or service agreement." },
  { q: "How do I get technical support?", a: "Email geekiesolutions@gmail.com or use the contact form on our website." },
];

function FAQPage() {
  return (
    <SiteLayout>
      <PageHeader eyebrow="FAQ" title="Frequently Asked Questions" description="Quick answers about training, services, registration, and support." />
      <section className="container-x py-16 max-w-3xl">
        <div className="divide-y divide-border border border-border rounded-2xl bg-card shadow-card">
          {FAQS.map((f) => (
            <details key={f.q} className="group p-6">
              <summary className="cursor-pointer list-none font-display text-lg font-semibold flex justify-between items-center gap-4">
                {f.q}
                <span className="text-[color:var(--ember)] text-2xl leading-none group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-3 text-muted-foreground leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
