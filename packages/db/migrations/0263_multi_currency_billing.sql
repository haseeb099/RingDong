-- Multi-currency billing accounts, checkout requests, itemized tax transactions,
-- regional number charges, and per-currency platform revenue reporting.
-- Preserves forced RLS and role/actor boundaries on every modified table.

SET LOCAL lock_timeout = '5s';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'Migration 0263 needs a role that bypasses row-level security, and % does not.', current_user;
  END IF;
END
$$;

-- 1. billing_accounts: authoritative ISO 4217 currency, recurring charge in minor units, and Polar tax behavior.
ALTER TABLE public.billing_accounts
  ADD COLUMN IF NOT EXISTS currency varchar(3) NOT NULL DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS recurring_amount_minor integer,
  ADD COLUMN IF NOT EXISTS tax_behavior varchar(16);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.billing_accounts'::regclass
      AND conname = 'billing_accounts_currency_iso_check'
  ) THEN
    ALTER TABLE public.billing_accounts
      ADD CONSTRAINT billing_accounts_currency_iso_check
      CHECK (currency ~ '^[A-Z]{3}$') NOT VALID;
    ALTER TABLE public.billing_accounts VALIDATE CONSTRAINT billing_accounts_currency_iso_check;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.billing_accounts'::regclass
      AND conname = 'billing_accounts_recurring_amount_minor_check'
  ) THEN
    ALTER TABLE public.billing_accounts
      ADD CONSTRAINT billing_accounts_recurring_amount_minor_check
      CHECK (recurring_amount_minor IS NULL OR recurring_amount_minor >= 0) NOT VALID;
    ALTER TABLE public.billing_accounts VALIDATE CONSTRAINT billing_accounts_recurring_amount_minor_check;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.billing_accounts'::regclass
      AND conname = 'billing_accounts_tax_behavior_check'
  ) THEN
    ALTER TABLE public.billing_accounts
      ADD CONSTRAINT billing_accounts_tax_behavior_check
      CHECK (tax_behavior IS NULL OR tax_behavior IN ('location', 'inclusive', 'exclusive')) NOT VALID;
    ALTER TABLE public.billing_accounts VALIDATE CONSTRAINT billing_accounts_tax_behavior_check;
  END IF;
END
$$;

-- Backfill billing_accounts.currency from the business's latest paid Polar transaction if non-USD.
UPDATE public.billing_accounts ba
SET currency = latest_tx.iso_currency,
    updated_at = now()
FROM (
  SELECT DISTINCT ON (bt.business_id)
    bt.business_id,
    upper(btrim(bt.currency)) AS iso_currency
  FROM public.billing_transactions bt
  WHERE bt.status = 'paid'
    AND upper(btrim(bt.currency)) ~ '^[A-Z]{3}$'
  ORDER BY bt.business_id, bt.occurred_at DESC
) latest_tx
WHERE ba.business_id = latest_tx.business_id
  AND ba.currency <> latest_tx.iso_currency;

-- Enforce currency normalization and lock subscription currency & Polar-authoritative fields against operator spoofing.
CREATE OR REPLACE FUNCTION app.keep_billing_currency_integrity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_catalog
AS $$
BEGIN
  NEW.currency := upper(btrim(COALESCE(NEW.currency, 'USD')));

  IF TG_OP = 'UPDATE'
    AND OLD.currency IS DISTINCT FROM NEW.currency
    AND OLD.subscription_id IS NOT NULL
    AND OLD.subscription_id IS NOT DISTINCT FROM NEW.subscription_id
    AND OLD.subscription_state IN ('active', 'trialing', 'past_due')
  THEN
    RAISE EXCEPTION 'subscription_currency_locked' USING ERRCODE = '42501';
  END IF;

  IF current_user = 'lobbystack_app' AND app.current_actor_type() <> 'system' THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.recurring_amount_minor IS NOT NULL OR NEW.tax_behavior IS NOT NULL THEN
        RAISE EXCEPTION 'billing_provider_fields_locked' USING ERRCODE = '42501';
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      IF OLD.recurring_amount_minor IS DISTINCT FROM NEW.recurring_amount_minor
        OR OLD.tax_behavior IS DISTINCT FROM NEW.tax_behavior
      THEN
        RAISE EXCEPTION 'billing_provider_fields_locked' USING ERRCODE = '42501';
      END IF;
      IF OLD.currency IS DISTINCT FROM NEW.currency
        AND OLD.subscription_state IN ('active', 'trialing', 'past_due')
      THEN
        RAISE EXCEPTION 'subscription_currency_locked' USING ERRCODE = '42501';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION app.keep_billing_currency_integrity() FROM PUBLIC;

