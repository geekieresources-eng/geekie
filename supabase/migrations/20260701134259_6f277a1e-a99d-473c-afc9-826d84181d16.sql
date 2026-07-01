
-- Add organisation column to contact_messages
ALTER TABLE public.contact_messages ADD COLUMN IF NOT EXISTS organisation text;

-- Grant admin role to geekiesolutions@gmail.com (idempotent, works if user already exists)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role FROM auth.users WHERE email = 'geekiesolutions@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- Auto-grant admin to this email on signup (trigger runs alongside handle_new_user)
CREATE OR REPLACE FUNCTION public.auto_grant_founder_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email = 'geekiesolutions@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin'::app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS auto_grant_founder_admin_trigger ON auth.users;
CREATE TRIGGER auto_grant_founder_admin_trigger
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.auto_grant_founder_admin();
