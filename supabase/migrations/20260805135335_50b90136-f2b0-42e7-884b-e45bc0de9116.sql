CREATE TABLE public.publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  kind text NOT NULL DEFAULT 'Research Report',
  year integer NOT NULL DEFAULT date_part('year', now())::int,
  status text NOT NULL DEFAULT 'in-preparation',
  abstract text NOT NULL DEFAULT '',
  themes text[] NOT NULL DEFAULT '{}'::text[],
  url text,
  is_published boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.publications TO authenticated;
GRANT SELECT ON public.publications TO anon;
GRANT ALL ON public.publications TO service_role;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads published publications" ON public.publications FOR SELECT TO anon, authenticated USING (is_published = true OR has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins manage publications" ON public.publications FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_publications_updated BEFORE UPDATE ON public.publications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.demo_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  organisation text NOT NULL,
  role text,
  institution_size text,
  module_slug text NOT NULL DEFAULT 'full-suite',
  module_title text NOT NULL DEFAULT 'Full GPortal Suite',
  preferred_slot text,
  message text,
  status text NOT NULL DEFAULT 'new',
  last_contacted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.demo_leads TO authenticated;
GRANT ALL ON public.demo_leads TO service_role;
ALTER TABLE public.demo_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read demo leads" ON public.demo_leads FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins update demo leads" ON public.demo_leads FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_demo_leads_updated BEFORE UPDATE ON public.demo_leads FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.publications (slug, title, kind, year, status, abstract, themes, is_published, sort_order) VALUES
('outlook-2026', 'The Future of African Education — Annual Outlook 2026', 'Annual Outlook', 2026, 'in-preparation', 'Our flagship annual assessment of school digital transformation across Africa: adoption patterns, the infrastructure floor, teaching capacity, and what leadership teams should prioritise in the coming academic year.', ARRAY['Digital Transformation','Policy','Leadership','Infrastructure'], true, 1),
('smart-school-readiness-2026', 'Smart School Readiness: What Separates Schools That Transform From Schools That Buy Software', 'Research Report', 2026, 'in-preparation', 'Findings from SSTF® readiness assessments conducted in Nigerian secondary schools, examining why identical software produces very different institutional outcomes.', ARRAY['SSTF®','Change Management','Leadership'], true, 2),
('careeraid-evidence-note', 'From Guesswork to Evidence: Career Guidance in Nigerian Secondary Schools', 'Field Note', 2025, 'in-preparation', 'Practice notes from CareerAid Clinic deployments on how structured profiling changes subject-combination decisions for senior secondary learners.', ARRAY['Career Guidance','Student Outcomes'], true, 3),
('schooldos-whitepaper', 'SchoolDOS™: The Case for a School Digital Operating System', 'Whitepaper', 2025, 'in-preparation', 'Why fragmented point solutions stall at digitisation, and what changes when administration, academics, finance and guidance share one data layer.', ARRAY['SchoolDOS™','Architecture','Digital Transformation'], true, 4),
('cbt-readiness-brief', 'Computer-Based Testing Readiness in Under-Resourced Schools', 'Policy Brief', 2025, 'in-preparation', 'A practical brief on preparing learners for national digital examinations where laboratories, power and bandwidth are constrained.', ARRAY['Examinations','Infrastructure','Policy'], true, 5),
('ai-in-classroom-2026', 'Artificial Intelligence in the African Classroom: Useful, Overrated, and Not Yet', 'Research Report', 2026, 'planned', 'A candid assessment of AI use cases in African schools, separating measurable classroom gains from vendor narrative.', ARRAY['Artificial Intelligence','Teaching Capacity'], true, 6);