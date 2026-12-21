// Static checks for the rules in docs/engineering.md and docs/composition.md. Fails with a list of what broke them.
// Run: npm run check   (CI runs it on every pull request)
import { readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";

const components = readdirSync("src/components").filter((f) => f.endsWith(".tsx")).map((f) => `src/components/${f}`);
const sources = [...components, "src/recipes.ts", "src/hooks.ts"];
const problems = [];
const scan = (files, pattern, message, allow = () => false) => {
  for (const file of files) {
    readFileSync(file, "utf8").split("\n").forEach((line, i) => {
      for (const m of line.matchAll(pattern)) if (!allow(m, file)) problems.push(`${file}:${i + 1}  ${message}: ${m[0]}`);
    });
  }
};

// 1. Only the frame and surfaces read the window. Content components use container queries.
const mayReadWindow = ["Layout", "Navigation", "Overlays", "Panel", "Toast"].map((n) => `src/components/${n}.tsx`);
scan(sources.filter((f) => !mayReadWindow.includes(f) && f !== "src/recipes.ts"),
  /adv:(?:max-)?(?:medium|expanded|large|xlarge|short|tall|dual):/g, "window variant in a content component");

// 2. Forwarded props go through own(), which drops className and style at runtime.
scan(components, /\{\.\.\.(?:rest|props)\}/g, "props spread without own()");

// 3. Every custom property is the package's (--adv-*) or one Base UI sets.
const baseUi = /^--(?:anchor-width|available-(?:width|height)|transform-origin|accordion-panel-height|collapsible-panel-height|popup-(?:width|height)|positioner-(?:width|height)|toast-[a-z-]*)$/;
scan([...sources, "src/styles/base.css"], /--[a-z][a-z0-9-]*/g, "custom property without the adv- prefix",
  (m) => m[0].startsWith("--adv-") || baseUi.test(m[0]));

// 4. No raw colours: they come from tokens.
// Known exception: the status dot's outline (Tag.tsx) is a fixed 25% black so the yellow dot shows on white in both themes.
scan(sources, /#[0-9a-fA-F]{3,8}\b|rgba?\(/g, "raw colour", (m, file) => file.endsWith("Tag.tsx") && m[0] === "rgb(");

// 5. Theme classes carry the prefix.
scan(sources, /["`\s](?:light|dark)\s+adv:/g, "unprefixed theme class");

// 6. The generated styles match tokens.json.
const before = ["tokens", "theme"].map((n) => readFileSync(`src/styles/generated/${n}.css`, "utf8"));
execSync("node scripts/generate-tokens.mjs", { stdio: "ignore" });
const after = ["tokens", "theme"].map((n) => readFileSync(`src/styles/generated/${n}.css`, "utf8"));
if (before.join() !== after.join()) problems.push("src/styles/generated is out of date: run npm run tokens and commit the result");

if (problems.length) {
  console.error(`check: ${problems.length} problem(s)`);
  for (const p of problems) console.error("  ✗ " + p);
  process.exit(1);
}
console.log(`check: ok (${sources.length} files)`);
