import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Globe2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { GPORTAL_MODULES } from "@/lib/gportal-modules";
import { INNOVATION_SECTION_KEY, ctaTypeFor, trackSectionEvent } from "@/lib/track";

import innovationBg from "@/assets/innovation-bg.jpg";

export type InnovationSlot = "after-gportal" | "before-ecosystem" | "after-ecosystem";

export type SectionRow = {
  placement: string;
  eyebrow: string;
  heading: string;
  heading_highlight: string;
  body: string;
  background_image_url: string | null;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;
};

export type Milestone = {
  id: string;
  year: string;
  title: string;
  detail: string;
  module_slug: string | null;
};

const FALLBACK: SectionRow = {
  placement: "before-ecosystem",
  eyebrow: "Global Technology Innovation",
  heading: "Empowering Minds,",
  heading_highlight: "Driving Innovations",
  body:
    "Beyond the classroom, Geekie I-Solutions is a global technology innovation company. We build intelligent software, develop future technology leaders, and transform organisations through AI, software engineering, data intelligence, cybersecurity and digital transformation — from Abakaliki to the world.",
  background_image_url: null,
  cta_primary_label: "Explore Solutions",
  cta_primary_href: "/solutions",
  cta_secondary_label: "Book a Demo",
  cta_secondary_href: "/demo",
};

function CtaLink({
  href,
  label,
  className,
  moduleSlug,
  interactive,
}: {
  href: string;
  label: string;
  className: string;
  moduleSlug?: string | null;
  interactive: boolean;
}) {
  const isInternal = href.startsWith("/");
  const ctaType = ctaTypeFor(href, label);
  const onClick = () => {
    if (!interactive) return;
    trackSectionEvent({
      section: INNOVATION_SECTION_KEY,
      eventType: ctaType === "demo" ? "demo_booking_click" : "cta_click",
      label: `${label} · ${ctaType}`,
      moduleSlug: moduleSlug ?? null,
    });
  };

  if (!interactive) {
    return (
      <span className={className} aria-disabled="true">
        {label} <ArrowRight className="h-4 w-4" />
      </span>
    );
  }

  if (isInternal) {
    const [pathname] = href.split("?");
    const attributed = pathname === "/demo" || pathname === "/contact" || pathname === "/consultancy";
    return (
      <Link
        to={pathname as never}
        {...(attributed
          ? { search: { source: INNOVATION_SECTION_KEY, cta: ctaType } as never }
          : {})}
        onClick={onClick}
        className={className}
      >
        {label} <ArrowRight className="h-4 w-4" />
      </Link>
    );
  }
  return (
    <a href={href} onClick={onClick} target="_blank" rel="noreferrer" className={className}>
      {label} <ArrowRight className="h-4 w-4" />
    </a>
  );
}

/**
 * Presentational section — used by the home page and by the admin live preview.
 */
