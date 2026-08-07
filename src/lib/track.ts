import { supabase } from "@/integrations/supabase/client";

export type SectionEvent = {
  section: string;
  eventType: string;
  label?: string | null;
  moduleSlug?: string | null;
};

export type CtaType = "demo" | "consultation" | "explore";

/** Classify a CTA so analytics can split demo bookings from consultation requests. */
export function ctaTypeFor(href: string, label: string): CtaType {
  const h = href.toLowerCase();
  const l = label.toLowerCase();
  if (h.startsWith("/demo") || l.includes("demo")) return "demo";
  if (
    h.startsWith("/consultancy") ||
    h.startsWith("/contact") ||
    l.includes("consult") ||
    l.includes("talk") ||
    l.includes("contact")
  )
    return "consultation";
  return "explore";
}

/**
 * Fire-and-forget analytics for marketing sections.
 * Never blocks navigation and never throws into the UI.
 */
export function trackSectionEvent({ section, eventType, label, moduleSlug }: SectionEvent): void {
  if (typeof window === "undefined") return;
  void supabase
    .from("section_events")
    .insert({
      section,
      event_type: eventType,
      label: label ?? null,
      module_slug: moduleSlug ?? null,
      path: window.location.pathname + window.location.search,
    })
    .then(undefined, () => {
      /* analytics must never break the page */
    });
}

export const INNOVATION_SECTION_KEY = "global-innovation";
