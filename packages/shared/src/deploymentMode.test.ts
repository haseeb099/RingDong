import { describe, expect, it } from "vitest";

import { assertProductionDeploymentMode, enforcedDeploymentMode, parseDeploymentMode } from "./index";

it("reads a deployment mode, and nothing from a value that names none", () => {
  expect(parseDeploymentMode("cloud")).toBe("cloud");
  expect(parseDeploymentMode(" self_hosted_standard ")).toBe("self_hosted_standard");
  expect(parseDeploymentMode("development")).toBe("development");
  expect(parseDeploymentMode("production")).toBeUndefined();
  expect(parseDeploymentMode("")).toBeUndefined();
  expect(parseDeploymentMode(undefined)).toBeUndefined();
});

describe("production deployment mode", () => {
  it("starts in production only as cloud", () => {
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production" })).toThrow(/DEPLOYMENT_MODE must be cloud/);
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production", DEPLOYMENT_MODE: "saas" })).toThrow(/DEPLOYMENT_MODE must be cloud/);
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production", DEPLOYMENT_MODE: " cloud " })).not.toThrow();
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production", DEPLOYMENT_MODE: "self_hosted_standard" })).toThrow(/DEPLOYMENT_MODE must be cloud/);
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production", DEPLOYMENT_MODE: "development" })).toThrow(/DEPLOYMENT_MODE must be cloud/);
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "development", DEPLOYMENT_MODE: "self_hosted_standard" })).not.toThrow();
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "test", DEPLOYMENT_MODE: "development" })).not.toThrow();
  });

  it("bills every business as cloud in production, whatever its row says", () => {
    expect(enforcedDeploymentMode("self_hosted_standard", { NODE_ENV: "production" })).toBe("cloud");
    expect(enforcedDeploymentMode("development", { NODE_ENV: "production" })).toBe("cloud");
    expect(enforcedDeploymentMode("self_hosted_standard", { NODE_ENV: "test" })).toBe("self_hosted_standard");
    expect(enforcedDeploymentMode(null, { NODE_ENV: "development" })).toBe("cloud");
  });
});
