import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { GET as getPricingRoute, POST as postPricingRoute } from "../../app/api/pricing/route";
import {
  clearPolarPricingCache,
  resolveAuthoritativePricingCatalog,
  resolveRequestPricingContext,
} from "./polar-pricing";
import { trustedClientIp } from "./trusted-client-ip";

const PRODUCT_IDS = {
  starterMonthly: "prod_starter_monthly",
  starterAnnual: "prod_starter_annual",
  proMonthly: "prod_pro_monthly",
  proAnnual: "prod_pro_annual",
} as const;

type MockProductConfig = {
  id: string;
  recurringInterval: "month" | "year";
  fixedByCurrency: Record<string, number>;
  meterRatesByCurrency: Record<string, { voice: number; sms: number; outbound: number }>;
  taxBehavior?: "inclusive" | "exclusive";
};

function buildPolarProductJson(cfg: MockProductConfig) {
  const prices: Array<Record<string, unknown>> = [];
  for (const [currency, amount] of Object.entries(cfg.fixedByCurrency)) {
    prices.push({
      id: `price_fixed_${cfg.id}_${currency.toLowerCase()}`,
      amount_type: "fixed",
      price_currency: currency.toLowerCase(),
      price_amount: amount,
      recurring_interval: cfg.recurringInterval,
      tax_behavior: cfg.taxBehavior ?? "exclusive",
      is_archived: false,
    });
  }
  const meterDefs = [
    { id: "meter_voice", name: "billing.voice_minutes", key: "voice" as const },
    { id: "meter_sms", name: "billing.alert_sms_segments", key: "sms" as const },
    { id: "meter_outbound", name: "billing.outbound_call_attempts", key: "outbound" as const },
  ];
  for (const [currency, rates] of Object.entries(cfg.meterRatesByCurrency)) {
    for (const meter of meterDefs) {
      prices.push({
        id: `price_meter_${cfg.id}_${meter.key}_${currency.toLowerCase()}`,
        amount_type: "metered_unit",
        price_currency: currency.toLowerCase(),
        unit_amount: String(rates[meter.key]),
        cap_amount: null,
        meter_id: meter.id,
        meter: { id: meter.id, name: meter.name },
        is_archived: false,
      });
    }
  }
  return {
    id: cfg.id,
    name: cfg.id,
    is_recurring: true,
    is_archived: false,
    recurring_interval: cfg.recurringInterval,
    organization_id: "org_ringtoz_sandbox",
    prices,
    benefits: [],
    medias: [],
    attached_custom_fields: [],
    metadata: {},
    created_at: "2026-12-01T00:00:00.000Z",
    modified_at: null,
  };
}

function defaultSandboxProducts(overrides?: Partial<Record<keyof typeof PRODUCT_IDS, Partial<MockProductConfig>>>) {
  const starterMeters = {
    GBP: { voice: 16, sms: 4, outbound: 8 },
    EUR: { voice: 19, sms: 5, outbound: 9 },
    USD: { voice: 20, sms: 5, outbound: 10 },
  };
  const proMeters = {
    GBP: { voice: 14, sms: 4, outbound: 8 },
    EUR: { voice: 17, sms: 5, outbound: 9 },
    USD: { voice: 18, sms: 5, outbound: 10 },
  };
  const base: Record<keyof typeof PRODUCT_IDS, MockProductConfig> = {
    starterMonthly: {
      id: PRODUCT_IDS.starterMonthly,
      recurringInterval: "month",
      fixedByCurrency: { GBP: 2500, EUR: 2900, USD: 3000 },
      meterRatesByCurrency: starterMeters,
      ...overrides?.starterMonthly,
    },
    starterAnnual: {
      id: PRODUCT_IDS.starterAnnual,
      recurringInterval: "year",
      fixedByCurrency: { GBP: 24000, EUR: 27600, USD: 28800 },
      meterRatesByCurrency: starterMeters,
      ...overrides?.starterAnnual,
    },
    proMonthly: {
      id: PRODUCT_IDS.proMonthly,
      recurringInterval: "month",
      fixedByCurrency: { GBP: 8500, EUR: 9900, USD: 10000 },
      meterRatesByCurrency: proMeters,
      ...overrides?.proMonthly,
    },
    proAnnual: {
      id: PRODUCT_IDS.proAnnual,
      recurringInterval: "year",
      fixedByCurrency: { GBP: 81600, EUR: 94800, USD: 96000 },
      meterRatesByCurrency: proMeters,
      ...overrides?.proAnnual,
    },
  };
  return new Map(Object.values(base).map((p) => [p.id, buildPolarProductJson(p)]));
}

