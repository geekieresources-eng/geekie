
-- FEATURED PROGRAMMES
CREATE TABLE public.featured_programmes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  description text,
  flyer_url text,
  cta_label text DEFAULT 'Register Now',
  start_date date,
  end_date date,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.featured_programmes TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.featured_programmes TO authenticated;
GRANT ALL ON public.featured_programmes TO service_role;
ALTER TABLE public.featured_programmes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active programmes" ON public.featured_programmes
  FOR SELECT TO anon, authenticated USING (is_active = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage programmes" ON public.featured_programmes
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_featured_programmes_updated BEFORE UPDATE ON public.featured_programmes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- PROGRAMME REGISTRATIONS
CREATE TABLE public.programme_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_id uuid REFERENCES public.featured_programmes(id) ON DELETE SET NULL,
  programme_title text NOT NULL,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.programme_registrations TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.programme_registrations TO authenticated;
GRANT ALL ON public.programme_registrations TO service_role;
ALTER TABLE public.programme_registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can register" ON public.programme_registrations
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins view registrations" ON public.programme_registrations
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage registrations" ON public.programme_registrations
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- STORAGE POLICIES: testimonials + programme-flyers buckets
CREATE POLICY "Public read testimonials bucket" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'testimonials');
CREATE POLICY "Admins write testimonials bucket" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'testimonials' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'testimonials' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public read programme-flyers bucket" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'programme-flyers');
CREATE POLICY "Admins write programme-flyers bucket" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'programme-flyers' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'programme-flyers' AND public.has_role(auth.uid(), 'admin'));
