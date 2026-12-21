// Builds the package: tokens → generated CSS, Tailwind → dist/advisense-ui.css, TS → dist/index.js (ESM),
// and dist/advisense-ui.iife.js (window.Advisense, React from window) for the design system's live previews.
import { execSync } from "node:child_process";
import { build } from "esbuild";
import { readFileSync } from "node:fs";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run("node scripts/generate-tokens.mjs");
run("npx @tailwindcss/cli -i src/styles/index.css -o dist/advisense-ui.css --minify");
run("npx tsc -p .");

const common = { entryPoints: ["src/index.ts"], bundle: true, jsx: "transform", target: "es2020", legalComments: "none" };
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const external = [...Object.keys(pkg.peerDependencies), ...Object.keys(pkg.dependencies)].flatMap((d) => [d, `${d}/*`]);
await build({ ...common, format: "esm", outfile: "dist/index.js", external });

// IIFE for the design system previews: every dependency is bundled, React comes from the page's globals.
const shims = {
  "react": "module.exports = window.React;",
  "react-dom": "module.exports = window.ReactDOM;",
  "react-dom/client": "module.exports = window.ReactDOM;",
  "react/jsx-runtime": `const R = window.React;
const jsx = (type, props, key) => R.createElement(type, key === undefined ? props : { ...props, key });
module.exports = { Fragment: R.Fragment, jsx, jsxs: jsx };`,
};
const reactGlobal = {
  name: "react-global",
  setup(b) {
    b.onResolve({ filter: /^(react|react-dom|react-dom\/client|react\/jsx-runtime)$/ }, (a) => ({ path: a.path, namespace: "global" }));
    b.onLoad({ filter: /.*/, namespace: "global" }, (a) => ({ contents: shims[a.path], loader: "js" }));
  },
};
await build({ ...common, format: "iife", globalName: "Advisense", outfile: "dist/advisense-ui.iife.js", plugins: [reactGlobal], minify: true,
  define: { "process.env.NODE_ENV": '"production"' } });
console.log("built");
