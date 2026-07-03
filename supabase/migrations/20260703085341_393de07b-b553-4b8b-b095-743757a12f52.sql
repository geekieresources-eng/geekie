-- Chat conversations
CREATE TABLE public.chat_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New conversation',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chat_conversations TO authenticated;
GRANT ALL ON public.chat_conversations TO service_role;
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own conversations" ON public.chat_conversations
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR has_role(auth.uid(),'admin'))
  WITH CHECK (user_id = auth.uid());
CREATE TRIGGER trg_chat_conv_updated BEFORE UPDATE ON public.chat_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Chat messages
CREATE TABLE public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.chat_conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user','assistant','system')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own messages" ON public.chat_messages
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR has_role(auth.uid(),'admin'));
CREATE POLICY "Users insert own messages" ON public.chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE INDEX idx_chat_messages_conv ON public.chat_messages(conversation_id, created_at);

-- Rate limiting bucket (service-role only)
CREATE TABLE public.api_rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  count integer NOT NULL DEFAULT 0
);
GRANT ALL ON public.api_rate_limits TO service_role;
ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;
-- No policies: only service_role bypasses RLS.

-- Rate limit RPC using service role from edge; provide a SECURITY DEFINER function callable by service_role
CREATE OR REPLACE FUNCTION public.check_and_increment_rate_limit(_key text, _limit integer, _window_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec record;
BEGIN
  SELECT * INTO rec FROM public.api_rate_limits WHERE key = _key FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO public.api_rate_limits(key, window_start, count) VALUES (_key, now(), 1);
    RETURN true;
  END IF;
  IF rec.window_start < now() - make_interval(secs => _window_seconds) THEN
    UPDATE public.api_rate_limits SET window_start = now(), count = 1 WHERE key = _key;
    RETURN true;
  END IF;
  IF rec.count >= _limit THEN
    RETURN false;
  END IF;
  UPDATE public.api_rate_limits SET count = count + 1 WHERE key = _key;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.check_and_increment_rate_limit(text,integer,integer) FROM public;
GRANT EXECUTE ON FUNCTION public.check_and_increment_rate_limit(text,integer,integer) TO service_role;