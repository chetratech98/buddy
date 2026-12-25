-- Launch hardening. Closes: public read access to every profile through two
-- views, users editing their own role/plan/quota, anyone accepting (or
-- rewriting) pending invites, spending another user's quota, and cron-only
-- edge functions being callable with the public key.

-- ── 1. Views that bypass row level security ──────────────────────────────────
-- Both run as their owner and were readable by anonymous visitors. Unused.
DROP VIEW IF EXISTS public.profiles_safe;
DROP VIEW IF EXISTS public.serp_write_queue;

-- ── 2. Columns only the server may change ────────────────────────────────────
-- SECURITY INVOKER on purpose: current_user is the API role for direct client
-- writes, but the owner inside SECURITY DEFINER functions (signup trigger,
-- quota functions) and service_role in edge functions, which pass through.
CREATE OR REPLACE FUNCTION public.guard_profile_columns()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.role := 'user';
    NEW.subscription_tier := 'free';
    NEW.subscription_status := 'active';
    NEW.stripe_customer_id := NULL;
    NEW.stripe_subscription_id := NULL;
    NEW.posts_quota_monthly := 5;
    NEW.posts_used_this_month := 0;
    NEW.quota_reset_date := date_trunc('month', now() + interval '1 month');
    RETURN NEW;
  END IF;

  IF (NEW.user_id, NEW.role, NEW.subscription_tier, NEW.subscription_status,
      NEW.stripe_customer_id, NEW.stripe_subscription_id,
      NEW.posts_quota_monthly, NEW.posts_used_this_month, NEW.quota_reset_date)
     IS DISTINCT FROM
     (OLD.user_id, OLD.role, OLD.subscription_tier, OLD.subscription_status,
      OLD.stripe_customer_id, OLD.stripe_subscription_id,
      OLD.posts_quota_monthly, OLD.posts_used_this_month, OLD.quota_reset_date)
  THEN
    RAISE EXCEPTION 'Account and billing fields cannot be changed directly' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS guard_profile_columns ON public.profiles;
CREATE TRIGGER guard_profile_columns
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_columns();

CREATE OR REPLACE FUNCTION public.guard_organization_columns()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.subscription_tier := 'free';
    NEW.subscription_status := 'active';
    NEW.stripe_customer_id := NULL;
    NEW.stripe_subscription_id := NULL;
    NEW.posts_quota_monthly := 5;
    NEW.posts_used_this_month := 0;
    NEW.quota_reset_date := date_trunc('month', now() + interval '1 month');
    RETURN NEW;
  END IF;

  IF (NEW.owner_id, NEW.subscription_tier, NEW.subscription_status,
      NEW.stripe_customer_id, NEW.stripe_subscription_id,
      NEW.posts_quota_monthly, NEW.posts_used_this_month, NEW.quota_reset_date)
     IS DISTINCT FROM
     (OLD.owner_id, OLD.subscription_tier, OLD.subscription_status,
      OLD.stripe_customer_id, OLD.stripe_subscription_id,
      OLD.posts_quota_monthly, OLD.posts_used_this_month, OLD.quota_reset_date)
  THEN
    RAISE EXCEPTION 'Organization ownership and billing fields cannot be changed directly' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS guard_organization_columns ON public.organizations;
CREATE TRIGGER guard_organization_columns
  BEFORE INSERT OR UPDATE ON public.organizations
  FOR EACH ROW EXECUTE FUNCTION public.guard_organization_columns();

-- ── 3. Invites ───────────────────────────────────────────────────────────────
-- Pending invites were listable by anyone, and the accept policy let any user
-- claim any pending row and change its org_id/role. Access is now by exact
-- token through two functions.
DROP POLICY IF EXISTS "Org members can view memberships" ON public.organization_members;
CREATE POLICY "Org members can view memberships"
ON public.organization_members FOR SELECT
USING (
  is_org_member(org_id)
  OR EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = org_id AND o.owner_id = auth.uid())
);

DROP POLICY IF EXISTS "Users can accept their invite" ON public.organization_members;
REVOKE ALL ON public.organization_members FROM anon;
REVOKE ALL ON public.organizations FROM anon;