export function InnovationSectionView({
  section,
  milestones,
  revealed = true,
  interactive = true,
  eager = false,
}: {
  section: SectionRow;
  milestones: Milestone[];
  revealed?: boolean;
  interactive?: boolean;
  eager?: boolean;
}) {
  const [active, setActive] = useState<string | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const moduleTitle = useMemo(() => {
    const map = new Map(GPORTAL_MODULES.map((m) => [m.slug, m.title]));
    return (slug: string | null) => (slug ? (map.get(slug) ?? null) : null);
  }, []);

  const bg = section.background_image_url || innovationBg;

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const last = milestones.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft") next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    }
    if (next !== null) {
      e.preventDefault();
      itemRefs.current[next]?.focus();
    }
  };

  return (
    <div className="relative overflow-hidden surface-deep">
      <img
        src={bg}
        alt=""
        aria-hidden="true"
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "low"}
        sizes="100vw"
        width={1920}
        height={1088}
        className="absolute inset-0 h-full w-full object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[color:var(--deep-2)] via-[color:var(--deep-2)]/85 to-transparent" />

      <div className="container-x relative py-24">
        <div className="max-w-2xl">
          <span
            className="eyebrow"
            style={{
              color: "var(--sky-bright)",
              background: "color-mix(in oklch, var(--sky-bright) 12%, transparent)",
              borderColor: "color-mix(in oklch, var(--sky-bright) 30%, transparent)",
            }}
          >
            <Globe2 className="h-3 w-3" aria-hidden="true" /> {section.eyebrow}
          </span>
          <h2 className="mt-5 font-display text-4xl md:text-5xl font-bold text-white">
            {section.heading} <span className="text-gradient">{section.heading_highlight}</span>
          </h2>
          <p className="mt-4 text-white/75 text-lg leading-relaxed">{section.body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <CtaLink
              href={section.cta_primary_href}
              label={section.cta_primary_label}
              className="btn-primary"
              interactive={interactive}
            />
            <CtaLink
              href={section.cta_secondary_href}
              label={section.cta_secondary_label}
              className="btn-accent"
              interactive={interactive}
            />
          </div>
        </div>

        {milestones.length > 0 && (
          <div className="mt-16">
            <h3
              id="innovation-timeline-label"
              className="text-xs uppercase tracking-[0.2em] text-white/55 font-semibold"
            >
              Innovation timeline
            </h3>

            <div className="relative mt-8">
              <div className="absolute left-0 right-0 top-[11px] h-px bg-white/15" aria-hidden="true" />
              <div
                aria-hidden="true"
                className="absolute left-0 top-[11px] h-px bg-gradient-to-r from-[color:var(--sky-bright)] to-[color:var(--ember)] transition-[width] duration-[1400ms] ease-out motion-reduce:transition-none"
                style={{ width: revealed ? "100%" : "0%" }}
              />

              <ol
                aria-labelledby="innovation-timeline-label"
                className="relative flex gap-5 overflow-x-auto pb-4 snap-x"
              >
                {milestones.map((ms, i) => {
                  const isActive = active === ms.id;
                  const mt = moduleTitle(ms.module_slug);
                  return (
                    <li
                      key={ms.id}
                      className="snap-start shrink-0 w-[16rem] transition-all duration-700 motion-reduce:transition-none"
                      style={{
                        opacity: revealed ? 1 : 0,
                        transform: revealed ? "translateY(0)" : "translateY(14px)",
                        transitionDelay: `${i * 110}ms`,
                      }}
                    >
                      <button
                        type="button"
                        ref={(el) => {
                          itemRefs.current[i] = el;
                        }}
                        aria-expanded={isActive}
                        aria-controls={`milestone-detail-${ms.id}`}
                        aria-label={`${ms.year}: ${ms.title}. Show details`}
                        onKeyDown={(e) => onKeyDown(e, i)}
                        onClick={() => setActive((c) => (c === ms.id ? null : ms.id))}
                        onMouseEnter={() => {
                          setActive(ms.id);
                          if (interactive)
                            trackSectionEvent({
                              section: INNOVATION_SECTION_KEY,
                              eventType: "milestone_hover",
                              label: `${ms.year} — ${ms.title}`,
                              moduleSlug: ms.module_slug,
                            });
                        }}
                        onMouseLeave={() => setActive((c) => (c === ms.id ? null : c))}
                        onFocus={() => setActive(ms.id)}
                        onBlur={() => setActive((c) => (c === ms.id ? null : c))}
                        className="block w-full text-left rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--sky-bright)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--deep-2)]"
                      >
                        <span
                          aria-hidden="true"
                          className={`block h-[22px] w-[22px] rounded-full border-2 transition-all duration-300 motion-reduce:transition-none ${
                            isActive
                              ? "bg-[color:var(--ember)] border-[color:var(--ember)] scale-110 shadow-glow"
                              : "bg-[color:var(--deep-2)] border-white/40"
                          }`}
                        />
                        <span
                          className={`mt-5 block rounded-2xl border p-5 transition-all duration-300 motion-reduce:transition-none ${
                            isActive
                              ? "border-[color:var(--sky-bright)] bg-white/12 -translate-y-1"
                              : "border-white/12 bg-white/5"
                          }`}
                        >
                          <span className="block font-display text-2xl font-bold text-white">{ms.year}</span>
                          <span className="mt-1 block text-sm font-semibold text-white/85 leading-snug">
                            {ms.title}
                          </span>
                          <span
                            id={`milestone-detail-${ms.id}`}
                            className="grid transition-all duration-300 motion-reduce:transition-none"
                            style={{ gridTemplateRows: isActive ? "1fr" : "0fr" }}
                          >
                            <span className="overflow-hidden block">
                              <span className="mt-3 block text-sm text-white/70 leading-relaxed">{ms.detail}</span>
                            </span>
                          </span>
                        </span>
                      </button>
                      {mt && isActive && interactive && (
                        <Link
                          to="/gportal/$module"
                          params={{ module: ms.module_slug as string }}
                          onClick={() =>
                            trackSectionEvent({
                              section: INNOVATION_SECTION_KEY,
                              eventType: "module_click",
                              label: mt,
                              moduleSlug: ms.module_slug,
                            })
                          }
                          className="mt-3 inline-flex items-center gap-1.5 rounded-md px-1 text-sm font-semibold text-[color:var(--sky-bright)] focus-visible:ring-2 focus-visible:ring-[color:var(--sky-bright)]"
                        >
                          {mt} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function GlobalInnovation({ slot }: { slot: InnovationSlot }) {
  const [section, setSection] = useState<SectionRow | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [revealed, setRevealed] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: s }, { data: m }] = await Promise.all([
        supabase
          .from("innovation_section")
          .select(
            "placement,eyebrow,heading,heading_highlight,body,background_image_url,cta_primary_label,cta_primary_href,cta_secondary_label,cta_secondary_href",
          )
          .eq("is_active", true)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("innovation_milestones")
          .select("id,year,title,detail,module_slug")
          .eq("is_published", true)
          .order("sort_order"),
      ]);
      setSection((s as SectionRow) ?? FALLBACK);
      setMilestones((m as Milestone[]) ?? []);
    })();
  }, []);

  const visible = Boolean(section) && section!.placement === slot;

  useEffect(() => {
    if (!visible) return;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          trackSectionEvent({ section: INNOVATION_SECTION_KEY, eventType: "section_view" });
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  if (!section || !visible) return null;

  return (
    <section
      id="global-innovation"
      ref={rootRef}
      aria-label="Global Technology Innovation"
      className="scroll-mt-32"
    >
      <InnovationSectionView section={section} milestones={milestones} revealed={revealed} />
    </section>
  );
}
