import { supabase } from "@/integrations/supabase/client";

export type SectionEvent = {
  section: string;
  eventType: string;
  label?: string | null;
  moduleSlug?: string | null;
};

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
