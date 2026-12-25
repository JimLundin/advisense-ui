// Shared by the browser checks. They run against the built package (npm run build && npm run demo).
import { chromium } from "playwright";
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const root = resolve(import.meta.dirname, "..");
export const fileUrl = (p) => pathToFileURL(resolve(root, p)).href;

/** Writes a test page beside the build, so that it can load the stylesheet and scripts from disk. In one go: another check may be reading the same page. */
export function writePage(name, html) {
  const path = resolve(root, "dist/test", name);
  mkdirSync(resolve(root, "dist/test"), { recursive: true });
  writeFileSync(`${path}.${process.pid}`, html);
  renameSync(`${path}.${process.pid}`, path);
}

export async function launch(args = [], options = {}) {
  for (const f of ["dist/advisense-ui.css", "dist/advisense-ui.iife.js", "dist/demo/workspace.html"]) {
    if (!existsSync(resolve(root, f))) throw new Error(`${f} is missing: run "npm run build && npm run demo" first`);
  }
  // PLAYWRIGHT_CHROMIUM lets a machine with its own Chromium skip "npx playwright install chromium".
  // The device lab reaches into its frames, which a browser only allows between files with this switch.
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files", ...args], ...options, ...(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {}) });
  // Every check runs in the app style, which is the default. LOOK=public runs it in the public one.
  if (process.env.LOOK) for (const open of ["newContext", "newPage"]) {
    const plain = browser[open].bind(browser);
    browser[open] = async (...options) => { const made = await plain(...options); await wear(made, process.env.LOOK); return made; };
  }
  return browser;
}

/** What a check expects where the two styles have different values: the app style's, then the public one's. */
export const byLook = (app, open) => (process.env.LOOK === "public" ? open : app);

/** Puts a style on every page of a context (or on one page) before it draws anything. */
export const wear = (target, style) => target.addInitScript((id) => {
  new MutationObserver((_, o) => { if (document.documentElement) { document.documentElement.setAttribute("data-adv-style", id); o.disconnect(); } }).observe(document, { childList: true });
}, style);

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

/**
 * A blank page with React and the built library loaded, and a `render(code)` that mounts an expression
 * (A = the library, h = createElement, log = pushes to window.__log, which `log()` here reads back and clears).
 */
export async function harness(browser, options = {}) {
  writePage("behaviour.html", `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="../advisense-ui.css"></head>
<body style="margin:0"><div id="root"></div>
<script src="../../node_modules/react/umd/react.production.min.js"></script>
<script src="../../node_modules/react-dom/umd/react-dom.production.min.js"></script>
<script src="../advisense-ui.iife.js"></script></body></html>`);
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  await page.goto(fileUrl("dist/test/behaviour.html"));
  const render = (code) => page.evaluate(async (src) => {
    window.__log = [];
    const el = new Function("A", "h", "React", "log", "return " + src)(window.Advisense, React.createElement, React, (...a) => window.__log.push(a));
    const host = document.getElementById("root");
    ReactDOM.unmountComponentAtNode(host);
    ReactDOM.render(el, host);
    await new Promise((r) => setTimeout(r, 250));
  }, code);
  const log = () => page.evaluate(() => window.__log.splice(0));
  return { page, render, log };
}
