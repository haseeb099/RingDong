import {
  createPolarCore,
  type ClientBase,
  type models,
} from "@polar-sh/sdk/2026-10";
import {
  assertCertificationBillingSandbox,
  assertCertificationRecipient,
  type PolarSubscriptionPage,
  type PolarSubscriptionSnapshot,
} from "@lobbystack/shared";

export const POLAR_API_VERSION = "2026-10" as const;

export type PolarBillingConfig = {
  accessToken: string;
  organizationId: string;
  baseUrl?: string;
};

export type PolarTaxBehavior = models.TaxBehaviorOption;
export type PolarProrationBehavior = models.SubscriptionProrationBehavior;
export type PolarPresentmentCurrency = models.PresentmentCurrency;

export type PolarFixedPriceSnapshot = {
  id: string;
  /** Uppercase ISO 4217 currency code, e.g. "GBP", "EUR", "USD", "JPY". */
  currency: string;
  /** Integer minor units in `currency` (zero-decimal for JPY, two-decimal for GBP/EUR/USD). */
  amountMinor: number;
  taxBehavior: PolarTaxBehavior | null;
};

export type PolarMeteredPriceSnapshot = {
  id: string;
  /** Uppercase ISO 4217 currency code. */
  currency: string;
  meterId: string;
  meterName: string | null;
  /** Parsed minor-unit rate (supports fractional minor units when configured in Polar). */
  unitAmountMinor: number;
  unitAmountRaw: string;
  capAmountMinor: number | null;
  taxBehavior: PolarTaxBehavior | null;
};

export type PolarProductSnapshot = {
  id: string;
  name: string;
  isRecurring: boolean;
  isArchived: boolean;
  recurringInterval: "day" | "week" | "month" | "year" | null;
  recurringIntervalCount: number | null;
  fixedPrices: PolarFixedPriceSnapshot[];
  meteredPrices: PolarMeteredPriceSnapshot[];
  /**
   * Sorted uppercase ISO 4217 currencies valid for checkout on this product.
   * Polar requires every currency enabled on a product to define the same price
   * set (fixed price plus all meters attached to the product).
   */
  supportedCurrencies: string[];
};

export type PolarCheckoutInput = {
  productId: string;
  customerEmail: string;
  externalCustomerId: string;
  successUrl: string;
  returnUrl: string;
  /** Validated ISO 4217 currency code (e.g. "GBP" or "gbp"). Sent lowercase to Polar. */
  currency?: string | null;
  /** Trusted end-user IP forwarded so Polar resolves tax jurisdiction and country accurately. */
  customerIpAddress?: string | null;
  /** Optional ISO 3166-1 alpha-2 billing country code when pre-known. */
  billingCountry?: string | null;
  metadata?: Record<string, string | number | boolean>;
  idempotencyKey?: string;
  timeoutMs?: number;
};

export type PolarCheckoutSession = {
  checkoutUrl: string;
  checkoutId: string;
  currency?: string;
  amountMinor?: number;
  netAmountMinor?: number;
  taxAmountMinor?: number;
  totalAmountMinor?: number;
};

/** What Polar said went wrong, with no customer data and whether trying again may work. */
export class PolarRequestError extends Error {
  readonly status: number | null;
  readonly type: string | null;
  readonly detail: string | null;
  readonly transient: boolean;

  constructor(input: { status: number | null; type?: string | null; detail?: string | null; transient: boolean }) {
    const reason = [input.type, input.detail].filter(Boolean).join(": ") || null;
    const message = input.status === null
      ? `Polar request failed${reason ? ` (${reason})` : ""}.`
      : `Polar request failed with status ${input.status}${reason ? ` (${reason})` : ""}.`;
    super(message);
    this.name = "PolarRequestError";
    this.status = input.status;
    this.type = input.type ?? null;
    this.detail = input.detail ?? null;
    this.transient = input.transient;
  }
}

const emailPattern = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const uuidPattern = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const prefixedIdPattern = /\b(cus|sub|evt|checkout|prod|org|price|mtr|meter|member)_[A-Za-z0-9]+\b/g;

