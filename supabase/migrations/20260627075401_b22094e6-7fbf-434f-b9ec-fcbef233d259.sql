
-- Tighten anonymous insert policies (replace WITH CHECK (true) with field validation)
DROP POLICY "Anyone can submit contact" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact" ON public.contact_messages
  FOR INSERT TO anon, authenticated
  WITH CHECK (length(trim(name)) > 0 AND length(trim(email)) > 3 AND length(trim(message)) > 0);

DROP POLICY "Anyone can register for course" ON public.course_registrations;
CREATE POLICY "Anyone can register for course" ON public.course_registrations
  FOR INSERT TO anon, authenticated
  WITH CHECK (length(trim(full_name)) > 0 AND length(trim(email)) > 3 AND length(trim(course_slug)) > 0);

DROP POLICY "Anyone can subscribe" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe" ON public.newsletter_subscribers
  FOR INSERT TO anon, authenticated
  WITH CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

DROP POLICY "Anyone can apply" ON public.applications;
CREATE POLICY "Anyone can apply" ON public.applications
  FOR INSERT TO anon, authenticated
  WITH CHECK (length(trim(full_name)) > 0 AND length(trim(email)) > 3);

-- Restrict trigger-only SECURITY DEFINER functions from being called via API
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- Storage policies for private "cvs" bucket
CREATE POLICY "Anyone can upload a CV" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'cvs');
CREATE POLICY "Admins can read CVs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'cvs' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage CVs" ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id = 'cvs' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'cvs' AND public.has_role(auth.uid(), 'admin'));
