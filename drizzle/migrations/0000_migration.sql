DROP POLICY IF EXISTS "Public can read blog-images bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public read programme-flyers bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public read testimonials bucket" ON storage.objects;
DROP POLICY IF EXISTS "Public can read gallery bucket" ON storage.objects;

-- Admins/editors can read everything in these content buckets
CREATE POLICY "Staff read content buckets" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id IN ('blog-images','programme-flyers','testimonials','gallery')
         AND (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'editor')));

-- Public can only read files attached to published/active content
CREATE POLICY "Public read published blog images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'blog-images' AND EXISTS (
    SELECT 1 FROM public.blog_posts b WHERE b.is_published
      AND (b.hero_image_url = storage.objects.name OR position(('/blog-images/' || storage.objects.name) in b.hero_image_url) > 0
           OR position(('/blog-images/' || storage.objects.name) in b.content) > 0)));

CREATE POLICY "Public read active programme flyers" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'programme-flyers' AND EXISTS (
    SELECT 1 FROM public.featured_programmes p WHERE p.is_active
      AND (p.flyer_url = storage.objects.name OR position(('/programme-flyers/' || storage.objects.name) in p.flyer_url) > 0)));

CREATE POLICY "Public read published testimonial images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'testimonials' AND EXISTS (
    SELECT 1 FROM public.testimonials t WHERE t.is_published
      AND (t.avatar_url = storage.objects.name OR position(('/testimonials/' || storage.objects.name) in t.avatar_url) > 0)));

CREATE POLICY "Public read published gallery images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'gallery' AND EXISTS (
    SELECT 1 FROM public.gallery_items g WHERE g.is_published
      AND (g.image_url = storage.objects.name OR position(('/gallery/' || storage.objects.name) in g.image_url) > 0)));