/** Keeps an error message out of logs and the database when Polar echoes an address or an id. */
function redactPolarText(value: string): string {
  return value
    .replace(emailPattern, "[redacted-email]")
    .replace(uuidPattern, "[redacted-id]")
    .replace(prefixedIdPattern, (_match, prefix: string) => `${prefix}_[redacted]`)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

function textValue(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const messages = value.map((entry) => textValue(entry)).filter((entry): entry is string => Boolean(entry));
    return messages.length > 0 ? messages.join("; ") : null;
  }
  if (typeof value === "object" && value !== null) {
    const record = value as Record<string, unknown>;
    return textValue(record.message) ?? textValue(record.msg) ?? textValue(record.type);
  }
  return null;
}

async function readErrorBody(response: Response): Promise<Record<string, unknown> | null> {
  const text = typeof response.text === "function" ? await response.text().catch(() => "") : "";
  if (!text.trim()) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    return typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : null;
  } catch {
    // A gateway's HTML or a plain sentence still says something, if briefly.
    return { detail: text };
  }
}

function errorFromStatus(status: number, body: Record<string, unknown> | null): PolarRequestError {
  const type = textValue(body?.error) ?? textValue(body?.type);
  const detail = textValue(body?.detail) ?? (type ? null : textValue(body?.message));
  return new PolarRequestError({
    status,
    type: type ? redactPolarText(type) : null,
    detail: detail ? redactPolarText(detail) : null,
    transient: status === 429 || status >= 500,
  });
}

function buildCoreClient(config: PolarBillingConfig): { core: ClientBase; baseUrl: string } {
  const baseUrl = config.baseUrl ?? "https://api.polar.sh";
  const core = createPolarCore({
    accessToken: config.accessToken,
    organizationId: config.organizationId,
    baseUrl,
    timeout: 15,
  });
  return { core, baseUrl };
}

async function sendSdkRequest(
  core: ClientBase,
  baseUrl: string,
  method: string,
  path: string,
  options: {
    pathParams?: Record<string, string | number | boolean>;
    queryParams?: Record<string, string | string[] | number | number[] | boolean | boolean[] | null | undefined>;
    body?: unknown;
    headers?: Record<string, string>;
    timeoutMs?: number;
  } = {},
): Promise<Response> {
  assertCertificationBillingSandbox(baseUrl);
  const [fullUrl, requestInit] = core.buildRequest(
    method,
    path,
    options.pathParams,
    options.queryParams,
    options.body,
  );
  const headers = new Headers(requestInit.headers);
  if (options.headers) {
    for (const [key, value] of Object.entries(options.headers)) {
      headers.set(key, value);
    }
  }
  try {
    return await fetch(fullUrl, {
      ...requestInit,
      headers,
      signal: AbortSignal.timeout(options.timeoutMs ?? 15_000),
    });
  } catch (error) {
    const timedOut = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    throw new PolarRequestError({
      status: null,
      detail: timedOut ? "timed out" : redactPolarText(error instanceof Error ? error.message : "network error"),
      transient: true,
    });
  }
}

async function sendSdkJsonRequest<T>(
  core: ClientBase,
  baseUrl: string,
  method: string,
  path: string,
  options: Parameters<typeof sendSdkRequest>[4] = {},
): Promise<T> {
  const response = await sendSdkRequest(core, baseUrl, method, path, options);
  if (!response.ok) throw errorFromStatus(response.status, await readErrorBody(response));
  return (await response.json()) as T;
}

function normalizeUpperCurrency(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().toUpperCase();
  return /^[A-Z]{3}$/.test(trimmed) ? trimmed : null;
}

function normalizeTaxBehavior(value: unknown): PolarTaxBehavior | null {
  return value === "location" || value === "inclusive" || value === "exclusive" ? value : null;
}

