-- Platform super-admin read and suspension functions (Section 13).
-- Every function enforces operator actor context AND a verified user whose
-- platform_role is 'super_admin', keeping tenant row-level security intact.

SET LOCAL lock_timeout = '5s';

CREATE OR REPLACE FUNCTION app.require_platform_admin()
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, app, pg_catalog
AS $$
BEGIN
  -- Inside SECURITY DEFINER current_user is the owner; only lobbystack_app can execute this, so read the caller's setting.
  IF NULLIF(current_setting('app.actor_type', true), '') IS DISTINCT FROM 'operator'
    OR app.current_user_id() IS NULL
    OR NOT EXISTS (
      SELECT 1
      FROM public.users u
      WHERE u.id = app.current_user_id()
        AND u.email_verified = true
        AND u.platform_role = 'super_admin'
    )
  THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION app.require_platform_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.require_platform_admin() TO lobbystack_app;

CREATE OR REPLACE FUNCTION app.platform_admin_snapshot(p_period_key text, p_search text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, app, pg_catalog
AS $$
DECLARE
  v_query text := NULLIF(btrim(COALESCE(p_search, '')), '');
  v_pattern text := CASE WHEN v_query IS NULL THEN NULL ELSE '%' || v_query || '%' END;
  v_metrics jsonb;
  v_businesses jsonb;
  v_users jsonb;
  v_numbers jsonb;
  v_failed_payments jsonb;
  v_transactions jsonb;
  v_webhook_issues jsonb;
  v_system_errors jsonb;
  v_support jsonb;
  v_audit_logs jsonb;
BEGIN
  PERFORM app.require_platform_admin();

  SELECT jsonb_build_object(
    'totalBusinesses', (SELECT count(*)::int FROM public.businesses),
    'activeBusinesses', (SELECT count(*)::int FROM public.businesses WHERE status = 'active'),
    'suspendedBusinesses', (SELECT count(*)::int FROM public.businesses WHERE status = 'suspended'),
    'onboardingBusinesses', (SELECT count(*)::int FROM public.businesses WHERE status = 'active' AND onboarding_stage <> 'complete'),
    'totalUsers', (SELECT count(*)::int FROM public.users),
    'verifiedUsers', (SELECT count(*)::int FROM public.users WHERE email_verified = true),
    'activeSubscriptions', (
      SELECT count(*)::int
      FROM public.billing_accounts ba
      WHERE ba.plan IN ('starter', 'pro')
        AND ba.subscription_state IN ('active', 'trialing')
    ),
    'pastDueSubscriptions', (
      SELECT count(*)::int
      FROM public.billing_accounts ba
      WHERE ba.subscription_state IN ('past_due', 'unpaid')
    ),
    'revenue30dCents', (
      SELECT COALESCE(sum(bt.amount_cents - bt.refunded_amount_cents), 0)::bigint
      FROM public.billing_transactions bt
      WHERE bt.status = 'paid'
        AND lower(bt.currency) = 'usd'
        AND bt.occurred_at >= now() - interval '30 days'
    ),
    'totalNetRevenueCents', (
      SELECT COALESCE(sum(bt.amount_cents - bt.refunded_amount_cents), 0)::bigint
      FROM public.billing_transactions bt
      WHERE bt.status = 'paid'
        AND lower(bt.currency) = 'usd'
    ),
    'periodVoiceSeconds', (
      SELECT COALESCE(round(sum(bue.quantity)), 0)::bigint
      FROM public.billing_usage_events bue
      WHERE bue.period_key = p_period_key
        AND bue.usage_kind = 'voice_seconds'
        AND bue.is_final = true
    ),
    'periodChats', (
      SELECT COALESCE(round(sum(bue.quantity)), 0)::bigint
      FROM public.billing_usage_events bue
      WHERE bue.period_key = p_period_key
        AND bue.usage_kind = 'chats'
        AND bue.is_final = true
    ),
    'activePhoneNumbers', (SELECT count(*)::int FROM public.phone_numbers WHERE status = 'active'),
    'deadLetterOutboxCount', (SELECT count(*)::int FROM public.outbox_messages WHERE dead_lettered_at IS NOT NULL),
    'failedWebhooksCount', (
      SELECT count(*)::int
      FROM public.provider_events pe
      WHERE pe.status IN ('failed', 'error')
        OR (pe.status = 'received' AND pe.created_at < now() - interval '15 minutes')
    )
  ) INTO v_metrics;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_businesses
  FROM (
    SELECT
      b.id,
      b.name,
      b.slug,
      b.status,
      b.onboarding_stage AS "onboardingStage",
      b.deployment_mode AS "deploymentMode",
      b.created_at AS "createdAt",
      owner_row.email AS "ownerEmail",
      COALESCE(owner_row.email_verified, false) AS "ownerEmailVerified",
      COALESCE(ba.plan, 'free_cloud') AS plan,
      ba.billing_interval AS "billingInterval",
      ba.subscription_state AS "subscriptionState",
      ba.current_period_end AS "currentPeriodEnd",
      (SELECT count(*)::int FROM public.phone_numbers pn WHERE pn.business_id = b.id AND pn.status = 'active') AS "phoneNumbersCount",
      (
        SELECT COALESCE(round(sum(bue.quantity)), 0)::bigint
        FROM public.billing_usage_events bue
        WHERE bue.business_id = b.id
          AND bue.period_key = p_period_key
          AND bue.usage_kind = 'voice_seconds'
          AND bue.is_final = true
      ) AS "periodVoiceSeconds",
      (
        SELECT COALESCE(round(sum(bue.quantity)), 0)::bigint
        FROM public.billing_usage_events bue
        WHERE bue.business_id = b.id
          AND bue.period_key = p_period_key
          AND bue.usage_kind = 'chats'
          AND bue.is_final = true
      ) AS "periodChats"
    FROM public.businesses b
    LEFT JOIN public.billing_accounts ba ON ba.business_id = b.id
    LEFT JOIN LATERAL (
      SELECT u.email, u.email_verified
      FROM public.business_memberships bm
      INNER JOIN public.users u ON u.id = bm.user_id
      WHERE bm.business_id = b.id
        AND bm.role = 'business_owner'
        AND bm.status = 'active'
      ORDER BY bm.created_at ASC
      LIMIT 1
    ) owner_row ON true
    WHERE v_pattern IS NULL
      OR b.name ILIKE v_pattern
      OR b.slug ILIKE v_pattern
      OR COALESCE(owner_row.email, '') ILIKE v_pattern
    ORDER BY b.created_at DESC
    LIMIT 100
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_users
  FROM (
    SELECT
      u.id,
      u.email,
      u.name,
      u.email_verified AS "emailVerified",
      u.platform_role AS "platformRole",
      u.created_at AS "createdAt",
      (SELECT count(*)::int FROM public.business_memberships bm WHERE bm.user_id = u.id AND bm.status = 'active') AS "businessCount"
    FROM public.users u
    WHERE v_pattern IS NULL
      OR u.email ILIKE v_pattern
      OR COALESCE(u.name, '') ILIKE v_pattern
    ORDER BY u.created_at DESC
    LIMIT 50
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_numbers
  FROM (
    SELECT
      pn.id,
      pn.e164,
      pn.carrier,
      pn.status,
      pn.voice_enabled AS "voiceEnabled",
      pn.sms_enabled AS "smsEnabled",
      pn.voice_webhook_status AS "voiceWebhookStatus",
      pn.voice_webhook_last_error AS "voiceWebhookLastError",
      pn.business_id AS "businessId",
      b.name AS "businessName",
      pn.created_at AS "createdAt"
    FROM public.phone_numbers pn
    INNER JOIN public.businesses b ON b.id = pn.business_id
    ORDER BY pn.created_at DESC
    LIMIT 50
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_failed_payments
  FROM (
    SELECT
      ba.business_id AS "businessId",
      b.name AS "businessName",
      ba.plan,
      ba.subscription_state AS "subscriptionState",
      ba.current_period_end AS "currentPeriodEnd",
      ba.updated_at AS "updatedAt"
    FROM public.billing_accounts ba
    INNER JOIN public.businesses b ON b.id = ba.business_id
    WHERE ba.subscription_state IN ('past_due', 'unpaid', 'incomplete')
    ORDER BY ba.updated_at DESC
    LIMIT 50
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_transactions
  FROM (
    SELECT
      bt.id,
      bt.business_id AS "businessId",
      b.name AS "businessName",
      bt.kind,
      bt.status,
      bt.amount_cents AS "amountCents",
      bt.refunded_amount_cents AS "refundedAmountCents",
      bt.currency,
      bt.occurred_at AS "occurredAt"
    FROM public.billing_transactions bt
    INNER JOIN public.businesses b ON b.id = bt.business_id
    ORDER BY bt.occurred_at DESC
    LIMIT 50
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_webhook_issues
  FROM (
    SELECT
      pe.id,
      pe.provider,
      pe.provider_event_id AS "providerEventId",
      pe.event_type AS "eventType",
      pe.status,
      pe.business_id AS "businessId",
      pe.created_at AS "createdAt"
    FROM public.provider_events pe
    WHERE pe.status IN ('failed', 'error')
      OR (pe.status = 'received' AND pe.created_at < now() - interval '15 minutes')
    ORDER BY pe.created_at DESC
    LIMIT 50
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_system_errors
  FROM (
    SELECT
      om.id,
      om.topic,
      om.aggregate_type AS "aggregateType",
      om.business_id AS "businessId",
      om.attempts,
      om.dead_lettered_at AS "deadLetteredAt",
      om.last_error AS "lastError",
      om.created_at AS "createdAt"
    FROM public.outbox_messages om
    WHERE om.dead_lettered_at IS NOT NULL
      OR (om.published_at IS NULL AND om.attempts >= 3)
    ORDER BY om.created_at DESC
    LIMIT 50
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_support
  FROM (
    SELECT
      fs.id,
      fs.user_email AS "userEmail",
      fs.business_id AS "businessId",
      fs.business_name AS "businessName",
      fs.message,
      fs.page_path AS "pagePath",
      fs.email_status AS "emailStatus",
      fs.email_error AS "emailError",
      fs.submitted_at AS "submittedAt"
    FROM public.feedback_submissions fs
    ORDER BY fs.submitted_at DESC
    LIMIT 50
  ) t;

  SELECT COALESCE(jsonb_agg(row_to_json(t)::jsonb), '[]'::jsonb)
  INTO v_audit_logs
  FROM (
    SELECT
      al.id,
      al.business_id AS "businessId",
      b.name AS "businessName",
      al.actor_user_id AS "actorUserId",
      u.email AS "actorEmail",
      al.event_type AS "eventType",
      al.entity_type AS "entityType",
      al.entity_id AS "entityId",
      al.created_at AS "createdAt"
    FROM public.audit_logs al
    INNER JOIN public.businesses b ON b.id = al.business_id
    LEFT JOIN public.users u ON u.id = al.actor_user_id
    ORDER BY al.created_at DESC
    LIMIT 50
  ) t;

  RETURN jsonb_build_object(
    'periodKey', p_period_key,
    'metrics', v_metrics,
    'businesses', v_businesses,
    'users', v_users,
    'phoneNumbers', v_numbers,
    'failedPayments', v_failed_payments,
    'recentTransactions', v_transactions,
    'webhookIssues', v_webhook_issues,
    'systemErrors', v_system_errors,
    'support', v_support,
    'auditLogs', v_audit_logs
  );
END;
$$;

REVOKE ALL ON FUNCTION app.platform_admin_snapshot(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.platform_admin_snapshot(text, text) TO lobbystack_app;

CREATE OR REPLACE FUNCTION app.set_business_suspension(
  p_business_id uuid,
  p_suspended boolean,
  p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, app, pg_catalog
AS $$
DECLARE
  v_prev_status text;
  v_next_status text := CASE WHEN p_suspended THEN 'suspended' ELSE 'active' END;
  v_clean_reason text := NULLIF(btrim(COALESCE(p_reason, '')), '');
BEGIN
  PERFORM app.require_platform_admin();

  SELECT status INTO v_prev_status
  FROM public.businesses
  WHERE id = p_business_id
  FOR UPDATE;

  IF v_prev_status IS NULL THEN
    RAISE EXCEPTION 'not_found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.businesses
  SET status = v_next_status,
      updated_at = now()
  WHERE id = p_business_id;

  INSERT INTO public.audit_logs (
    business_id,
    actor_user_id,
    event_type,
    entity_type,
    entity_id,
    payload
  ) VALUES (
    p_business_id,
    app.current_user_id(),
    CASE WHEN p_suspended THEN 'platform.business_suspended' ELSE 'platform.business_reactivated' END,
    'business',
    p_business_id,
    jsonb_build_object(
      'previousStatus', v_prev_status,
      'status', v_next_status,
      'reason', v_clean_reason
    )
  );

  INSERT INTO public.outbox_messages (
    topic,
    payload,
    business_id,
    aggregate_type,
    aggregate_id,
    dedupe_key
  ) VALUES (
    'agentSnapshot.refresh',
    jsonb_build_object('businessId', p_business_id),
    p_business_id,
    'business',
    p_business_id,
    'platform-suspension:' || p_business_id::text || ':' || (extract(epoch from clock_timestamp()) * 1000)::bigint::text
  ) ON CONFLICT (dedupe_key) DO NOTHING;

  RETURN jsonb_build_object(
    'businessId', p_business_id,
    'previousStatus', v_prev_status,
    'status', v_next_status
  );
END;
$$;

REVOKE ALL ON FUNCTION app.set_business_suspension(uuid, boolean, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.set_business_suspension(uuid, boolean, text) TO lobbystack_app;
