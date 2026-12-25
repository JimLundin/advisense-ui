// Minifier check: an app's bundler shortens the stylesheet once more. Runs the built one through the usual minifiers and has the
// browser read both: every condition and every declaration has to be there still, in the browser's own words.
// Run: npm run test:minified   (needs npm run build)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { transform as esbuild } from "esbuild";
import { transform as lightning } from "lightningcss";
import { root, launch, reporter } from "./lib.mjs";

const report = reporter("minified");
const css = readFileSync(resolve(root, "dist/advisense-ui.css"), "utf8");
const minifiers = {
  /* What Vite uses, up to version 7, and tsup. */
  esbuild: async () => (await esbuild(css, { loader: "css", minify: true })).code,
  /* With the oldest browsers Vite builds for. */
  "esbuild for older browsers": async () => (await esbuild(css, { loader: "css", minify: true, target: ["chrome111", "edge111", "firefox114", "safari16.4"] })).code,
  /* What Vite 8, Parcel and Tailwind use. */
  lightningcss: async () => lightning({ filename: "advisense-ui.css", code: Buffer.from(css), minify: true }).code.toString(),
};

const browser = await launch();
const page = await browser.newPage();
/** What the browser made of a stylesheet: each condition, and each selector with the properties it sets under that condition. */
const read = (text) => page.evaluate((source) => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(source);
  const found = new Set();
  /* "width >= 600px" and "min-width: 600px" are the same. */
  const plain = (condition) => condition.replace(/\(([\w-]+) >= /g, "(min-$1: ").replace(/\(([\w-]+) <= /g, "(max-$1: ");
  const walk = (rules, path) => {
    for (const rule of rules) {
      /* A minifier may ask the same of @supports in other words, so there the answer counts. */
      const name = rule instanceof CSSSupportsRule ? CSS.supports(rule.conditionText) : plain(rule.conditionText ?? rule.name ?? "");
      const here = rule.selectorText ? path : `${path}${rule.constructor.name} ${name} / `;
      if (!rule.selectorText) found.add(here);
      if (rule.style && rule.selectorText) for (const selector of rule.selectorText.split(",")) for (const property of rule.style) found.add(`${path}${selector.trim()} { ${property} }`);
      if (rule.cssRules?.length) walk(rule.cssRules, here);
    }
  };
  walk(sheet.cssRules, "");
  return [...found];
}, text);

const whole = await read(css);
for (const [name, minify] of Object.entries(minifiers)) {
  const left = new Set(await read(await minify()));
  const lost = whole.filter((x) => !left.has(x));
  for (const x of lost.slice(0, 8)) report.fail(`${name} loses ${x}`);
  if (lost.length > 8) report.fail(`${name} loses ${lost.length - 8} more`);
}
await browser.close();
report.done(`${whole.length} conditions and declarations, ${Object.keys(minifiers).length} minifiers`);
