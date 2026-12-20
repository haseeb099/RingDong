#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const adminRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

rmSync(join(adminRoot, ".next/standalone"), { recursive: true, force: true });

const win32Preload =
  process.platform === "win32"
    ? `--import=${pathToFileURL(join(adminRoot, "scripts/win32-junction-eexist.mjs")).href}`
    : null;

const nodeOptions = [
  process.env.NODE_OPTIONS,
  "--max-old-space-size=4096",
  win32Preload,
]
  .filter(Boolean)
  .join(" ");

const buildEnv = {
  ...process.env,
  NODE_ENV: "production",
  NODE_OPTIONS: nodeOptions,
};

execFileSync(process.execPath, [nextBin, "build", ...process.argv.slice(2)], {
  cwd: adminRoot,
  env: buildEnv,
  stdio: "inherit",
});

execFileSync(process.execPath, [join(adminRoot, "scripts/marketing/postbuild.mjs")], {
  cwd: adminRoot,
  env: buildEnv,
  stdio: "inherit",
});