DROP TRIGGER IF EXISTS billing_accounts_keep_currency_integrity_before_write ON public.billing_accounts;
CREATE TRIGGER billing_accounts_keep_currency_integrity_before_write
BEFORE INSERT OR UPDATE ON public.billing_accounts
FOR EACH ROW
EXECUTE FUNCTION app.keep_billing_currency_integrity();

-- 2. billing_checkout_requests: server-validated currency, trusted customer IP, country code, and expected minor amount.
ALTER TABLE public.billing_checkout_requests
  ADD COLUMN IF NOT EXISTS currency varchar(3) NOT NULL DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS customer_ip varchar(64),
  ADD COLUMN IF NOT EXISTS country_code varchar(2),
  ADD COLUMN IF NOT EXISTS expected_amount_minor integer;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.billing_checkout_requests'::regclass
      AND conname = 'billing_checkout_requests_currency_iso_check'
  ) THEN
    ALTER TABLE public.billing_checkout_requests
      ADD CONSTRAINT billing_checkout_requests_currency_iso_check
      CHECK (currency ~ '^[A-Z]{3}$') NOT VALID;
    ALTER TABLE public.billing_checkout_requests VALIDATE CONSTRAINT billing_checkout_requests_currency_iso_check;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.billing_checkout_requests'::regclass
      AND conname = 'billing_checkout_requests_country_code_check'
  ) THEN
    ALTER TABLE public.billing_checkout_requests
      ADD CONSTRAINT billing_checkout_requests_country_code_check
      CHECK (country_code IS NULL OR country_code ~ '^[A-Z]{2}$') NOT VALID;
    ALTER TABLE public.billing_checkout_requests VALIDATE CONSTRAINT billing_checkout_requests_country_code_check;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.billing_checkout_requests'::regclass
      AND conname = 'billing_checkout_requests_expected_amount_check'
  ) THEN
    ALTER TABLE public.billing_checkout_requests
      ADD CONSTRAINT billing_checkout_requests_expected_amount_check
      CHECK (expected_amount_minor IS NULL OR expected_amount_minor >= 0) NOT VALID;
    ALTER TABLE public.billing_checkout_requests VALIDATE CONSTRAINT billing_checkout_requests_expected_amount_check;
  END IF;
END
$$;

-- 3. billing_transactions: itemized subtotal, tax, and net amounts in minor units of `currency`.
ALTER TABLE public.billing_transactions
  ADD COLUMN IF NOT EXISTS subtotal_amount_minor integer,
  ADD COLUMN IF NOT EXISTS tax_amount_minor integer,
  ADD COLUMN IF NOT EXISTS net_amount_minor integer;

-- 4. business_number_charges: ISO 4217 currency alongside `monthly_price_cents` (minor units).
ALTER TABLE public.business_number_charges
  ADD COLUMN IF NOT EXISTS currency varchar(3) NOT NULL DEFAULT 'USD';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_constraint
    WHERE conrelid = 'public.business_number_charges'::regclass
      AND conname = 'business_number_charges_currency_iso_check'
  ) THEN
    ALTER TABLE public.business_number_charges
      ADD CONSTRAINT business_number_charges_currency_iso_check
      CHECK (currency ~ '^[A-Z]{3}$') NOT VALID;
    ALTER TABLE public.business_number_charges VALIDATE CONSTRAINT business_number_charges_currency_iso_check;
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION app.settle_claimed_number()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  v_agent_id uuid;
  v_country text;
  v_currency text;
