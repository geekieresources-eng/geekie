DROP POLICY IF EXISTS "Public reads chatbot knowledge" ON public.chatbot_knowledge;
CREATE POLICY "Staff read chatbot knowledge" ON public.chatbot_knowledge
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'editor'));

DROP POLICY IF EXISTS "Anyone can register" ON public.programme_registrations;
CREATE POLICY "Anyone can register for active programmes" ON public.programme_registrations
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    programme_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM public.featured_programmes p WHERE p.id = programme_id AND p.is_active)
    AND char_length(btrim(full_name)) BETWEEN 2 AND 120
    AND char_length(email) <= 255
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND (phone IS NULL OR char_length(phone) <= 40)
    AND (notes IS NULL OR char_length(notes) <= 2000)
    AND char_length(programme_title) <= 300
  );

DROP POLICY IF EXISTS "Anyone can upload a CV" ON storage.objects;
CREATE POLICY "Applicants upload CV with safe name" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    bucket_id = 'cvs'
    AND name ~ '^[0-9]{10,16}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|doc|docx)$'
  );