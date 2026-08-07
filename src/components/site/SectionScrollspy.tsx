import { useEffect, useRef, useState } from "react";
import { INNOVATION_SECTION_KEY, trackSectionEvent } from "@/lib/track";

const LINKS = [
  { id: "edtech-platform", label: "The EdTech Platform" },
  { id: "global-innovation", label: "Global Technology Innovation" },
  { id: "technology-ecosystem", label: "Technology Ecosystem" },
];

export function SectionScrollspy() {
  const [active, setActive] = useState<string>(LINKS[0]!.id);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);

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
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    // Move keyboard focus to the target section so screen readers follow along.
    if (el) {
      el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
    setActive(id);
    if (id === INNOVATION_SECTION_KEY) {
      trackSectionEvent({ section: INNOVATION_SECTION_KEY, eventType: "scrollspy_jump", label });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const last = LINKS.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next !== null) {
      e.preventDefault();
      btnRefs.current[next]?.focus();
    }
  };

  return (
    <nav
      aria-label="Jump to home page section"
      className="sticky top-16 z-30 border-y border-border bg-background/85 backdrop-blur-md"
    >
      <div
        role="tablist"
        aria-label="Home page sections"
        className="container-x flex flex-wrap justify-center gap-2 py-3 max-md:flex-nowrap max-md:justify-start max-md:overflow-x-auto"
      >
        {LINKS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            role="tab"
            ref={(el) => {
              btnRefs.current[i] = el;
            }}
            onClick={() => jump(l.id, l.label)}
            onKeyDown={(e) => onKeyDown(e, i)}
            aria-selected={active === l.id}
            aria-current={active === l.id ? "true" : undefined}
            aria-controls={l.id}
            tabIndex={active === l.id ? 0 : -1}
            className={`shrink-0 min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--sky-bright)] focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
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
