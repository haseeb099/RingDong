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
    revenue30dCents: 13000,
    totalNetRevenueCents: 26000,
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
    securityContactConfigured: true,
    providers: [{ id: "database", status: "ready", detail: "PostgreSQL" }],
  },
};

describe("PlatformConsoleSurface", () => {
  it("renders an aria-busy skeleton while loading, then renders workspaces and suspends with confirmation", async () => {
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
    expect(screen.getByText("$130.00")).toBeTruthy();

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