BEGIN
  IF NEW.purpose = 'extra' THEN
    v_agent_id := NEW.agent_id;
  ELSIF NEW.purpose = 'replacement' AND NEW.replacing_phone_number_id IS NOT NULL THEN
    SELECT number.agent_id INTO v_agent_id
    FROM public.phone_numbers number
    WHERE number.id = NEW.replacing_phone_number_id AND number.business_id = NEW.business_id;
  END IF;

  IF v_agent_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.agents agent
    WHERE agent.business_id = NEW.business_id AND agent.id = v_agent_id AND agent.archived_at IS NULL
    FOR SHARE
  ) THEN
    UPDATE public.phone_numbers
    SET agent_id = v_agent_id, updated_at = now()
    WHERE id = NEW.phone_number_id AND business_id = NEW.business_id AND agent_id IS DISTINCT FROM v_agent_id;
  END IF;

  IF NEW.purpose = 'extra' AND NEW.monthly_price_cents IS NOT NULL THEN
    v_country := upper(COALESCE(NEW.selection_context->>'countryCode', ''));
    v_currency := upper(btrim(COALESCE(
      NEW.selection_context->>'currency',
      (SELECT account.currency FROM public.billing_accounts account WHERE account.business_id = NEW.business_id),
      'USD'
    )));
    IF v_currency !~ '^[A-Z]{3}$' THEN
      v_currency := 'USD';
    END IF;
    INSERT INTO public.business_number_charges (business_id, phone_number_id, claim_id, country_code, monthly_price_cents, currency, started_at)
      VALUES (
        NEW.business_id,
        NEW.phone_number_id,
        NEW.id,
        CASE WHEN v_country ~ '^[A-Z]{2}$' THEN v_country ELSE 'US' END,
        NEW.monthly_price_cents,
        v_currency,
        COALESCE(NEW.purchased_at, now())
      )
      ON CONFLICT (phone_number_id) DO NOTHING;
  ELSIF NEW.purpose = 'replacement' AND NEW.replacing_phone_number_id IS NOT NULL THEN
    INSERT INTO public.business_number_charges (business_id, phone_number_id, claim_id, country_code, monthly_price_cents, currency, started_at)
      SELECT charge.business_id, NEW.phone_number_id, NEW.id, charge.country_code, charge.monthly_price_cents, charge.currency, COALESCE(NEW.purchased_at, now())
      FROM public.business_number_charges charge
      WHERE charge.phone_number_id = NEW.replacing_phone_number_id AND charge.business_id = NEW.business_id
      ON CONFLICT (phone_number_id) DO NOTHING;
  END IF;
  RETURN NEW;
END
$$;
REVOKE ALL ON FUNCTION app.settle_claimed_number() FROM PUBLIC;

CREATE OR REPLACE FUNCTION app.start_registered_number_charge(target_business_id uuid, target_phone_number_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, app, pg_catalog AS $$
DECLARE
  claim public.onboarding_number_claim_events%ROWTYPE;
  v_price integer;
  v_country text;
  v_currency text;
  inserted_id uuid;
BEGIN
  IF NULLIF(current_setting('app.actor_type', true), '') IS DISTINCT FROM 'worker'
    OR target_business_id IS DISTINCT FROM NULLIF(current_setting('app.business_id', true), '')::uuid THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.businesses WHERE id = target_business_id AND deployment_mode = 'cloud') THEN RETURN false; END IF;
  SELECT * INTO claim FROM public.onboarding_number_claim_events
    WHERE business_id = target_business_id AND phone_number_id = target_phone_number_id AND selection_context ? 'registrationId'
    ORDER BY reserved_at DESC LIMIT 1;
  IF NOT FOUND OR jsonb_typeof(claim.selection_context->'monthlyPriceCents') <> 'number' THEN RETURN false; END IF;
  v_price := (claim.selection_context->>'monthlyPriceCents')::integer;
  v_country := upper(COALESCE(claim.selection_context->>'countryCode', ''));
  v_currency := upper(btrim(COALESCE(
    claim.selection_context->>'currency',
    (SELECT account.currency FROM public.billing_accounts account WHERE account.business_id = target_business_id),
    'USD'
  )));
  IF v_currency !~ '^[A-Z]{3}$' THEN
    v_currency := 'USD';
  END IF;
  IF v_price < 0 OR v_country !~ '^[A-Z]{2}$' THEN RETURN false; END IF;
  INSERT INTO public.business_number_charges (business_id, phone_number_id, claim_id, country_code, monthly_price_cents, currency, started_at, billed_at_cost)
    VALUES (target_business_id, target_phone_number_id, claim.id, v_country, v_price, v_currency, now(), true)
    ON CONFLICT (phone_number_id) DO NOTHING
    RETURNING id INTO inserted_id;
  RETURN inserted_id IS NOT NULL;