function parseProductSnapshot(raw: unknown): PolarProductSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const id = stringOrNull(record.id);
  if (!id) return null;

  const fixedPrices: PolarFixedPriceSnapshot[] = [];
  const meteredPrices: PolarMeteredPriceSnapshot[] = [];
  const rawPrices = Array.isArray(record.prices) ? record.prices : [];

  for (const entry of rawPrices) {
    if (!entry || typeof entry !== "object") continue;
    const price = entry as Record<string, unknown>;
    if (price.is_archived === true) continue;
    const priceId = stringOrNull(price.id);
    const currency = normalizeUpperCurrency(price.price_currency);
    if (!priceId || !currency) continue;
    const taxBehavior = normalizeTaxBehavior(price.tax_behavior);

    if (price.amount_type === "fixed" && typeof price.price_amount === "number" && Number.isInteger(price.price_amount)) {
      fixedPrices.push({
        id: priceId,
        currency,
        amountMinor: price.price_amount,
        taxBehavior,
      });
    } else if (price.amount_type === "metered_unit") {
      const meterId = stringOrNull(price.meter_id);
      const unitAmountRaw = typeof price.unit_amount === "string"
        ? price.unit_amount
        : typeof price.unit_amount === "number"
          ? String(price.unit_amount)
          : null;
      const unitAmountMinor = unitAmountRaw !== null ? Number(unitAmountRaw) : Number.NaN;
      if (!meterId || !Number.isFinite(unitAmountMinor)) continue;
      const meterObj = price.meter && typeof price.meter === "object" ? (price.meter as Record<string, unknown>) : null;
      meteredPrices.push({
        id: priceId,
        currency,
        meterId,
        meterName: meterObj ? stringOrNull(meterObj.name) : null,
        unitAmountMinor,
        unitAmountRaw: unitAmountRaw!,
        capAmountMinor: typeof price.cap_amount === "number" ? price.cap_amount : null,
        taxBehavior,
      });
    }
  }

  const requiredMeterIds = new Set(meteredPrices.map((price) => price.meterId));
  const candidateCurrencies = new Set<string>();
  if (fixedPrices.length > 0) {
    for (const fixed of fixedPrices) candidateCurrencies.add(fixed.currency);
  } else {
    for (const metered of meteredPrices) candidateCurrencies.add(metered.currency);
  }

  const supportedCurrencies = [...candidateCurrencies]
    .filter((currency) => {
      if (fixedPrices.length > 0 && !fixedPrices.some((price) => price.currency === currency)) {
        return false;
      }
      for (const meterId of requiredMeterIds) {
        if (!meteredPrices.some((price) => price.currency === currency && price.meterId === meterId)) {
          return false;
        }
      }
      return true;
    })
    .sort();

  const interval = record.recurring_interval;
  const recurringInterval = interval === "day" || interval === "week" || interval === "month" || interval === "year"
    ? interval
    : null;

  return {
    id,
    name: stringOrNull(record.name) ?? id,
    isRecurring: record.is_recurring === true,
    isArchived: record.is_archived === true,
    recurringInterval,
    recurringIntervalCount: typeof record.recurring_interval_count === "number" ? record.recurring_interval_count : null,
    fixedPrices,
    meteredPrices,
    supportedCurrencies,
  };
}

function parseCheckoutSession(raw: Record<string, unknown>): PolarCheckoutSession {
  const currency = normalizeUpperCurrency(raw.currency);
  return {
    checkoutUrl: String(raw.url),
    checkoutId: String(raw.id),
    ...(currency ? { currency } : {}),
    ...(typeof raw.amount === "number" ? { amountMinor: raw.amount } : {}),
    ...(typeof raw.net_amount === "number" ? { netAmountMinor: raw.net_amount } : {}),
    ...(typeof raw.tax_amount === "number" ? { taxAmountMinor: raw.tax_amount } : {}),
    ...(typeof raw.total_amount === "number" ? { totalAmountMinor: raw.total_amount } : {}),
  };
}

export class PolarBillingProvider {
  private readonly core: ClientBase;
  private readonly baseUrl: string;

  constructor(private readonly config: PolarBillingConfig) {
    const built = buildCoreClient(config);
    this.core = built.core;
    this.baseUrl = built.baseUrl;
  }

