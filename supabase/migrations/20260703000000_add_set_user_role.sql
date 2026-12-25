-- The Admin page updated other users' profiles directly, which row level
-- security silently ignores (0 rows), so role changes appeared to work but
-- never saved. Role changes now go through this super-admin-only function.
CREATE OR REPLACE FUNCTION public.set_user_role(p_profile_id uuid, p_role text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'super_admin') THEN
    RAISE EXCEPTION 'Only a super admin can change roles' USING ERRCODE = '42501';
  END IF;
  IF EXISTS (SELECT 1 FROM profiles WHERE id = p_profile_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'You cannot change your own role';
  END IF;
  UPDATE profiles SET role = p_role WHERE id = p_profile_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;
END $$;

REVOKE ALL ON FUNCTION public.set_user_role(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_user_role(uuid, text) TO authenticated;
