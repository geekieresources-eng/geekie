ALTER TABLE public.demo_leads
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS cta_type text NOT NULL DEFAULT 'demo';
CREATE INDEX IF NOT EXISTS idx_demo_leads_source ON public.demo_leads(source);
CREATE INDEX IF NOT EXISTS idx_section_events_created ON public.section_events(created_at DESC);