  /** Creates a checkout session using Polar API 2026-10 (`POST /v1/checkouts/`). */
  async createCheckout(input: PolarCheckoutInput): Promise<PolarCheckoutSession> {
    assertCertificationRecipient("email", input.customerEmail);
    const normalizedCurrency = normalizeUpperCurrency(input.currency);
    const normalizedCountry = typeof input.billingCountry === "string" && /^[A-Za-z]{2}$/.test(input.billingCountry.trim())
      ? input.billingCountry.trim().toUpperCase()
      : null;
    const customerIp = typeof input.customerIpAddress === "string" && input.customerIpAddress.trim().length > 0
      ? input.customerIpAddress.trim()
      : null;

    const payload: models.CheckoutCreate = {
      products: [input.productId],
      customer_email: input.customerEmail,
      external_customer_id: input.externalCustomerId,
      success_url: input.successUrl,
      return_url: input.returnUrl,
      customer_metadata: { externalCustomerId: input.externalCustomerId },
      ...(normalizedCurrency ? { currency: normalizedCurrency.toLowerCase() as PolarPresentmentCurrency } : {}),
      ...(customerIp ? { customer_ip_address: customerIp } : {}),
      ...(normalizedCountry
        ? { customer_billing_address: { country: normalizedCountry as models.AddressInput["country"] } }
        : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    };

    const result = await sendSdkJsonRequest<Record<string, unknown>>(
      this.core,
      this.baseUrl,
      "POST",
      "/v1/checkouts/",
      {
        body: payload,
        ...(input.idempotencyKey ? { headers: { "idempotency-key": input.idempotencyKey } } : {}),
        ...(input.timeoutMs !== undefined ? { timeoutMs: input.timeoutMs } : {}),
      },
    );
    return parseCheckoutSession(result);
  }

  /** Reads an existing Polar checkout session (`GET /v1/checkouts/{id}`). */
  async getCheckout(input: { checkoutId: string }): Promise<PolarCheckoutSession> {
    const result = await sendSdkJsonRequest<Record<string, unknown>>(
      this.core,
      this.baseUrl,
      "GET",
      "/v1/checkouts/{id}",
      { pathParams: { id: input.checkoutId } },
    );
    return parseCheckoutSession(result);
  }

  /** Reads authoritative prices and currencies for a single Polar product (`GET /v1/products/{id}`). */
  async getProduct(input: { productId: string; timeoutMs?: number }): Promise<PolarProductSnapshot> {
    const raw = await sendSdkJsonRequest<unknown>(
      this.core,
      this.baseUrl,
      "GET",
      "/v1/products/{id}",
      {
        pathParams: { id: input.productId },
        ...(input.timeoutMs !== undefined ? { timeoutMs: input.timeoutMs } : {}),
      },
    );
    const parsed = parseProductSnapshot(raw);
    if (!parsed) {
      throw new PolarRequestError({
        status: 502,
        detail: "invalid product payload",
        transient: true,
      });
    }
    return parsed;
  }

  /** Lists non-archived Polar products for the configured organization (`GET /v1/products/`). */
  async listProducts(input: { productIds?: string[]; includeArchived?: boolean; timeoutMs?: number } = {}): Promise<PolarProductSnapshot[]> {
    if (input.productIds && input.productIds.length === 0) return [];
    const body = await sendSdkJsonRequest<{ items?: unknown }>(
      this.core,
      this.baseUrl,
      "GET",
      "/v1/products/",
      {
        queryParams: {
          organization_id: this.config.organizationId,
          ...(input.productIds ? { id: input.productIds } : {}),
          ...(input.includeArchived ? {} : { is_archived: false }),
          limit: 100,
        },
        ...(input.timeoutMs !== undefined ? { timeoutMs: input.timeoutMs } : {}),
      },
    );
    return Array.isArray(body.items)
      ? body.items.flatMap((item) => parseProductSnapshot(item) ?? [])
      : [];
  }

  async recordUsage(input: {
    eventName: string;
    externalCustomerId: string;
    quantity: number;
    timestamp: string;
    idempotencyKey: string;
    businessId: string;
    usageKind: string;
  }): Promise<void> {
    await sendSdkJsonRequest(this.core, this.baseUrl, "POST", "/v1/events/ingest", {
      body: {
        events: [
          {
            name: input.eventName,
            external_customer_id: input.externalCustomerId,
            external_id: input.idempotencyKey,
            timestamp: input.timestamp,
            metadata: {
              quantity: input.quantity,
              businessId: input.businessId,
              usageKind: input.usageKind,
            },
          },
        ],
      },
    });
  }

  // Polar's own customer ID, because an account migrated from Convex can carry a different external ID.
  async createCustomerPortalSession(input: { customerId: string; returnUrl: string }): Promise<{ url: string }> {
    // Polar requires a member for team customers, which every account migrated from Convex is; the owner manages billing.
    const owners = await sendSdkJsonRequest<{ items: Array<{ id: string }> }>(
      this.core,
      this.baseUrl,
      "GET",
      "/v1/customers/{id}/members",
      {
        pathParams: { id: input.customerId },
        queryParams: { role: "owner", limit: 1 },
      },
    );
    const memberId = owners.items[0]?.id;
    const result = await sendSdkJsonRequest<{ customer_portal_url: string }>(
      this.core,
      this.baseUrl,
      "POST",
      "/v1/customer-sessions/",
      {
        body: {
          customer_id: input.customerId,
          ...(memberId ? { member_id: memberId } : {}),
          return_url: input.returnUrl,
        },
      },
    );
    return { url: result.customer_portal_url };
  }

  /** Reads a Polar subscription (`GET /v1/subscriptions/{id}`). */
  async getSubscription(input: { subscriptionId: string }): Promise<PolarSubscriptionSnapshot> {
    const raw = await sendSdkJsonRequest<unknown>(
      this.core,
      this.baseUrl,
      "GET",
      "/v1/subscriptions/{id}",
      { pathParams: { id: input.subscriptionId } },
    );
    const snapshot = subscriptionSnapshot(raw);
    if (!snapshot) {
      throw new PolarRequestError({
        status: 502,
        detail: "invalid subscription payload",
        transient: true,
      });
    }
    return snapshot;
  }

  /**
   * Upgrades or downgrades an active Polar subscription in place (`PATCH /v1/subscriptions/{id}`).
   * Polar preserves the subscription's locked currency and requires the target product to define a price in that currency.
   */
  async updateSubscriptionPlan(input: {
    subscriptionId: string;
    productId: string;
    prorationBehavior?: PolarProrationBehavior;
  }): Promise<{
    subscriptionId: string;
    productId: string | null;
    status: string;
    currency: string | null;
    amountMinor: number | null;
    currentPeriodEnd: string | null;
  }> {
    const payload: models.SubscriptionUpdate = {
      product_id: input.productId,
      ...(input.prorationBehavior ? { proration_behavior: input.prorationBehavior } : {}),
    };
    const result = await sendSdkJsonRequest<Record<string, unknown>>(
      this.core,
      this.baseUrl,
      "PATCH",
      "/v1/subscriptions/{id}",
      {
        pathParams: { id: input.subscriptionId },
        body: payload,
      },
    );
    return {
      subscriptionId: stringOrNull(result.id) ?? input.subscriptionId,
      productId: stringOrNull(result.product_id),
      status: stringOrNull(result.status) ?? "active",
      currency: normalizeUpperCurrency(result.currency),
      amountMinor: typeof result.amount === "number" ? result.amount : null,
      currentPeriodEnd: stringOrNull(result.current_period_end),
    };
  }

  /** Ends the subscription when its current period ends. Returns when that is. */
  async cancelSubscriptionAtPeriodEnd(input: {
    subscriptionId: string;
    reason?: PolarCancellationReason;
    comment?: string;
  }): Promise<{ endsAt: string | null }> {
    const result = await sendSdkJsonRequest<{ ends_at?: string | null; current_period_end?: string | null }>(
      this.core,
      this.baseUrl,
      "PATCH",
      "/v1/subscriptions/{id}",
      {
        pathParams: { id: input.subscriptionId },
        body: {
          cancel_at_period_end: true,
          ...(input.reason ? { customer_cancellation_reason: input.reason } : {}),
          ...(input.comment ? { customer_cancellation_comment: input.comment } : {}),
        },
      },
    );
    return { endsAt: result.ends_at ?? result.current_period_end ?? null };
  }

  /** Sets whether the subscription ends when its current period ends, so false takes a cancellation back. */
  async setCancelAtPeriodEnd(input: { subscriptionId: string; cancelAtPeriodEnd: boolean }): Promise<void> {
    await sendSdkJsonRequest(this.core, this.baseUrl, "PATCH", "/v1/subscriptions/{id}", {
      pathParams: { id: input.subscriptionId },
      body: { cancel_at_period_end: input.cancelAtPeriodEnd },
    });
  }

  /** Ends the subscription now, with no further charge. A subscription that already ended, or that Polar no longer has, counts as done. */
  async revokeSubscription(input: { subscriptionId: string }): Promise<void> {
    const response = await sendSdkRequest(this.core, this.baseUrl, "DELETE", "/v1/subscriptions/{id}", {
      pathParams: { id: input.subscriptionId },
    });
    if (response.ok || response.status === 404) return;
    // Polar answers an ended subscription with 403, as it does a token that may not revoke, so only its own error type counts.
    const problem = await readErrorBody(response);
    if (response.status === 403 && problem?.error === "AlreadyCanceledSubscription") return;
    throw errorFromStatus(response.status, problem);
  }
}

/** Read-only Polar product catalog reader (`products:read` scope). Never writes. */
export class PolarCatalogReader {
  private readonly core: ClientBase;
  private readonly baseUrl: string;

