DROP TRIGGER IF EXISTS auto_grant_founder_admin_trigger ON auth.users;
DROP FUNCTION IF EXISTS public.auto_grant_founder_admin();

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _user_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

DROP POLICY IF EXISTS "Applicants upload CV with safe name" ON storage.objects;

ALTER TABLE public.finance_company_profile
  ADD COLUMN IF NOT EXISTS rc_number text,
  ADD COLUMN IF NOT EXISTS tax_id text,
  ADD COLUMN IF NOT EXISTS tax_office text,
  ADD COLUMN IF NOT EXISTS registered_address text,
  ADD COLUMN IF NOT EXISTS payout_provider text NOT NULL DEFAULT 'Not connected',
  ADD COLUMN IF NOT EXISTS payout_enabled boolean NOT NULL DEFAULT false;
UPDATE public.finance_company_profile SET rc_number='RC 7184460', tax_id='2621194750403' WHERE id=true;

CREATE TABLE public.finance_fixed_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_tag text UNIQUE NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  acquisition_date date NOT NULL,
  in_service_date date NOT NULL,
  cost numeric(18,2) NOT NULL CHECK(cost > 0),
  residual_value numeric(18,2) NOT NULL DEFAULT 0 CHECK(residual_value >= 0),
  useful_life_months integer NOT NULL CHECK(useful_life_months BETWEEN 1 AND 1200),
  tax_treatment text NOT NULL DEFAULT 'review_required' CHECK(tax_treatment IN ('capital_allowance','non_qualifying','review_required')),
  initial_allowance_rate numeric(6,3) NOT NULL DEFAULT 0 CHECK(initial_allowance_rate BETWEEN 0 AND 100),
  annual_allowance_rate numeric(6,3) NOT NULL DEFAULT 0 CHECK(annual_allowance_rate BETWEEN 0 AND 100),
  notes text NOT NULL DEFAULT '',
  created_by uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK(in_service_date >= acquisition_date),
  CHECK(residual_value <= cost)
);
GRANT SELECT, INSERT, UPDATE ON public.finance_fixed_assets TO authenticated;
GRANT ALL ON public.finance_fixed_assets TO service_role;
ALTER TABLE public.finance_fixed_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY finance_fixed_assets_read ON public.finance_fixed_assets FOR SELECT TO authenticated USING((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY finance_fixed_assets_insert ON public.finance_fixed_assets FOR INSERT TO authenticated WITH CHECK((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY finance_fixed_assets_update ON public.finance_fixed_assets FOR UPDATE TO authenticated USING((select public.has_role((select auth.uid()),'admin'))) WITH CHECK((select public.has_role((select auth.uid()),'admin')));
CREATE TRIGGER finance_fixed_assets_audit AFTER INSERT OR UPDATE ON public.finance_fixed_assets FOR EACH ROW EXECUTE FUNCTION public.finance_audit_change();

ALTER TABLE public.finance_tax_computations
  ADD COLUMN IF NOT EXISTS review_status text NOT NULL DEFAULT 'draft' CHECK(review_status IN ('draft','ready_for_review','changes_requested','signed_off')),
  ADD COLUMN IF NOT EXISTS review_notes text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS reviewed_by uuid,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
CREATE OR REPLACE FUNCTION public.finance_review_tax(p_id uuid,p_status text,p_notes text DEFAULT '')
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE profile public.finance_company_profile;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  IF p_status NOT IN ('draft','ready_for_review','changes_requested','signed_off') OR length(p_notes)>5000 THEN RAISE EXCEPTION 'Invalid review'; END IF;
  SELECT * INTO profile FROM public.finance_company_profile WHERE id=true;
  IF p_status='signed_off' AND (profile.rc_number IS NULL OR profile.tax_id IS NULL) THEN RAISE EXCEPTION 'Company RC number and Tax ID are required before sign-off'; END IF;
  UPDATE public.finance_tax_computations SET review_status=p_status,review_notes=p_notes,reviewed_by=auth.uid(),reviewed_at=now() WHERE id=p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Tax computation not found'; END IF;
  RETURN p_id;
END $$;
REVOKE ALL ON FUNCTION public.finance_review_tax(uuid,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.finance_review_tax(uuid,text,text) TO authenticated;

ALTER TABLE public.finance_bank_profiles
  ADD COLUMN IF NOT EXISTS verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS verified_by uuid;
ALTER TABLE public.finance_payroll_runs
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'not_requested' CHECK(payment_status IN ('not_requested','pending_approval','approved','submitted','processing','paid','failed','cancelled')),
  ADD COLUMN IF NOT EXISTS payment_provider text NOT NULL DEFAULT 'Not connected',
  ADD COLUMN IF NOT EXISTS payment_reference text,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz;
CREATE TABLE public.finance_payout_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payroll_run_id uuid UNIQUE NOT NULL REFERENCES public.finance_payroll_runs(id),
  provider text NOT NULL,
  status text NOT NULL DEFAULT 'pending_approval' CHECK(status IN ('pending_approval','approved','submitted','processing','paid','failed','cancelled')),
  requested_by uuid NOT NULL,
  approved_by uuid,
  provider_reference text,
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK(approved_by IS NULL OR approved_by <> requested_by)
);
GRANT SELECT ON public.finance_payout_requests TO authenticated;
GRANT ALL ON public.finance_payout_requests TO service_role;
ALTER TABLE public.finance_payout_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY finance_payout_requests_read ON public.finance_payout_requests FOR SELECT TO authenticated USING((select public.has_role((select auth.uid()),'admin')));

CREATE OR REPLACE FUNCTION public.finance_request_payout(p_payroll_run_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE run_row public.finance_payroll_runs; profile public.finance_company_profile; rid uuid;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO run_row FROM public.finance_payroll_runs WHERE id=p_payroll_run_id;
  SELECT * INTO profile FROM public.finance_company_profile WHERE id=true;
  IF run_row.status<>'approved' OR run_row.payment_status<>'not_requested' THEN RAISE EXCEPTION 'Payroll is not eligible for a payout request'; END IF;
  IF NOT profile.payout_enabled OR profile.payout_provider='Not connected' THEN RAISE EXCEPTION 'A supported payout provider is not connected'; END IF;
  IF EXISTS (SELECT 1 FROM jsonb_to_recordset(run_row.employees) e(id text) LEFT JOIN public.finance_employees fe ON fe.id::text=e.id WHERE fe.id IS NULL OR fe.user_id IS NULL) THEN RAISE EXCEPTION 'Every employee must be linked to a staff bank profile'; END IF;
  IF EXISTS (SELECT 1 FROM jsonb_to_recordset(run_row.employees) e(id text) JOIN public.finance_employees fe ON fe.id::text=e.id LEFT JOIN public.finance_bank_profiles bp ON bp.user_id=fe.user_id WHERE bp.verified_at IS NULL) THEN RAISE EXCEPTION 'Every employee bank profile must be verified'; END IF;
  INSERT INTO public.finance_payout_requests(payroll_run_id,provider,requested_by) VALUES(p_payroll_run_id,profile.payout_provider,auth.uid()) RETURNING id INTO rid;
  UPDATE public.finance_payroll_runs SET payment_status='pending_approval',payment_provider=profile.payout_provider WHERE id=p_payroll_run_id;
  RETURN rid;
END $$;
REVOKE ALL ON FUNCTION public.finance_request_payout(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.finance_request_payout(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.finance_approve_payout(p_request_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE req public.finance_payout_requests; run_row public.finance_payroll_runs; profile public.finance_company_profile;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO req FROM public.finance_payout_requests WHERE id=p_request_id FOR UPDATE;
  SELECT * INTO run_row FROM public.finance_payroll_runs WHERE id=req.payroll_run_id;
  SELECT * INTO profile FROM public.finance_company_profile WHERE id=true;
  IF req.status<>'pending_approval' OR req.requested_by=auth.uid() OR run_row.approved_by=auth.uid() THEN RAISE EXCEPTION 'A different administrator must approve the payout'; END IF;
  IF NOT profile.payout_enabled THEN RAISE EXCEPTION 'Salary transfers are not enabled'; END IF;
  UPDATE public.finance_payout_requests SET status='approved',approved_by=auth.uid(),updated_at=now() WHERE id=p_request_id;
  UPDATE public.finance_payroll_runs SET payment_status='approved' WHERE id=req.payroll_run_id;
  RETURN p_request_id;
END $$;
REVOKE ALL ON FUNCTION public.finance_approve_payout(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.finance_approve_payout(uuid) TO authenticated;

UPDATE public.blog_posts SET hero_image_url=split_part(split_part(hero_image_url,'/object/sign/blog-images/',2),'?',1) WHERE hero_image_url LIKE '%/object/sign/blog-images/%';
UPDATE public.gallery_items SET image_url=split_part(split_part(image_url,'/object/sign/gallery/',2),'?',1) WHERE image_url LIKE '%/object/sign/gallery/%';
UPDATE public.testimonials SET avatar_url=split_part(split_part(avatar_url,'/object/sign/testimonials/',2),'?',1) WHERE avatar_url LIKE '%/object/sign/testimonials/%';
UPDATE public.featured_programmes SET flyer_url=split_part(split_part(flyer_url,'/object/sign/programme-flyers/',2),'?',1) WHERE flyer_url LIKE '%/object/sign/programme-flyers/%';
