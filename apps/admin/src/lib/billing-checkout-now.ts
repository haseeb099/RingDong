import { openBillingCheckoutNow, verifyCheckoutCurrencyAndPrice, type DomainContext } from "@lobbystack/domain";
import { PolarBillingProvider } from "@lobbystack/providers";
import { billingErrorCodes, errorCode } from "@lobbystack/shared";

/**
 * How long the checkout request waits on Polar before the page waits on the
 * worker instead. Polar usually answers in under a second.
 */
export const CHECKOUT_IN_REQUEST_TIMEOUT_MS = 4_000;

/**
 * The plan checkout's Polar URL, created in this request, or null when Polar
 * isn't configured here, didn't answer in time, or another run holds the
 * request. A null leaves the request to the worker, and the page polls it.
 * Currency or price integrity errors rethrow immediately so a mismatched
 * currency/amount is never opened.
 */
export async function openCheckoutInRequest(domain: DomainContext, input: { userId: string; businessId: string; requestId: string; origin: string }): Promise<string | null> {
  const token = process.env.POLAR_ACCESS_TOKEN;
  const organizationId = process.env.POLAR_ORGANIZATION_ID;
  if (!token || !organizationId) return null;
  const provider = new PolarBillingProvider({ accessToken: token, organizationId, ...(process.env.POLAR_API_BASE_URL ? { baseUrl: process.env.POLAR_API_BASE_URL } : {}) });
  try {
    return await openBillingCheckoutNow(domain, { ...input, appUrl: process.env.APP_BASE_URL ?? input.origin }, async ({ target, billingInterval, currency, customerIp, countryCode, expectedAmountMinor, ...request }) => {
      const key = `POLAR_${target.toUpperCase()}_${billingInterval.toUpperCase()}_PRODUCT_ID`;
      const productId = process.env[key];
      if (!productId) throw new Error(`${key} is required for checkout.`);

      if (currency && (currency !== "USD" || expectedAmountMinor !== null)) {
        const product = await provider.getProduct({ productId, timeoutMs: CHECKOUT_IN_REQUEST_TIMEOUT_MS });
        verifyCheckoutCurrencyAndPrice({
          requestedCurrency: currency,
          expectedAmountMinor,
          productSupportedCurrencies: product.supportedCurrencies,
          productFixedPrices: product.fixedPrices,
        });
      }

      const created = await provider.createCheckout({
        productId,
        ...request,
        ...(currency ? { currency } : {}),
        ...(customerIp ? { customerIpAddress: customerIp } : {}),
        ...(countryCode ? { billingCountry: countryCode } : {}),
        timeoutMs: CHECKOUT_IN_REQUEST_TIMEOUT_MS,
      });

      if (currency) {
        verifyCheckoutCurrencyAndPrice({
          requestedCurrency: currency,
          expectedAmountMinor,
          checkoutCurrency: created.currency,
          checkoutAmountMinor: created.netAmountMinor,
        });
      }

      return created;
    });
  } catch (error) {
    const code = errorCode(error);
    if (code === billingErrorCodes.currencyMismatch || code === billingErrorCodes.currencyNotSupported) {
      throw error;
    }
    // The request exists and its job is queued, so the page can still wait on the worker.
    console.error("[billing-checkout] checkout not opened in the request", error instanceof Error ? error.message : error);
    return null;
  }
}
