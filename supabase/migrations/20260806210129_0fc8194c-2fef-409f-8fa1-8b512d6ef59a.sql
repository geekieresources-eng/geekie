CREATE TABLE public.innovation_section (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow text NOT NULL DEFAULT 'Global Technology Innovation',
  heading text NOT NULL DEFAULT 'Empowering Minds,',
  heading_highlight text NOT NULL DEFAULT 'Driving Innovations',
  body text NOT NULL DEFAULT '',
  background_image_url text,
  cta_primary_label text NOT NULL DEFAULT 'Explore Solutions',
  cta_primary_href text NOT NULL DEFAULT '/solutions',
  cta_secondary_label text NOT NULL DEFAULT 'Book a Demo',
  cta_secondary_href text NOT NULL DEFAULT '/demo',
  placement text NOT NULL DEFAULT 'before-ecosystem',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.innovation_section TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.innovation_section TO authenticated;
GRANT ALL ON public.innovation_section TO service_role;
ALTER TABLE public.innovation_section ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active innovation section" ON public.innovation_section FOR SELECT TO anon, authenticated USING (is_active = true OR has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins manage innovation section" ON public.innovation_section FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_innovation_section_updated BEFORE UPDATE ON public.innovation_section FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.innovation_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year text NOT NULL,
  title text NOT NULL,
  detail text NOT NULL DEFAULT '',
  module_slug text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.innovation_milestones TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.innovation_milestones TO authenticated;
GRANT ALL ON public.innovation_milestones TO service_role;
ALTER TABLE public.innovation_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published milestones" ON public.innovation_milestones FOR SELECT TO anon, authenticated USING (is_published = true OR has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins manage milestones" ON public.innovation_milestones FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_innovation_milestones_updated BEFORE UPDATE ON public.innovation_milestones FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.section_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL,
  event_type text NOT NULL,
  label text,
  module_slug text,
  path text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.section_events TO anon;
GRANT SELECT, INSERT ON public.section_events TO authenticated;
GRANT ALL ON public.section_events TO service_role;
ALTER TABLE public.section_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can record section events" ON public.section_events FOR INSERT TO anon, authenticated WITH CHECK (length(trim(section)) > 0 AND length(trim(event_type)) > 0 AND length(section) < 80 AND length(event_type) < 80 AND (label IS NULL OR length(label) < 200) AND (module_slug IS NULL OR length(module_slug) < 120) AND (path IS NULL OR length(path) < 300));
CREATE POLICY "Admins read section events" ON public.section_events FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE INDEX idx_section_events_section_created ON public.section_events (section, created_at DESC);

INSERT INTO public.innovation_section (body) VALUES ('Beyond the classroom, Geekie I-Solutions is a global technology innovation company. We build intelligent software, develop future technology leaders, and transform organisations through AI, software engineering, data intelligence, cybersecurity, and digital transformation — from Abakaliki to the world.');

INSERT INTO public.innovation_milestones (year, title, detail, module_slug, sort_order) VALUES
('2005', 'The first line of code', 'Geekie I-Solutions begins as a small software practice in Abakaliki, building bespoke systems for local businesses and schools.', NULL, 10),
('2012', 'Training at scale', 'Launch of structured tech-skills programmes that would go on to train more than 40,000 professionals across 22+ states.', NULL, 20),
('2018', 'Data & intelligence practice', 'Analytics, machine learning and decision-intelligence services added for enterprise and public-sector clients.', NULL, 30),
('2021', 'SchoolDOS™ takes shape', 'The School Digital Operating System concept is formalised — one integrated data layer for the whole institution.', 'admissions', 40),
('2023', 'GPortal Suite launches', 'Sixteen connected modules covering admissions, results, examinations, finance, attendance and career guidance.', 'results-transcripts', 50),
('2026', 'Africa''s Smart School Revolution', 'SSTF® transformation programmes and GSSI certification scale the platform across African institutions.', 'analytics-insights', 60);