/**
 * Paid support for people who run the software on their own servers. The
 * software is the same MIT-licensed release either way; these plans sell help.
 * Buyers pay through Polar checkout links and need no hosted account. A hosted
 * customer can buy one too, so a support subscription may share a Polar
 * customer with a hosted plan or a partner tier, but it never sells either.
 *
 * Checkout links and product IDs are per deployment. The prices below are the
 * catalog. Links stay empty until SELF_HOSTED_SUPPORT_*_CHECKOUT_URL is set,
 * and a product ID in SELF_HOSTED_SUPPORT_*_PRODUCT_ID replaces the built-in
 * one for that slot. The built-in IDs name one Polar catalog; a new deployment
 * sets its own before it publishes a checkout link.
 */

export const selfHostedSupportAudiences = ["business", "white_label"] as const;
export type SelfHostedSupportAudience = (typeof selfHostedSupportAudiences)[number];

export const selfHostedSupportTiers = ["premium", "enterprise"] as const;
export type SelfHostedSupportTier = (typeof selfHostedSupportTiers)[number];

export type SelfHostedSupportPlan = {
  /** A business plan charges for each business the install runs; a white-label plan is one price per agency. */
  perBusiness: boolean;
  monthlyChargeCents: number;
  annualChargeCents: number;
  annualEffectiveMonthlyChargeCents: number;
  /** The Polar products, one per billing interval. Checkout links are separate and come from the environment. */
  productIds: { monthly: string; annual: string };
};

// Built-in product IDs. A deployment that sells its own support sets
// SELF_HOSTED_SUPPORT_*_PRODUCT_ID, which replaces the matching ID here.
// Checkout links are never taken from this catalog.
export const selfHostedSupportCatalog = {
  business: {
    premium: {
      perBusiness: true,
      monthlyChargeCents: 2_500,
      annualChargeCents: 24_000,
      annualEffectiveMonthlyChargeCents: 2_000,
      productIds: {
        monthly: "2dc10b8c-7288-4c85-a915-c78e69a13af9",
        annual: "799478d8-e5ac-4f0b-ab3b-74593be0c246",
      },
    },
    enterprise: {
      perBusiness: true,
      monthlyChargeCents: 10_000,
      annualChargeCents: 96_000,
      annualEffectiveMonthlyChargeCents: 8_000,
      productIds: {
        monthly: "ed726acb-327b-4354-98b4-ed6ed537bfca",
        annual: "32b99616-10d6-4310-b3b5-fba546f3ef9a",
      },
    },
  },
  white_label: {
    premium: {
      perBusiness: false,
      monthlyChargeCents: 19_900,
      annualChargeCents: 190_800,
      annualEffectiveMonthlyChargeCents: 15_900,
      productIds: {
        monthly: "11ab2d02-a724-4b17-aab5-5ed26808b774",
        annual: "161b76f8-a620-4973-99a3-2d8a0b4c7b40",
      },
    },
    enterprise: {
      perBusiness: false,
      monthlyChargeCents: 49_900,
      annualChargeCents: 478_800,
      annualEffectiveMonthlyChargeCents: 39_900,
      productIds: {
        monthly: "477c31bd-3070-4398-847a-53e9394ff647",
        annual: "bd6b5806-2304-4cc6-913c-95c9c2560ee4",
      },
    },
  },
} as const satisfies Record<SelfHostedSupportAudience, Record<SelfHostedSupportTier, SelfHostedSupportPlan>>;

export type SelfHostedSupportProduct = {
  audience: SelfHostedSupportAudience;
  tier: SelfHostedSupportTier;
  billingInterval: "monthly" | "annual";
};

type SupportEnv = Record<string, string | undefined>;
type BillingInterval = SelfHostedSupportProduct["billingInterval"];

/** Env prefix for one plan and interval, shared by the checkout URL and the product ID. */
const supportSettingPrefix = {
  business: {
    premium: { monthly: "SELF_HOSTED_SUPPORT_BUSINESS_PREMIUM_MONTHLY", annual: "SELF_HOSTED_SUPPORT_BUSINESS_PREMIUM_ANNUAL" },
    enterprise: { monthly: "SELF_HOSTED_SUPPORT_BUSINESS_ENTERPRISE_MONTHLY", annual: "SELF_HOSTED_SUPPORT_BUSINESS_ENTERPRISE_ANNUAL" },
  },
  white_label: {
    premium: { monthly: "SELF_HOSTED_SUPPORT_WHITE_LABEL_PREMIUM_MONTHLY", annual: "SELF_HOSTED_SUPPORT_WHITE_LABEL_PREMIUM_ANNUAL" },
    enterprise: { monthly: "SELF_HOSTED_SUPPORT_WHITE_LABEL_ENTERPRISE_MONTHLY", annual: "SELF_HOSTED_SUPPORT_WHITE_LABEL_ENTERPRISE_ANNUAL" },
  },
} as const satisfies Record<SelfHostedSupportAudience, Record<SelfHostedSupportTier, Record<BillingInterval, string>>>;

function httpsUrl(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

/** Checkout links for one support plan. Both are empty until the deployment sets them. */
export function selfHostedSupportCheckoutUrls(
  audience: SelfHostedSupportAudience,
  tier: SelfHostedSupportTier,
  env: SupportEnv = process.env,
): { monthly: string; annual: string } {
  const prefix = supportSettingPrefix[audience][tier];
  return {
    monthly: httpsUrl(env[`${prefix.monthly}_CHECKOUT_URL`]),
    annual: httpsUrl(env[`${prefix.annual}_CHECKOUT_URL`]),
  };
}

function resolvedProductId(audience: SelfHostedSupportAudience, tier: SelfHostedSupportTier, billingInterval: BillingInterval, env: SupportEnv): string {
  const override = env[`${supportSettingPrefix[audience][tier][billingInterval]}_PRODUCT_ID`]?.trim();
  return override || selfHostedSupportCatalog[audience][tier].productIds[billingInterval];
}

/** The support plan a Polar product sells, or null for any other product. */
export function selfHostedSupportProduct(productId: string | undefined | null, env: SupportEnv = process.env): SelfHostedSupportProduct | null {
  if (!productId) return null;
  for (const audience of selfHostedSupportAudiences) {
    for (const tier of selfHostedSupportTiers) {
      for (const billingInterval of ["monthly", "annual"] as const) {
        if (resolvedProductId(audience, tier, billingInterval, env) === productId) return { audience, tier, billingInterval };
      }
    }
  }
  return null;
}

/** Whether a Polar product sells self-hosted support rather than a hosted plan or tier. */
export function isSelfHostedSupportProduct(productId: string | undefined | null, env: SupportEnv = process.env): boolean {
  return selfHostedSupportProduct(productId, env) !== null;
}
