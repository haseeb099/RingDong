-- Call disclosure is on for every business. Null wording means the standard
-- line for the call's language. A constant default adds the switch without
-- rewriting existing rows.
--
-- Account erasure runs as the signed-in person (app.current_user_id). It
-- refuses while they are the only owner of a business or a partner, clears
-- the foreign keys that would block deleting their login, and deletes the
-- user. Cascades remove sessions, passkeys, and memberships.

SET LOCAL lock_timeout = '5s';

ALTER TABLE public.businesses
  ADD COLUMN IF NOT EXISTS call_disclosure_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS call_disclosure_text text;

ALTER TABLE public.businesses DROP CONSTRAINT IF EXISTS businesses_call_disclosure_text_length;
ALTER TABLE public.businesses
  ADD CONSTRAINT businesses_call_disclosure_text_length
  CHECK (call_disclosure_text IS NULL OR char_length(call_disclosure_text) <= 400) NOT VALID;
ALTER TABLE public.businesses VALIDATE CONSTRAINT businesses_call_disclosure_text_length;

-- Businesses and partners where this person is the only active owner.
CREATE OR REPLACE FUNCTION app.account_deletion_blockers(p_user_id uuid)
RETURNS TABLE (kind text, id uuid, name text, partner_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
  SELECT 'business'::text, business.id, business.name, business.partner_id
  FROM public.business_memberships membership
  INNER JOIN public.businesses business ON business.id = membership.business_id
  WHERE membership.user_id = p_user_id
    AND membership.role = 'business_owner'
    AND membership.status = 'active'
    AND p_user_id = app.current_user_id()
    AND NOT EXISTS (
      SELECT 1 FROM public.business_memberships other
      WHERE other.business_id = business.id
        AND other.user_id <> p_user_id
        AND other.role = 'business_owner'
        AND other.status = 'active'
    )
  UNION ALL
  SELECT 'partner'::text, partner.id, partner.name, NULL::uuid
  FROM public.partner_members membership
  INNER JOIN public.partners partner ON partner.id = membership.partner_id
  WHERE membership.user_id = p_user_id
    AND membership.role = 'owner'
    AND membership.status = 'active'
    AND p_user_id = app.current_user_id()
    AND NOT EXISTS (
      SELECT 1 FROM public.partner_members other
      WHERE other.partner_id = partner.id
        AND other.user_id <> p_user_id
        AND other.role = 'owner'
        AND other.status = 'active'
    );
$$;

REVOKE ALL ON FUNCTION app.account_deletion_blockers(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.account_deletion_blockers(uuid) TO lobbystack_app;

CREATE OR REPLACE FUNCTION app.erase_user_login(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
BEGIN
  IF p_user_id IS NULL OR p_user_id IS DISTINCT FROM app.current_user_id() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = p_user_id) THEN
    RAISE EXCEPTION 'not_found' USING ERRCODE = 'P0002';
  END IF;
  IF EXISTS (SELECT 1 FROM app.account_deletion_blockers(p_user_id)) THEN
    RAISE EXCEPTION 'account_still_owns' USING ERRCODE = 'P0001';
  END IF;

  -- An invitation that must name a person is removed. One a platform key sent can drop the person.
  DELETE FROM public.business_invitations
  WHERE invited_by_user_id = p_user_id
    AND NOT (invited_by_platform_key_id IS NOT NULL AND NOT transfers_ownership);
  UPDATE public.business_invitations
  SET invited_by_user_id = NULL
  WHERE invited_by_user_id = p_user_id;
  UPDATE public.business_invitations
  SET accepted_by_user_id = NULL
  WHERE accepted_by_user_id = p_user_id;

  UPDATE public.prospect_demos
  SET claimed_by_user_id = NULL
  WHERE claimed_by_user_id = p_user_id;
  UPDATE public.prospect_demos
  SET operator_user_id = NULL
  WHERE operator_user_id = p_user_id
    AND created_by_platform_key_id IS NOT NULL;
  DELETE FROM public.prospect_demos
  WHERE operator_user_id = p_user_id;

  UPDATE public.services
  SET calendar_connection_id = NULL,
      calendar_event_type_id = NULL,
      sync_source = 'manual'
  WHERE calendar_connection_id IN (
    SELECT id FROM public.calendar_connections WHERE owner_user_id = p_user_id
  );
  DELETE FROM public.calendar_connections WHERE owner_user_id = p_user_id;

  DELETE FROM public.affiliate_attributions WHERE referred_user_id = p_user_id;

  DELETE FROM public.users WHERE id = p_user_id;
END;
$$;

REVOKE ALL ON FUNCTION app.erase_user_login(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.erase_user_login(uuid) TO lobbystack_app;
