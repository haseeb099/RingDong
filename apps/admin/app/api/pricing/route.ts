import { NextResponse } from "next/server";

import { CURRENCY_PREFERENCE_COOKIE, normalizeBillingCurrency } from "@lobbystack/shared";
import { jsonError } from "@/lib/api-helpers";
import { resolveAuthoritativePricingCatalog, resolveRequestPricingContext } from "@/lib/polar-pricing";

export const dynamic = "force-dynamic";

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export async function GET(request: Request) {
  const { catalog, selectedCurrency, detectedCountry, taxPresentation } = await resolveRequestPricingContext(request);
  const filteredPrices = Object.fromEntries(
    catalog.availableCurrencies.map((currency) => [currency, catalog.pricesByCurrency[currency]]),
  );
  return NextResponse.json({
    multiCurrencyEnabled: catalog.multiCurrencyEnabled,
    availableCurrencies: catalog.availableCurrencies,
    selectedCurrency,
    detectedCountry,
    taxPresentation,
    authoritativeFromPolar: catalog.authoritativeFromPolar,
    pricesByCurrency: filteredPrices,
  });
}

export async function POST(request: Request) {
  let body: { currency?: unknown };
  try {
    body = (await request.json()) as { currency?: unknown };
  } catch {
    return jsonError("Invalid JSON body.", 400);
  }
  const requested = typeof body.currency === "string" ? body.currency : "";
  const catalog = await resolveAuthoritativePricingCatalog();
  const normalized = normalizeBillingCurrency(requested);
  const fallback = catalog.availableCurrencies.includes("USD") ? "USD" : (catalog.availableCurrencies[0] ?? "USD");
  const selectedCurrency = normalized && catalog.availableCurrencies.includes(normalized) ? normalized : fallback;

  const response = NextResponse.json({
    selectedCurrency,
    fellBack: normalized !== selectedCurrency,
    availableCurrencies: catalog.availableCurrencies,
  });
  response.cookies.set(CURRENCY_PREFERENCE_COOKIE, selectedCurrency, {
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
    sameSite: "lax",
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
