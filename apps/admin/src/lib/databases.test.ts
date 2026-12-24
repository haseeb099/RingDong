import { afterEach, describe, expect, it, vi } from "vitest";

const createDatabaseClient = vi.fn((role: string) => ({
  role,
  db: {} as never,
  pool: { end: vi.fn() } as never,
}));

vi.mock("@lobbystack/db", () => ({
  createDatabaseClient,
}));

const DATABASES_SYMBOL = Symbol.for("lobbystack.admin.databases");

afterEach(() => {
  createDatabaseClient.mockClear();
  delete (globalThis as Record<symbol, unknown>)[DATABASES_SYMBOL];
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("getDatabase", () => {
  it("reuses a single pool per role across module reloads outside test mode", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const firstModule = await import("./databases");
    const appFirst = firstModule.getDatabase("lobbystack_app");

    vi.resetModules();
    const reloadedModule = await import("./databases");
    const appSecond = reloadedModule.getDatabase("lobbystack_app");
    const authFirst = reloadedModule.getDatabase("lobbystack_auth");

    expect(appSecond).toBe(appFirst);
    expect(authFirst).not.toBe(appFirst);
    expect(createDatabaseClient).toHaveBeenCalledTimes(2);
  });

  it("keeps module-scoped isolation in test mode so vi.resetModules resets clients", async () => {
    vi.stubEnv("NODE_ENV", "test");
    const firstModule = await import("./databases");
    const appFirst = firstModule.getDatabase("lobbystack_app");

    vi.resetModules();
    const reloadedModule = await import("./databases");
    const appSecond = reloadedModule.getDatabase("lobbystack_app");

    expect(appSecond).not.toBe(appFirst);
    expect(createDatabaseClient).toHaveBeenCalledTimes(2);
  });
});
