import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { PageHeader } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { GraduationCap, Hammer, Briefcase, Mic, Cpu, Camera, Loader2 } from "lucide-react";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Geekie I-Solutions" },
      { name: "description", content: "Moments from training events, workshops, projects, conferences, and technology activities." },
      { property: "og:title", content: "Gallery — Geekie I-Solutions" },
      { property: "og:description", content: "Snapshots from across our programmes and partnerships." },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  component: GalleryPage,
});

type Category = "All" | "Training Events" | "Workshops" | "Projects" | "Conferences" | "Technology Activities";

const categoryIcon: Record<Exclude<Category, "All">, typeof GraduationCap> = {
  "Training Events": GraduationCap,
  Workshops: Hammer,
  Projects: Briefcase,
  Conferences: Mic,
  "Technology Activities": Cpu,
};

const items: { title: string; category: Exclude<Category, "All">; caption: string }[] = [
  { title: "Software Engineering Cohort '24", category: "Training Events", caption: "Six-month immersive cohort, Abakaliki campus." },
  { title: "AI Prompt Engineering Bootcamp", category: "Training Events", caption: "Practitioner-led intensive for early-career builders." },
  { title: "Data Science Saturday", category: "Training Events", caption: "Free monthly community programme." },
  { title: "Cybersecurity Hands-on Lab", category: "Workshops", caption: "SOC simulation and incident-response drills." },
  { title: "Design Sprint", category: "Workshops", caption: "Five-day product design workshop for SMEs." },
  { title: "Cloud Foundations", category: "Workshops", caption: "AWS & Azure fundamentals for engineers." },
  { title: "SmartPractice Pro Rollout", category: "Projects", caption: "Healthcare operations platform deployment." },
  { title: "EdTech Portal for State Schools", category: "Projects", caption: "Multi-campus learning portal go-live." },
  { title: "AI Analytics Dashboard", category: "Projects", caption: "Executive insights for a federal MDA." },
  { title: "Africa Tech Summit", category: "Conferences", caption: "Speaking on the future of African AI." },
  { title: "EduTech Nigeria Conference", category: "Conferences", caption: "Panel on digital learning at scale." },
  { title: "DevFest Abakaliki", category: "Conferences", caption: "Engineering community keynote." },
  { title: "Innovation Hackathon", category: "Technology Activities", caption: "48 hours, 12 teams, one mission." },
  { title: "Robotics Demo Day", category: "Technology Activities", caption: "Showcasing student-built prototypes." },
  { title: "AI Research Night", category: "Technology Activities", caption: "Open mic for research-in-progress." },
];

const gradients = [
  "linear-gradient(135deg, var(--sky-bright), var(--deep))",
  "linear-gradient(135deg, var(--ember), var(--sky-bright))",
  "linear-gradient(135deg, var(--deep), var(--ember))",
  "linear-gradient(135deg, var(--deep-2), var(--sky-bright))",
  "linear-gradient(135deg, var(--sky-bright), var(--ember))",
];

const categories: Category[] = ["All", "Training Events", "Workshops", "Projects", "Conferences", "Technology Activities"];

type DbItem = { id: string; title: string; description: string | null; image_url: string; category: string };

function GalleryPage() {
  const [active, setActive] = useState<Category>("All");
  const [query, setQuery] = useState("");
  const [dbItems, setDbItems] = useState<DbItem[] | null>(null);

  useEffect(() => {
    supabase
      .from("gallery_items")
      .select("id, title, description, image_url, category")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .then(({ data }) => setDbItems((data as DbItem[]) ?? []));
  }, []);

  const q = query.trim().toLowerCase();
  const matches = (title: string, desc: string | null | undefined, cat: string) =>
    !q ||
    title.toLowerCase().includes(q) ||
    (desc ?? "").toLowerCase().includes(q) ||
    cat.toLowerCase().includes(q);

  const visibleDb = dbItems ?? [];
  const visiblePlaceholders = (dbItems && dbItems.length > 0) ? [] : items;
  const filteredDb = visibleDb
    .filter((i) => active === "All" || i.category === active)
    .filter((i) => matches(i.title, i.description, i.category));
  const filteredPh = visiblePlaceholders
    .filter((i) => active === "All" || i.category === active)
    .filter((i) => matches(i.title, i.caption, i.category));

  return (
    <SiteLayout>
      <PageHeader
        eyebrow="Gallery"
        title={<>Moments that <span className="text-gradient">shape our work</span>.</>}
        description="A look across training events, workshops, projects, conferences, and technology activities."
      />

      <section className="container-x py-12">
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const isActive = active === c;
              return (
                <button
                  key={c}
                  onClick={() => setActive(c)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                    isActive
                      ? "bg-[color:var(--deep)] text-white border-[color:var(--deep)]"
                      : "bg-card text-foreground/80 border-border hover:border-[color:var(--sky-bright)]"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <div className="md:w-72">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search photos…"
              className="w-full rounded-full border border-border bg-card px-4 py-2 text-sm outline-none focus:border-[color:var(--sky-bright)]"
              aria-label="Search gallery"
            />
          </div>
        </div>


        {dbItems === null ? (
          <div className="mt-8 flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDb.map((item) => (
              <figure key={item.id} className="group rounded-2xl overflow-hidden border border-border bg-card shadow-card">
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  <img src={item.image_url} alt={item.title} className="h-full w-full object-cover group-hover:scale-105 transition" />
                </div>
                <figcaption className="p-5">
                  <div className="text-[10px] uppercase tracking-[0.16em] font-semibold text-[color:var(--ember)]">{item.category}</div>
                  <div className="mt-1 font-display text-lg font-semibold">{item.title}</div>
                  {item.description && <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>}
                </figcaption>
              </figure>
            ))}
            {filteredPh.map((item, idx) => {
              const Icon = categoryIcon[item.category];
              return (
                <figure key={item.title} className="group rounded-2xl overflow-hidden border border-border bg-card shadow-card">
                  <div
                    className="aspect-[4/3] relative grid place-items-center text-white"
                    style={{ backgroundImage: gradients[idx % gradients.length] }}
                  >
                    <div className="absolute inset-0 bg-black/15 group-hover:bg-black/0 transition-colors" />
                    <Icon className="relative h-14 w-14 opacity-90" />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur text-[10px] uppercase tracking-[0.16em] font-semibold flex items-center gap-1.5">
                      <Camera className="h-3 w-3" /> {item.category}
                    </div>
                  </div>
                  <figcaption className="p-5">
                    <div className="font-display text-lg font-semibold">{item.title}</div>
                    <p className="mt-1 text-sm text-muted-foreground">{item.caption}</p>
                  </figcaption>
                </figure>
              );
            })}
            {filteredDb.length === 0 && filteredPh.length === 0 && (
              <div className="col-span-full text-center py-16 text-muted-foreground text-sm">No photos in this category yet.</div>
            )}
          </div>
        )}
      </section>

      <section className="container-x pb-24">
        <div className="rounded-3xl border border-border bg-muted/40 p-10 text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold">Want to feature in the next gallery?</h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">Partner with us on training, events, or community programmes across Africa.</p>
          <Link to="/contact" className="btn-primary mt-6 inline-flex">Partner with us</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