-- Only the org owner may grant or touch the 'owner' role.
DROP POLICY IF EXISTS "Owners and admins can invite members" ON public.organization_members;
CREATE POLICY "Owners and admins can invite members"
ON public.organization_members FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = org_id AND o.owner_id = auth.uid())
  OR (is_org_member(org_id, '{owner,admin}') AND role <> 'owner')
);

DROP POLICY IF EXISTS "Owners and admins can update members" ON public.organization_members;
CREATE POLICY "Owners and admins can update members"
ON public.organization_members FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = org_id AND o.owner_id = auth.uid())
  OR (is_org_member(org_id, '{owner,admin}') AND role <> 'owner')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = org_id AND o.owner_id = auth.uid())
  OR (is_org_member(org_id, '{owner,admin}') AND role <> 'owner')
);

CREATE OR REPLACE FUNCTION public.get_invite(p_token uuid)
RETURNS TABLE (org_name text, invited_email text, role text, expires_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT o.name, m.invited_email, m.role, m.invite_expires_at
  FROM organization_members m JOIN organizations o ON o.id = m.org_id
  WHERE m.invite_token = p_token AND m.accepted_at IS NULL;
$$;

CREATE OR REPLACE FUNCTION public.accept_invite(p_token uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_org uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in to accept this invite' USING ERRCODE = '42501';
  END IF;

  UPDATE organization_members
  SET user_id = auth.uid(), accepted_at = now()
  WHERE invite_token = p_token AND accepted_at IS NULL
    AND (invite_expires_at IS NULL OR invite_expires_at > now())
  RETURNING org_id INTO v_org;

  IF v_org IS NULL THEN
    RAISE EXCEPTION 'This invite is invalid, expired or already used';
  END IF;
  RETURN v_org;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'You are already a member of this organization';
END $$;

REVOKE ALL ON FUNCTION public.get_invite(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.accept_invite(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_invite(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.accept_invite(uuid) TO authenticated;

-- ── 4. Quota functions ───────────────────────────────────────────────────────
-- A caller may only consume their own quota (edge functions use service_role).
CREATE OR REPLACE FUNCTION public.check_and_increment_quota(p_user_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_quota integer;
  v_used integer;
  v_tier text;
BEGIN
  IF auth.role() <> 'service_role' AND auth.uid() IS DISTINCT FROM p_user_id THEN
    RAISE EXCEPTION 'Not allowed' USING ERRCODE = '42501';
  END IF;

  SELECT posts_quota_monthly, posts_used_this_month, subscription_tier
  INTO v_quota, v_used, v_tier
  FROM profiles WHERE user_id = p_user_id FOR UPDATE;

  IF v_tier = 'enterprise' OR v_used < v_quota THEN
    UPDATE profiles SET posts_used_this_month = posts_used_this_month + 1 WHERE user_id = p_user_id;
    RETURN true;
  END IF;
  RETURN false;
END $$;

REVOKE ALL ON FUNCTION public.reset_monthly_quota() FROM PUBLIC, anon, authenticated;

-- ── 5. Cron-only edge functions ──────────────────────────────────────────────
-- The scheduled jobs authenticate with the public key, so anyone could call
-- those functions. A random secret, never exposed to the API, now travels with
-- each cron request.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.cron_secret (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  secret text NOT NULL DEFAULT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
INSERT INTO private.cron_secret DEFAULT VALUES ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.verify_cron_secret(p_secret text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = private AS $$
  SELECT EXISTS (SELECT 1 FROM private.cron_secret WHERE secret = p_secret);
$$;
REVOKE ALL ON FUNCTION public.verify_cron_secret(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_cron_secret(text) TO service_role;

DO $$
DECLARE
  j record;
  v_new text;
BEGIN
  FOR j IN
    SELECT jobid, jobname, command FROM cron.job
    WHERE jobname IN ('scheduled-publisher', 'rank-tracker-daily', 'daily-blog-generator')
      AND command NOT LIKE '%x-cron-secret%'
  LOOP
    v_new := replace(j.command, 'jsonb_build_object(',
      'jsonb_build_object(''x-cron-secret'', (SELECT secret FROM private.cron_secret), ');
    IF v_new = j.command THEN
      RAISE EXCEPTION 'Could not add the secret header to cron job %', j.jobname;
    END IF;
    PERFORM cron.alter_job(j.jobid, command := v_new);
  END LOOP;
END $$;
