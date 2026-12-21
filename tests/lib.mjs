// Shared by the browser checks. They run against the built package (npm run build && npm run demo).
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const root = resolve(import.meta.dirname, "..");
export const fileUrl = (p) => pathToFileURL(resolve(root, p)).href;

export async function launch() {
  for (const f of ["dist/advisense-ui.css", "dist/advisense-ui.iife.js", "dist/demo/workspace.html"]) {
    if (!existsSync(resolve(root, f))) throw new Error(`${f} is missing: run "npm run build && npm run demo" first`);
  }
  // PLAYWRIGHT_CHROMIUM lets a machine with its own Chromium skip "npx playwright install chromium".
  return chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
}

/** Collects failures and sets the exit code. */
export function reporter(name) {
  const failures = [];
  return {
    fail: (msg) => failures.push(msg),
    done(summary) {
      if (failures.length) {
        console.error(`${name}: ${failures.length} failure(s)`);
        for (const f of failures) console.error("  ✗ " + f);
        process.exitCode = 1;
      } else console.log(`${name}: ok (${summary})`);
    },
  };
}
