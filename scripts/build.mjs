// Builds the package: tokens → generated CSS, Tailwind → dist/advisense-ui.css, TS → dist/index.js (ESM),
// and dist/advisense-ui.iife.js (window.Advisense, React from window) for the design system's live previews.
import { execSync } from "node:child_process";
import { build } from "esbuild";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run("node scripts/generate-tokens.mjs");
run("npx @tailwindcss/cli -i src/styles/index.css -o dist/advisense-ui.css --minify");
run("npx tsc -p .");

const common = { entryPoints: ["src/index.ts"], bundle: true, jsx: "transform", target: "es2020", legalComments: "none" };
await build({ ...common, format: "esm", outfile: "dist/index.js", external: ["react", "react-dom"] });

const reactGlobal = {
  name: "react-global",
  setup(b) {
    b.onResolve({ filter: /^react$/ }, () => ({ path: "react", namespace: "global" }));
    b.onLoad({ filter: /.*/, namespace: "global" }, () => ({ contents: "module.exports = window.React;", loader: "js" }));
  },
};
await build({ ...common, format: "iife", globalName: "Advisense", outfile: "dist/advisense-ui.iife.js", plugins: [reactGlobal], minify: false });
console.log("built");