  constructor(private readonly config: PolarBillingConfig) {
    const built = buildCoreClient(config);
    this.core = built.core;
    this.baseUrl = built.baseUrl;
  }

  async getProduct(input: { productId: string; timeoutMs?: number }): Promise<PolarProductSnapshot> {
    const raw = await sendSdkJsonRequest<unknown>(
      this.core,
      this.baseUrl,
      "GET",
      "/v1/products/{id}",
      {
        pathParams: { id: input.productId },
        ...(input.timeoutMs !== undefined ? { timeoutMs: input.timeoutMs } : {}),
      },
    );
    const parsed = parseProductSnapshot(raw);
    if (!parsed) {
      throw new PolarRequestError({
        status: 502,
        detail: "invalid product payload",
        transient: true,
      });
    }
    return parsed;
  }

  async listProducts(input: { productIds?: string[]; includeArchived?: boolean; timeoutMs?: number } = {}): Promise<PolarProductSnapshot[]> {
    if (input.productIds && input.productIds.length === 0) return [];
    const body = await sendSdkJsonRequest<{ items?: unknown }>(
      this.core,
      this.baseUrl,
      "GET",
      "/v1/products/",
      {
        queryParams: {
          organization_id: this.config.organizationId,
          ...(input.productIds ? { id: input.productIds } : {}),
          ...(input.includeArchived ? {} : { is_archived: false }),
          limit: 100,
        },
        ...(input.timeoutMs !== undefined ? { timeoutMs: input.timeoutMs } : {}),
      },
    );
    return Array.isArray(body.items)
      ? body.items.flatMap((item) => parseProductSnapshot(item) ?? [])
      : [];
  }
}

// The reconciliation report and the billing sync read subscriptions in this shape.
export type { PolarSubscriptionPage, PolarSubscriptionSnapshot } from "@lobbystack/shared";

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function subscriptionSnapshot(value: unknown): PolarSubscriptionSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = stringOrNull(row.id);
  if (!id) return null;
  const customer = row.customer && typeof row.customer === "object" ? (row.customer as Record<string, unknown>) : {};
  const metadata = customer.metadata && typeof customer.metadata === "object" ? (customer.metadata as Record<string, unknown>) : {};
  const currency = normalizeUpperCurrency(row.currency);
  const amountMinor = typeof row.amount === "number" && Number.isInteger(row.amount) ? row.amount : null;
  return {
    id,
    status: stringOrNull(row.status) ?? "unknown",
    productId: stringOrNull(row.product_id),
    customerId: stringOrNull(row.customer_id) ?? stringOrNull(customer.id),
    customerExternalId: stringOrNull(customer.external_id),
    customerMetadata: Object.fromEntries(
      Object.entries(metadata).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
    ),
    currentPeriodEnd: stringOrNull(row.current_period_end),
    startedAt: stringOrNull(row.started_at),
    endedAt: stringOrNull(row.ended_at),
    endsAt: stringOrNull(row.ends_at),
    modifiedAt: stringOrNull(row.modified_at),
    cancelAtPeriodEnd: row.cancel_at_period_end === true,
    ...(currency ? { currency } : {}),
    ...(amountMinor !== null ? { amountMinor } : {}),
  };
}

