// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const toasts = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    i18n: { language: "en" },
    t: (key: string, values?: Record<string, unknown>) =>
      values?.name ? `${key}:${String(values.name)}` : key,
  }),
}));
vi.mock("sonner", () => ({ toast: toasts }));

import type { PlatformAdminSnapshot } from "@lobbystack/domain";
import { PlatformConsoleSurface } from "./platform-console-surface";

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const sampleSnapshot: PlatformAdminSnapshot = {
  periodKey: "2026-12",
  metrics: {
    totalBusinesses: 3,
    activeBusinesses: 2,
    suspendedBusinesses: 1,
    onboardingBusinesses: 0,
    totalUsers: 4,
    verifiedUsers: 4,
    activeSubscriptions: 2,
    pastDueSubscriptions: 0,
    revenue30dCents: 13175,
    totalNetRevenueCents: 26175,
    revenueByCurrency30d: [
      { currency: "GBP", grossMinor: 2500, refundedMinor: 0, taxMinor: 500, netMinor: 2500, orderCount: 1 },
      { currency: "USD", grossMinor: 10000, refundedMinor: 0, taxMinor: 0, netMinor: 10000, orderCount: 1 },
    ],
    revenueByCurrencyTotal: [
      { currency: "GBP", grossMinor: 2500, refundedMinor: 0, taxMinor: 500, netMinor: 2500, orderCount: 1 },
      { currency: "JPY", grossMinor: 4500, refundedMinor: 0, taxMinor: 0, netMinor: 4500, orderCount: 1 },
      { currency: "USD", grossMinor: 20000, refundedMinor: 0, taxMinor: 0, netMinor: 20000, orderCount: 2 },
    ],
    consolidated30d: {
      reportingCurrency: "USD",
      grossReportingMinor: 13175,
      refundedReportingMinor: 0,
      taxReportingMinor: 635,
      netReportingMinor: 13175,
      effectiveDate: "2026-12-01",
      source: "ECB / Bank of England / Federal Reserve reference baseline",
      appliedRates: [
        { currency: "GBP", usdPerMajorUnit: 1.27 },
        { currency: "USD", usdPerMajorUnit: 1.0 },
      ],
      unconvertibleCurrencies: [],
    },
    consolidatedTotal: {
      reportingCurrency: "USD",
      grossReportingMinor: 26145,
      refundedReportingMinor: 0,
      taxReportingMinor: 635,
      netReportingMinor: 26145,
      effectiveDate: "2026-12-01",
      source: "ECB / Bank of England / Federal Reserve reference baseline",
      appliedRates: [
        { currency: "GBP", usdPerMajorUnit: 1.27 },
        { currency: "JPY", usdPerMajorUnit: 0.0066 },
        { currency: "USD", usdPerMajorUnit: 1.0 },
      ],
      unconvertibleCurrencies: [],
    },
    periodVoiceSeconds: 3600,
    periodChats: 18,
    activePhoneNumbers: 2,
    deadLetterOutboxCount: 0,
    failedWebhooksCount: 0,
  },
  businesses: [
    {
      id: "5b1f6c43-34a5-4a8e-9a43-6c1f8d5f1c11",
      name: "Harbor Dental",
      slug: "harbor-dental",
      status: "active",
      onboardingStage: "complete",
      deploymentMode: "cloud",
      createdAt: "2026-12-01T10:00:00.000Z",
      ownerEmail: "dr@harbordental.example",
      ownerEmailVerified: true,
      plan: "pro",
      billingCurrency: "GBP",
      billingInterval: "monthly",
      subscriptionState: "active",
      currentPeriodEnd: "2027-01-01T10:00:00.000Z",
      phoneNumbersCount: 1,
      periodVoiceSeconds: 1800,
      periodChats: 10,
    },
  ],
  users: [],
  phoneNumbers: [],
  failedPayments: [],
  recentTransactions: [],
  webhookIssues: [],
  systemErrors: [],
  support: [],
  auditLogs: [],
  runtime: {
    deploymentMode: "cloud",
    nodeEnv: "production",
    appBaseUrl: "https://app.ringtoz.com",
    multiCurrencyCheckoutEnabled: false,
    enabledBillingCurrencies: ["USD"],
    securityContactConfigured: true,
    providers: [{ id: "database", status: "ready", detail: "PostgreSQL" }],
  },
};

describe("PlatformConsoleSurface", () => {
  it("renders skeleton while loading, displays per-currency and FX-consolidated revenue separately, and suspends workspaces", async () => {
    let resolveInitial: ((value: Response) => void) | null = null;
    const fetchMock = vi.fn((url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        return Promise.resolve(
          Response.json({
            businessId: sampleSnapshot.businesses[0]!.id,
            previousStatus: "active",
            status: "suspended",
          }),
        );
      }
      if (!resolveInitial && url === "/api/platform/overview") {
        return new Promise<Response>((resolve) => {
          resolveInitial = resolve;
        });
      }
      return Promise.resolve(Response.json(sampleSnapshot));
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const { container } = render(
      <QueryClientProvider client={client}>
        <PlatformConsoleSurface />
      </QueryClientProvider>,
    );

    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();

    resolveInitial!(Response.json(sampleSnapshot));

    expect(await screen.findByText("Harbor Dental")).toBeTruthy();
    expect(screen.getByText("$131.75")).toBeTruthy();
    expect(screen.getByText("GBP")).toBeTruthy();

    await userEvent.click(screen.getByRole("tab", { name: "tabs.billing" }));
    expect(await screen.findByText("sections.revenueByCurrency")).toBeTruthy();
    expect(screen.getByText("sections.consolidatedRevenue")).toBeTruthy();
    expect(screen.getAllByText("£25.00").length).toBeGreaterThan(0);
    // Zero-decimal JPY formatted without dividing by 100
    expect(screen.getAllByText("¥4,500").length).toBeGreaterThan(0);
    expect(screen.getByText(/1 GBP = 1\.27 USD/)).toBeTruthy();

    await userEvent.click(screen.getByRole("tab", { name: "tabs.businesses" }));
    await userEvent.click(screen.getByRole("button", { name: "actions.suspend" }));
    expect(await screen.findByText("dialog.suspendTitle:Harbor Dental")).toBeTruthy();

    await userEvent.type(screen.getByLabelText("dialog.reasonLabel"), "Emergency suspension test");
    await userEvent.click(screen.getByRole("button", { name: "actions.confirmSuspend" }));

    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        `/api/platform/businesses/${sampleSnapshot.businesses[0]!.id}/suspension`,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ suspended: true, reason: "Emergency suspension test" }),
        }),
      ),
    );
    expect(toasts.success).toHaveBeenCalledWith("toast.suspended");
  });
});
