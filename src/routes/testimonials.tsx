import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { Quote, Star } from "lucide-react";

export const Route = createFileRoute("/testimonials")({
  head: () => ({
    meta: [
      { title: "Testimonials — Geekie I-Solutions" },
      { name: "description", content: "What students, clients, partners, and organizations say about working with Geekie I-Solutions." },
      { property: "og:title", content: "Testimonials — Geekie I-Solutions" },
      { property: "og:description", content: "Stories from students, clients, partners, and organizations." },
      { property: "og:url", content: "/testimonials" },
    ],
    links: [{ rel: "canonical", href: "/testimonials" }],
  }),
  component: TestimonialsPage,
});

type Group = "Students" | "Clients" | "Partners" | "Organizations";

const testimonials: { group: Group; name: string; role: string; quote: string }[] = [
  { group: "Students", name: "Chinaza O.", role: "Data Science Graduate", quote: "The hands-on projects rewired how I think about data. I landed my first analytics role two months after graduating." },
  { group: "Students", name: "Ibrahim M.", role: "Software Engineering Track", quote: "Mentors who actually ship code. The curriculum is brutal in the best way — I'm now a junior engineer at a fintech." },
  { group: "Students", name: "Grace E.", role: "AI Prompt Engineering", quote: "Geekie made AI feel like a tool I own, not magic. The capstone project is now part of my portfolio." },
  { group: "Clients", name: "Dr. Onyema U.", role: "Director, Education NGO", quote: "Our learning portal scaled from 200 to 14,000 students without a single outage. Their team is a delight to work with." },
  { group: "Clients", name: "Mrs. Adaeze K.", role: "COO, Healthcare Group", quote: "SmartPractice Pro cut our admin time in half. Implementation was on-time, on-scope, and exceptionally well-supported." },
  { group: "Partners", name: "TechHub Lagos", role: "Innovation Partner", quote: "A reliable engineering and training partner across multiple state-level digital skills programmes." },
  { group: "Partners", name: "EduConnect Africa", role: "Curriculum Partner", quote: "Their EdTech stack made our cross-border programme actually work. Pragmatic, principled, and fast." },
  { group: "Organizations", name: "Ebonyi State Ministry of Education", role: "Government Stakeholder", quote: "Geekie I-Solutions trained thousands of our teachers and students. The impact is visible across the state." },
  { group: "Organizations", name: "National Youth Service Corps Cohort", role: "Public Sector Programme", quote: "Outstanding facilitation, current curriculum, and graduate-ready outcomes. We'd partner again without hesitation." },
];

const groups: Group[] = ["Students", "Clients", "Partners", "Organizations"];

function TestimonialsPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Testimonials"
        title={<>Voices from <span className="text-gradient">people we work with</span>.</>}
        description="Students, clients, partners, and organizations across Nigeria and beyond share their stories of working with Geekie I-Solutions."
      />

      <section className="container-x py-20 space-y-16">
        {groups.map((g) => (
          <div key={g}>
            <div className="flex items-end justify-between mb-6">
              <h2 className="font-display text-2xl md:text-3xl font-bold">{g}</h2>
              <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-semibold">
                {testimonials.filter((t) => t.group === g).length} stories
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {testimonials.filter((t) => t.group === g).map((t, i) => (
                <figure key={i} className="rounded-2xl border border-border bg-card p-7 shadow-card flex flex-col">
                  <Quote className="h-7 w-7 text-[color:var(--sky-bright)]" />
                  <blockquote className="mt-4 text-foreground/85 leading-relaxed">"{t.quote}"</blockquote>
                  <div className="mt-5 flex gap-0.5">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} className="h-4 w-4 fill-[color:var(--ember)] text-[color:var(--ember)]" />
                    ))}
                  </div>
                  <figcaption className="mt-4 pt-4 border-t border-border">
                    <div className="font-display font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="container-x pb-24">
        <div className="rounded-3xl border border-border bg-muted/40 p-10 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold">Worked with us? We'd love your story.</h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">Send a short note about your experience and we'll feature it here with your permission.</p>
          <Link to="/contact" className="btn-primary mt-6 inline-flex">Share your testimonial</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
