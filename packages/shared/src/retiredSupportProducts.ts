/**
 * Support subscriptions RINGTOZ no longer sells. Customers who bought one keep
 * it until it ends, so their Polar products still have to be recognized: a
 * support subscription sells no plan or tier, and may share a Polar customer
 * with a hosted plan or a partner tier. Reconcile reads the match to keep it
 * from changing either.
 *
 * A webhook matches a retired product only when its
 * SELF_HOSTED_SUPPORT_*_PRODUCT_ID setting names that product. Nothing is
 * recognized while those settings are unset.
 */

export const retiredSupportAudiences = ["business", "white_label"] as const;
export type RetiredSupportAudience = (typeof retiredSupportAudiences)[number];

export const retiredSupportTiers = ["premium", "enterprise"] as const;
export type RetiredSupportTier = (typeof retiredSupportTiers)[number];

export type RetiredSupportProduct = {
  audience: RetiredSupportAudience;
  tier: RetiredSupportTier;
  billingInterval: "monthly" | "annual";
};

type SupportEnv = Record<string, string | undefined>;

function productIdSetting(product: RetiredSupportProduct): string {
  return `SELF_HOSTED_SUPPORT_${product.audience.toUpperCase()}_${product.tier.toUpperCase()}_${product.billingInterval.toUpperCase()}_PRODUCT_ID`;
}

/** The retired support subscription a Polar product sold, or null for any other product. */
export function retiredSupportProduct(productId: string | undefined | null, env: SupportEnv = process.env): RetiredSupportProduct | null {
  if (!productId) return null;
  for (const audience of retiredSupportAudiences) {
    for (const tier of retiredSupportTiers) {
      for (const billingInterval of ["monthly", "annual"] as const) {
        const product = { audience, tier, billingInterval };
        if (env[productIdSetting(product)]?.trim() === productId) return product;
      }
    }
  }
  return null;
}
