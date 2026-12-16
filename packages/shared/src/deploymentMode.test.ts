import { describe, expect, it } from "vitest";

import { assertProductionDeploymentMode, deploymentModeWarning, parseDeploymentMode } from "./index";

it("reads a deployment mode, and nothing from a value that names none", () => {
  expect(parseDeploymentMode("cloud")).toBe("cloud");
  expect(parseDeploymentMode(" self_hosted_standard ")).toBe("self_hosted_standard");
  expect(parseDeploymentMode("development")).toBe("development");
  expect(parseDeploymentMode("production")).toBeUndefined();
  expect(parseDeploymentMode("")).toBeUndefined();
  expect(parseDeploymentMode(undefined)).toBeUndefined();
});

describe("production deployment mode", () => {
  it("refuses to start in production until the mode is explicit", () => {
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production" })).toThrow(/DEPLOYMENT_MODE must be cloud/);
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production", DEPLOYMENT_MODE: "saas" })).toThrow(/DEPLOYMENT_MODE must be cloud/);
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production", DEPLOYMENT_MODE: " cloud " })).not.toThrow();
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production", DEPLOYMENT_MODE: "self_hosted_standard" })).not.toThrow();
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "production", DEPLOYMENT_MODE: "development" })).toThrow(/must be cloud or self_hosted_standard/);
    expect(() => assertProductionDeploymentMode({ NODE_ENV: "development", DEPLOYMENT_MODE: "development" })).not.toThrow();
  });

  it("warns when production opts into unlimited self-hosted use", () => {
    expect(deploymentModeWarning({ NODE_ENV: "production", DEPLOYMENT_MODE: "self_hosted_standard" })).toMatch(/unlimited use/);
    expect(deploymentModeWarning({ NODE_ENV: "production", DEPLOYMENT_MODE: "cloud" })).toBeNull();
    expect(deploymentModeWarning({ NODE_ENV: "development", DEPLOYMENT_MODE: "self_hosted_standard" })).toBeNull();
  });
});
