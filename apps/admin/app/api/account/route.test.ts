import { beforeEach, describe, expect, it, vi } from "vitest";

const domain = vi.hoisted(() => ({ deleteAccount: vi.fn(), exportPersonalData: vi.fn(), listUserBusinesses: vi.fn() }));
vi.mock("@/lib/operator-request", () => import("@/lib/operator-request.fake"));
vi.mock("@/lib/auth", () => ({ getAuthDatabase: () => ({ db: "auth-db" }) }));
vi.mock("@lobbystack/domain", async (original) => ({ ...await original<typeof import("@lobbystack/domain")>(), ...domain }));

import { fakeOperator, resetFakeOperator } from "@/lib/operator-request.fake";
import { DELETE } from "./route";
import { GET as exportAccount } from "./export/route";

const remove = (body: unknown) => DELETE(new Request("http://localhost:3000/api/account", { method: "DELETE", body: JSON.stringify(body) }));

beforeEach(() => {
  vi.clearAllMocks();
  resetFakeOperator();
  fakeOperator.email = "owner@example.com";
});

describe("DELETE /api/account", () => {
  it("deletes the session user, and ignores a user id in the body", async () => {
    domain.deleteAccount.mockResolvedValue(undefined);
    expect((await remove({ confirmEmail: "owner@example.com", userId: "someone-else", deleteOwnedBusinesses: true })).status).toBe(200);
    expect(domain.deleteAccount).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({
      userId: "user",
      auth: "auth-db",
      confirmEmail: "owner@example.com",
      deleteOwnedBusinesses: true,
    }));
    expect(domain.deleteAccount.mock.calls[0]?.[1]).not.toMatchObject({ userId: "someone-else" });
  });

  it("requires the account email before it deletes anything", async () => {
    expect((await remove({})).status).toBe(400);
    expect(domain.deleteAccount).not.toHaveBeenCalled();
  });

  it("returns the businesses the person alone owns", async () => {
    domain.deleteAccount.mockRejectedValue(Object.assign(new Error("This account can't be deleted."), { status: 409, code: "sole_business_owner", businesses: [{ id: "biz-1", name: "Maple Clinic" }] }));
    const response = await remove({ confirmEmail: "owner@example.com" });
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ error: "This account can't be deleted.", code: "sole_business_owner", businesses: [{ id: "biz-1", name: "Maple Clinic" }] });
  });

  it("does not pass deleteOwnedBusinesses unless the request says so", async () => {
    domain.deleteAccount.mockResolvedValue(undefined);
    await remove({ confirmEmail: "owner@example.com" });
    expect(domain.deleteAccount).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ deleteOwnedBusinesses: false }));
  });
});

describe("GET /api/account/export", () => {
  it("downloads the session user's data and ignores a user id in the query", async () => {
    domain.exportPersonalData.mockResolvedValue({ account: { id: "user", email: "owner@example.com" } });
    const response = await exportAccount(new Request("http://localhost:3000/api/account/export?userId=someone-else"));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-disposition")).toBe("attachment; filename=\"personal-data.json\"");
    expect(await response.json()).toEqual({ account: { id: "user", email: "owner@example.com" } });
    expect(domain.exportPersonalData).toHaveBeenCalledWith({ auth: "auth-db", app: "app", userId: "user" });
  });
});
