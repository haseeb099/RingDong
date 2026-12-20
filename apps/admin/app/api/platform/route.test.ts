import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthorizationError } from "@lobbystack/domain";

const mocks = vi.hoisted(() => ({
  requireApiPlatformAdmin: vi.fn(),
  loadPlatformConsoleSnapshot: vi.fn(),
  updatePlatformBusinessSuspension: vi.fn(),
}));

vi.mock("@/lib/platform-admin", () => ({
  requireApiPlatformAdmin: mocks.requireApiPlatformAdmin,
  loadPlatformConsoleSnapshot: mocks.loadPlatformConsoleSnapshot,
  updatePlatformBusinessSuspension: mocks.updatePlatformBusinessSuspension,
}));

import { GET as getOverview } from "./overview/route";
import { POST as postSuspension } from "./businesses/[businessId]/suspension/route";

afterEach(() => {
  vi.clearAllMocks();
});

describe("/api/platform authorization and mutations", () => {
  it("returns 403 for ordinary users and customer organisation admins", async () => {
    mocks.requireApiPlatformAdmin.mockRejectedValueOnce(new AuthorizationError("Platform super-admin access is required."));

    const response = await getOverview(new Request("http://localhost:3000/api/platform/overview"));
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ code: "forbidden" });
    expect(mocks.loadPlatformConsoleSnapshot).not.toHaveBeenCalled();
  });

  it("returns the snapshot with private no-store cache headers for verified super-admins", async () => {
    mocks.requireApiPlatformAdmin.mockResolvedValueOnce({ user: { id: "super-admin-1", email: "owner@ringtoz.com" } });
    mocks.loadPlatformConsoleSnapshot.mockResolvedValueOnce({
      periodKey: "2026-12",
      metrics: { totalBusinesses: 2 },
    });

    const response = await getOverview(new Request("http://localhost:3000/api/platform/overview?q=harbor"));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(mocks.loadPlatformConsoleSnapshot).toHaveBeenCalledWith("super-admin-1", "harbor");
  });

  it("validates UUIDs and suspends or reactivates workspaces only for verified super-admins", async () => {
    mocks.requireApiPlatformAdmin.mockResolvedValue({ user: { id: "super-admin-1", email: "owner@ringtoz.com" } });

    const invalidUuid = await postSuspension(
      new Request("http://localhost:3000/api/platform/businesses/not-a-uuid/suspension", {
        method: "POST",
        body: JSON.stringify({ suspended: true }),
      }),
      { params: Promise.resolve({ businessId: "not-a-uuid" }) },
    );
    expect(invalidUuid.status).toBe(400);

    const businessId = "5b1f6c43-34a5-4a8e-9a43-6c1f8d5f1c11";
    mocks.updatePlatformBusinessSuspension.mockResolvedValueOnce({
      businessId,
      previousStatus: "active",
      status: "suspended",
    });

    const ok = await postSuspension(
      new Request(`http://localhost:3000/api/platform/businesses/${businessId}/suspension`, {
        method: "POST",
        body: JSON.stringify({ suspended: true, reason: "Abusive outbound traffic" }),
      }),
      { params: Promise.resolve({ businessId }) },
    );
    expect(ok.status).toBe(200);
    expect(mocks.updatePlatformBusinessSuspension).toHaveBeenCalledWith({
      userId: "super-admin-1",
      businessId,
      suspended: true,
      reason: "Abusive outbound traffic",
    });
  });
});
