import { useEffect, useState } from "react";
import { INNOVATION_SECTION_KEY, trackSectionEvent } from "@/lib/track";

const LINKS = [
  { id: "edtech-platform", label: "The EdTech Platform" },
  { id: "global-innovation", label: "Global Technology Innovation" },
  { id: "technology-ecosystem", label: "Technology Ecosystem" },
];

export function SectionScrollspy() {
  const [active, setActive] = useState<string>(LINKS[0]!.id);

  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (sections.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const jump = (id: string, label: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActive(id);
    if (id === INNOVATION_SECTION_KEY) {
      trackSectionEvent({ section: INNOVATION_SECTION_KEY, eventType: "scrollspy_jump", label });
    }
  };

  return (
    <nav
      aria-label="Section navigation"
      className="sticky top-16 z-30 border-y border-border bg-background/85 backdrop-blur-md"
    >
      <div className="container-x flex gap-2 overflow-x-auto py-3">
        {LINKS.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => jump(l.id, l.label)}
            aria-current={active === l.id ? "true" : undefined}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
              active === l.id
                ? "border-[color:var(--sky-bright)] bg-[color:var(--deep)] text-white shadow-card"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
