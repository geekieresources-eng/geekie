import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { BookOpen, FileText, PenTool, LineChart, Layers, GraduationCap, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "Academic Research Services — Geekie I-Solutions" },
      { name: "description", content: "Professional academic research support: journal publications, conference papers, data analysis, thesis, and project development." },
      { property: "og:title", content: "Academic Research Services — Geekie I-Solutions" },
      { property: "og:description", content: "Advanced methodologies and analytics for researchers, students, and institutions." },
      { property: "og:url", content: "/research" },
    ],
    links: [{ rel: "canonical", href: "/research" }],
  }),
  component: ResearchPage,
});

const services = [
  { icon: BookOpen, title: "Journal Publications", desc: "Manuscript preparation, journal selection, peer-review support, and revisions for indexed publications." },
  { icon: FileText, title: "Conference Papers", desc: "Abstracts, full papers, posters, and presentation decks for international conferences." },
  { icon: PenTool, title: "Research Writing", desc: "Proposals, literature reviews, methodologies, and academic editing in your discipline." },
  { icon: LineChart, title: "Data Analysis", desc: "Quantitative & qualitative analysis with SPSS, R, Python, NVivo, and modern ML toolchains." },
  { icon: Layers, title: "Project Development", desc: "Capstone, final-year, and research project design — from concept to deployment." },
  { icon: GraduationCap, title: "Thesis Support", desc: "End-to-end thesis and dissertation support: structure, analysis, formatting, and defense prep." },
];

function ResearchPage() {
  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Academic Research"
        title={<>Rigorous research, <span className="text-gradient">delivered with discipline</span>.</>}
        description="Professional research support using advanced methodologies and analytics — for individual researchers, faculty, and institutions."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className="btn-accent">Discuss your project</Link>
          <a href="mailto:geekiesolutions@gmail.com?subject=Research%20Brief" className="btn-ghost-light">Send a brief</a>
        </div>
      </PageHeader>

      <section className="container-x py-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-2xl border border-border bg-card p-7 shadow-card">
            <div className="h-12 w-12 rounded-xl grid place-items-center bg-gradient-to-br from-[color:var(--sky-bright)] to-[color:var(--deep)] text-white">
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      <section className="container-x pb-24">
        <div className="rounded-3xl border border-border bg-muted/40 p-10 grid lg:grid-cols-[1.4fr_1fr] gap-6 items-center">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold">Our research methodology</h2>
            <p className="mt-3 text-muted-foreground text-lg">Every engagement follows a structured pipeline: scoping → literature review → methodology → data collection → analysis → write-up → review. You stay in control at every milestone.</p>
          </div>
          <Link to="/contact" className="btn-primary self-start">Start a research engagement <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </SiteLayout>
  );
}