END $$;
REVOKE ALL ON FUNCTION app.start_registered_number_charge(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app.start_registered_number_charge(uuid, uuid) TO lobbystack_worker;

-- 5. Platform super-admin snapshot: group revenue strictly by ISO 4217 currency (never summing across currencies).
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
  v_revenue_30d_by_currency jsonb;
  v_revenue_total_by_currency jsonb;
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

  SELECT COALESCE(jsonb_agg(row_to_json(r)::jsonb), '[]'::jsonb)
  INTO v_revenue_30d_by_currency
  FROM (
    SELECT
      upper(btrim(bt.currency)) AS currency,
      COALESCE(sum(bt.amount_cents), 0)::bigint AS "grossMinor",
      COALESCE(sum(bt.refunded_amount_cents), 0)::bigint AS "refundedMinor",
      COALESCE(sum(COALESCE(bt.tax_amount_minor, 0)), 0)::bigint AS "taxMinor",
      COALESCE(sum(bt.amount_cents - bt.refunded_amount_cents), 0)::bigint AS "netMinor",
      count(*)::int AS "orderCount"
    FROM public.billing_transactions bt
    WHERE bt.status IN ('paid', 'partially_refunded', 'refunded')
      AND bt.kind = 'order'
      AND bt.occurred_at >= now() - interval '30 days'
    GROUP BY upper(btrim(bt.currency))
    ORDER BY upper(btrim(bt.currency)) ASC
  ) r;

  SELECT COALESCE(jsonb_agg(row_to_json(r)::jsonb), '[]'::jsonb)
  INTO v_revenue_total_by_currency
  FROM (
    SELECT
      upper(btrim(bt.currency)) AS currency,
      COALESCE(sum(bt.amount_cents), 0)::bigint AS "grossMinor",
      COALESCE(sum(bt.refunded_amount_cents), 0)::bigint AS "refundedMinor",
      COALESCE(sum(COALESCE(bt.tax_amount_minor, 0)), 0)::bigint AS "taxMinor",
      COALESCE(sum(bt.amount_cents - bt.refunded_amount_cents), 0)::bigint AS "netMinor",
      count(*)::int AS "orderCount"
    FROM public.billing_transactions bt
    WHERE bt.status IN ('paid', 'partially_refunded', 'refunded')
      AND bt.kind = 'order'
    GROUP BY upper(btrim(bt.currency))
    ORDER BY upper(btrim(bt.currency)) ASC
  ) r;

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
      WHERE bt.status IN ('paid', 'partially_refunded', 'refunded')
        AND bt.kind = 'order'
        AND lower(btrim(bt.currency)) = 'usd'
        AND bt.occurred_at >= now() - interval '30 days'
    ),
    'totalNetRevenueCents', (
      SELECT COALESCE(sum(bt.amount_cents - bt.refunded_amount_cents), 0)::bigint
      FROM public.billing_transactions bt
      WHERE bt.status IN ('paid', 'partially_refunded', 'refunded')
        AND bt.kind = 'order'
        AND lower(btrim(bt.currency)) = 'usd'
    ),
    'revenueByCurrency30d', v_revenue_30d_by_currency,
    'revenueByCurrencyTotal', v_revenue_total_by_currency,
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
      COALESCE(ba.currency, 'USD') AS "billingCurrency",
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
      COALESCE(ba.currency, 'USD') AS currency,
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
      bt.tax_amount_minor AS "taxAmountMinor",
      bt.subtotal_amount_minor AS "subtotalAmountMinor",
      upper(btrim(bt.currency)) AS currency,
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
