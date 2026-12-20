"use client";

import { useTranslation } from "react-i18next";
import {
  currencyFractionDigits,
  currencyMinorUnitsPerMajor,
  extraNumberCountries,
  normalizeBillingCurrency,
  planSellsExtraNumbers,
  resolveExtraNumberMonthlyMinor,
  type BillingPlanSlug,
} from "@lobbystack/shared";

import { useBusinessNumbers } from "@/hooks/use-business-numbers";
import { intlLocale } from "@/lib/locale";
import { useExtraNumbersCheckoutReturn, useStartExtraNumbersCheckout } from "./extra-numbers-checkout";
import { HiddenTextSkeleton, SectionSkeleton, SmallButtonSkeleton } from "./loading-skeletons";
import { SectionBlock } from "./section-block";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";

type NumbersResponse = {
  phoneNumbers: Array<{ id: string; monthlyPriceCents: number | null }>;
  extraNumbers?: { available: boolean; priced: boolean; subscribed?: boolean; checkoutAvailable?: boolean; refusal: string | null };
};

type Translate = ReturnType<typeof useTranslation<"settings">>["t"];

function lowestExtraNumberMinorForCurrency(currency: string): number {
  const resolved = normalizeBillingCurrency(currency) ?? "USD";
  let lowest = Number.POSITIVE_INFINITY;
  for (const country of extraNumberCountries) {
    for (const kind of ["local", "mobile", "toll_free"] as const) {
      const val = resolveExtraNumberMonthlyMinor(country, kind, resolved);
      if (typeof val === "number" && val < lowest) lowest = val;
    }
  }
  return Number.isFinite(lowest) ? lowest : 115;
}

function addOnPrice(t: Translate, language: string, currency = "USD"): string {
  const iso = normalizeBillingCurrency(currency) ?? "USD";
  const minor = lowestExtraNumberMinorForCurrency(iso);
  const digits = currencyFractionDigits(iso);
  const scale = currencyMinorUnitsPerMajor(iso);
  const price = new Intl.NumberFormat(intlLocale(language), {
    style: "currency",
    currency: iso,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(minor / scale);
  return t("billing.addOns.extraNumbers.price", { price });
}

/**
 * The billing page's add-ons: today, extra phone numbers, which bill monthly
 * through their own Polar subscription. Shown on plans that sell them, while
 * this deployment sells the add-on or the business already has it.
 */
export function BillingAddOns({
  businessId,
  plan,
  canManage,
  currency = "USD",
}: {
  businessId: string;
  plan: BillingPlanSlug;
  canManage: boolean;
  currency?: string;
}) {
  const { i18n, t } = useTranslation("settings");
  const sells = planSellsExtraNumbers(plan);
  const numbers = useBusinessNumbers<NumbersResponse>(businessId, { enabled: sells });
  const checkout = useStartExtraNumbersCheckout(businessId);
  const confirming = useExtraNumbersCheckoutReturn(businessId);
  if (!sells) return null;
  if (numbers.isLoading) return <BillingAddOnsSkeleton currency={currency} />;
  const extra = numbers.data?.extraNumbers;
  const active = extra?.subscribed === true;
  if (!active && !extra?.checkoutAvailable) return null;
  const count = numbers.data?.phoneNumbers.filter((number) => number.monthlyPriceCents !== null).length ?? 0;
  return (
    <SectionBlock title={t("billing.addOns.title")}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <CardTitle className="type-card-title">{t("billing.addOns.extraNumbers.title")}</CardTitle>
            <CardDescription>{t("billing.addOns.extraNumbers.description")}</CardDescription>
            {active ? <CardAction><Badge variant="secondary">{t("billing.addOns.active")}</Badge></CardAction> : null}
          </CardHeader>
          <CardContent className="flex flex-col gap-1">
            <p className="type-title text-foreground">{addOnPrice(t, i18n.language, currency)}</p>
            {active ? <p className="type-body-muted">{t("billing.addOns.extraNumbers.count", { count })}</p> : null}
          </CardContent>
          {!active && canManage ? (
            <CardFooter>
              <Button disabled={checkout.pending || confirming || !extra?.available} onClick={checkout.start} size="sm" type="button" variant="outline">
                {t("billing.addOns.get")}
              </Button>
            </CardFooter>
          ) : null}
        </Card>
      </div>
    </SectionBlock>
  );
}

/** Stands in for the add-ons while the business's numbers load. */
export function BillingAddOnsSkeleton({ currency = "USD" }: { currency?: string } = {}) {
  const { i18n, t } = useTranslation("settings");
  return (
    <SectionSkeleton title={t("billing.addOns.title")}>
      <div aria-busy="true" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <HiddenTextSkeleton className="type-card-title">{t("billing.addOns.extraNumbers.title")}</HiddenTextSkeleton>
            <HiddenTextSkeleton className="type-body">{t("billing.addOns.extraNumbers.description")}</HiddenTextSkeleton>
          </CardHeader>
          <CardContent>
            <HiddenTextSkeleton className="type-title">{addOnPrice(t, i18n.language, currency)}</HiddenTextSkeleton>
          </CardContent>
          <CardFooter>
            <SmallButtonSkeleton label={t("billing.addOns.get")} />
          </CardFooter>
        </Card>
      </div>
    </SectionSkeleton>
  );
}