/** Reads the organization's subscriptions, one page at a time. It never writes. */
export class PolarSubscriptionReader {
  constructor(private readonly config: PolarBillingConfig) {}

  /** One page of every subscription, whatever its status, oldest first so a new one can't shift later pages. */
  async listSubscriptions(input: { page: number; limit?: number }): Promise<PolarSubscriptionPage> {
    const { core, baseUrl } = buildCoreClient(this.config);
    const body = await sendSdkJsonRequest<{
      items?: unknown;
      pagination?: { total_count?: unknown; max_page?: unknown };
    }>(core, baseUrl, "GET", "/v1/subscriptions/", {
      queryParams: {
        organization_id: this.config.organizationId,
        page: input.page,
        limit: input.limit ?? 100,
        sorting: "started_at",
      },
    });
    const items = Array.isArray(body.items) ? body.items.flatMap((item) => subscriptionSnapshot(item) ?? []) : [];
    const totalCount = typeof body.pagination?.total_count === "number" ? body.pagination.total_count : items.length;
    const maxPage = typeof body.pagination?.max_page === "number" ? body.pagination.max_page : input.page;
    return { items, totalCount, maxPage };
  }
}

/** Polar's customer_cancellation_reason values. */
export type PolarCancellationReason = models.CustomerCancellationReason;