describe("authoritative Polar multi-currency pricing, geolocation & /api/pricing", () => {
  const savedEnv = { ...process.env };
  let server: Server | null = null;
  let polarVersionsSeen: string[] = [];
  let productsMap = defaultSandboxProducts();

  beforeEach(async () => {
    clearPolarPricingCache();
    polarVersionsSeen = [];
    productsMap = defaultSandboxProducts();
    server = createServer((req, res) => {
      polarVersionsSeen.push(String(req.headers["polar-version"] ?? ""));
      const url = new URL(req.url ?? "/", "http://127.0.0.1");
      const match = /^\/v1\/products\/([^/]+)$/.exec(url.pathname);
      if (req.method === "GET" && match) {
        const product = productsMap.get(decodeURIComponent(match[1]!));
        if (product) {
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify(product));
          return;
        }
      }
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "not_found" }));
    });
    await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", () => resolve()));
    const port = (server.address() as AddressInfo).port;

    process.env.POLAR_ACCESS_TOKEN = "polar_oat_sandbox_test";
    process.env.POLAR_ORGANIZATION_ID = "org_ringtoz_sandbox";
    process.env.POLAR_API_BASE_URL = `http://127.0.0.1:${port}`;
    process.env.POLAR_STARTER_MONTHLY_PRODUCT_ID = PRODUCT_IDS.starterMonthly;
    process.env.POLAR_STARTER_ANNUAL_PRODUCT_ID = PRODUCT_IDS.starterAnnual;
    process.env.POLAR_PRO_MONTHLY_PRODUCT_ID = PRODUCT_IDS.proMonthly;
    process.env.POLAR_PRO_ANNUAL_PRODUCT_ID = PRODUCT_IDS.proAnnual;
    process.env.TRUSTED_CLIENT_IP_HEADER = "cf-connecting-ip";
    process.env.NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED = "true";
    process.env.NEXT_PUBLIC_BILLING_ENABLED_CURRENCIES = "GBP,EUR,USD";
  });

  afterEach(async () => {
    clearPolarPricingCache();
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
    for (const key of Object.keys(process.env)) {
      if (!(key in savedEnv)) delete process.env[key];
    }
    Object.assign(process.env, savedEnv);
  });

  it("keeps commercial pricing locked to USD when NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED=false", async () => {
    process.env.NEXT_PUBLIC_MULTI_CURRENCY_CHECKOUT_ENABLED = "false";
    const req = new NextRequest("https://ringtoz.com/api/pricing", {
      headers: {
        "cf-connecting-ip": "81.2.69.142",
        "cf-ipcountry": "GB",
      },
    });
    const res = await getPricingRoute(req);
    const json = await res.json();
    expect(json.multiCurrencyEnabled).toBe(false);
    expect(json.availableCurrencies).toEqual(["USD"]);
    expect(json.selectedCurrency).toBe("USD");
  });

  it("resolves GBP for UK visitors, EUR for Eurozone visitors, and USD for US visitors via trusted Cloudflare headers", async () => {
    const ukReq = new NextRequest("https://ringtoz.com/api/pricing", {
      headers: { "cf-connecting-ip": "81.2.69.142", "cf-ipcountry": "GB" },
    });
    const ukJson = await (await getPricingRoute(ukReq)).json();
    expect(polarVersionsSeen).toContain("2026-10");
    expect(ukJson.availableCurrencies).toEqual(["GBP", "EUR", "USD"]);
    expect(ukJson.selectedCurrency).toBe("GBP");
    expect(ukJson.pricesByCurrency.GBP.starter.monthlyChargeMinor).toBe(2500);
    expect(ukJson.pricesByCurrency.GBP.pro.monthlyChargeMinor).toBe(8500);
    expect(ukJson.pricesByCurrency.GBP.starter.annualChargeMinor).toBe(24000);
    expect(ukJson.pricesByCurrency.GBP.pro.annualChargeMinor).toBe(81600);

    const deReq = new NextRequest("https://ringtoz.com/api/pricing", {
      headers: { "cf-connecting-ip": "85.214.132.117", "cf-ipcountry": "DE" },
    });
    const deJson = await (await getPricingRoute(deReq)).json();
    expect(deJson.selectedCurrency).toBe("EUR");
    expect(deJson.pricesByCurrency.EUR.starter.monthlyChargeMinor).toBe(2900);
    expect(deJson.pricesByCurrency.EUR.pro.monthlyChargeMinor).toBe(9900);

    const usReq = new NextRequest("https://ringtoz.com/api/pricing", {
      headers: { "cf-connecting-ip": "198.51.100.42", "cf-ipcountry": "US" },
    });
    const usJson = await (await getPricingRoute(usReq)).json();
    expect(usJson.selectedCurrency).toBe("USD");
    expect(usJson.pricesByCurrency.USD.starter.monthlyChargeMinor).toBe(3000);
    expect(usJson.pricesByCurrency.USD.pro.monthlyChargeMinor).toBe(10000);
  });

  it("persists manual currency selection via cookie and overrides visitor geolocation", async () => {
    const postReq = new NextRequest("https://ringtoz.com/api/pricing", {
      method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": "81.2.69.142", "cf-ipcountry": "GB" },
      body: JSON.stringify({ currency: "EUR" }),
    });
    const postRes = await postPricingRoute(postReq);
    expect(postRes.status).toBe(200);
    const setCookie = postRes.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("ringtoz_currency=EUR");

    // Subsequent browsing from UK IP respects manual EUR cookie
    const getReq = new NextRequest("https://ringtoz.com/api/pricing", {
      headers: {
        "cf-connecting-ip": "81.2.69.142",
        "cf-ipcountry": "GB",
        cookie: "ringtoz_currency=EUR",
      },
    });
    const ctx = await resolveRequestPricingContext(getReq);
    expect(ctx.selectedCurrency).toBe("EUR");
    expect(ctx.detectedCountry).toBe("GB");
    expect(trustedClientIp(getReq)).toBe("81.2.69.142");
  });

  it("falls back safely to USD for unsupported countries or currencies and omits currencies missing a Polar meter price", async () => {
    // Remove EUR from Pro annual meter prices in Polar so EUR cannot be charged on all 4 products
    clearPolarPricingCache();
    productsMap = defaultSandboxProducts({
      proAnnual: {
        id: PRODUCT_IDS.proAnnual,
        recurringInterval: "year",
        fixedByCurrency: { GBP: 81600, EUR: 94800, USD: 96000 },
        meterRatesByCurrency: {
          GBP: { voice: 14, sms: 4, outbound: 8 },
          USD: { voice: 18, sms: 5, outbound: 10 },
        },
      },
    });

    const catalog = await resolveAuthoritativePricingCatalog();
    // EUR is excluded because Pro annual lacks EUR meter prices in Polar
    expect(catalog.availableCurrencies).toEqual(["GBP", "USD"]);

    // Visitor from Germany (EUR) or Brazil (BRL) falls back to USD because EUR/BRL cannot be charged
    const deReq = new NextRequest("https://ringtoz.com/api/pricing", {
      headers: { "cf-connecting-ip": "85.214.132.117", "cf-ipcountry": "DE" },
    });
    const deCtx = await resolveRequestPricingContext(deReq);
    expect(deCtx.selectedCurrency).toBe("USD");

    const brReq = new NextRequest("https://ringtoz.com/api/pricing", {
      headers: { "cf-connecting-ip": "200.160.2.3", "cf-ipcountry": "BR" },
    });
    const brCtx = await resolveRequestPricingContext(brReq);
    expect(brCtx.selectedCurrency).toBe("USD");
  });

  it("overrides local catalog amounts with authoritative Polar prices so displayed prices always match checkout", async () => {
    clearPolarPricingCache();
    productsMap = defaultSandboxProducts({
      starterMonthly: {
        id: PRODUCT_IDS.starterMonthly,
        recurringInterval: "month",
        fixedByCurrency: { GBP: 2700, EUR: 2900, USD: 3000 },
        meterRatesByCurrency: {
          GBP: { voice: 17, sms: 4, outbound: 8 },
          EUR: { voice: 19, sms: 5, outbound: 9 },
          USD: { voice: 20, sms: 5, outbound: 10 },
        },
      },
    });

    const catalog = await resolveAuthoritativePricingCatalog();
    expect(catalog.pricesByCurrency.GBP.starter.monthlyChargeMinor).toBe(2700);
    expect(catalog.pricesByCurrency.GBP.starter.voiceOverageRatePerMinuteMinor).toBe(17);
  });
});
