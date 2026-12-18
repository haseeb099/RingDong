// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const signOut = vi.hoisted(() => vi.fn());
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string, vars?: Record<string, string>) => vars ? `${key}:${vars.email ?? vars.businesses ?? vars.names ?? ""}` : key }) }));
vi.mock("@/hooks/use-sign-out", () => ({ useSignOut: () => signOut }));

import { AccountPrivacy } from "./account-privacy";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); signOut.mockReset(); });

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

describe("account privacy", () => {
  it("asks before deleting businesses the person alone owns, then deletes them with the login", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse({ code: "sole_business_owner", businesses: [{ id: "biz-1", name: "Maple Clinic" }] }, 409))
      .mockResolvedValueOnce(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    render(<AccountPrivacy email="owner@example.com" />);
    fireEvent.click(screen.getByRole("button", { name: "account.privacy.delete" }));
    fireEvent.change(screen.getByLabelText("account.privacy.confirmLabel:owner@example.com"), { target: { value: "owner@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "account.privacy.confirm" }));
    expect(await screen.findByText("account.privacy.soleOwner:Maple Clinic")).toBeTruthy();
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({ confirmEmail: "owner@example.com", deleteOwnedBusinesses: false });
    fireEvent.click(screen.getByRole("button", { name: "account.privacy.confirmBusinesses" }));
    await vi.waitFor(() => expect(signOut).toHaveBeenCalled());
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).toEqual({ confirmEmail: "owner@example.com", deleteOwnedBusinesses: true });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/account");
  });

  it("downloads the account export for the signed-in person", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ account: { email: "owner@example.com" } }));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("URL", { createObjectURL: () => "blob:account", revokeObjectURL: () => undefined });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    render(<AccountPrivacy email="owner@example.com" />);
    fireEvent.click(screen.getByRole("button", { name: "account.privacy.export" }));
    await vi.waitFor(() => expect(click).toHaveBeenCalled());
    expect(fetchMock).toHaveBeenCalledWith("/api/account/export", { credentials: "include" });
    click.mockRestore();
  });
});
