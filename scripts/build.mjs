// Builds the package: tokens → generated CSS, Tailwind → dist/advisense-ui.css, TS → dist/index.js + dist/components (ESM),
// and dist/advisense-ui.iife.js (window.Advisense, React from window) for the design system's live previews.
import { execSync } from "node:child_process";
import { build } from "esbuild";
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run("node scripts/generate-tokens.mjs");
run("node scripts/fonts.mjs");
run("npx @tailwindcss/cli -i src/styles/index.css -o dist/advisense-ui.css --minify");
/* The stylesheet says which version it is, so that an app that keeps a copy can be checked (scripts/app-check.mjs). */
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
writeFileSync("dist/advisense-ui.css", `/*! Advisense UI ${version} */\n${readFileSync("dist/advisense-ui.css", "utf8")}`);
rmSync("dist/types", { recursive: true, force: true }); // the types of a file that is gone would still be published
run("npx tsc -p .");
// TypeScript leaves import paths as written ("./provider"). Apps set to Node's module rules ("nodenext") only follow paths with an ending.
for (const file of readdirSync("dist/types", { recursive: true }).filter((f) => f.endsWith(".d.ts"))) {
  const path = `dist/types/${file}`;
  writeFileSync(path, readFileSync(path, "utf8").replace(/(from |import\()"(\.\.?\/[^"]+?)(?:\.js)?"/g, '$1"$2.js"'));
}

const common = { entryPoints: ["src/index.ts"], bundle: true, jsx: "transform", target: "es2020", legalComments: "none" };
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const external = [...Object.keys(pkg.peerDependencies), ...Object.keys(pkg.dependencies)].flatMap((d) => [d, `${d}/*`]);
// Every module is marked as client code: they use context and state, which React's server build does not have, so a
// server component (Next.js) could not import them otherwise.
// ESM for apps: one module per source file (plus shared chunks), not one bundle, so an app's bundler drops the
// components it does not import. package.json marks every JS module free of side effects.
for (const dir of ["dist/components", "dist/chunks"]) rmSync(dir, { recursive: true, force: true });
const modules = ["src", ...["base", "composed", "frame"].map((layer) => `src/components/${layer}`)].flatMap((dir) => readdirSync(dir).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`));
await build({ ...common, entryPoints: modules, format: "esm", splitting: true, banner: { js: '"use client";' }, outdir: "dist", outbase: "src", chunkNames: "chunks/[name]-[hash]", external });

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
// The check for apps, to copy beside the kit: one file with its parser in it, and a small one for apps that have the parser already.
for (const [outfile, external] of [["dist/check.mjs", []], ["dist/check-small.mjs", ["@babel/parser"]]])
  await build({ entryPoints: ["scripts/app-check.mjs"], bundle: true, external, platform: "node", format: "esm", target: "node20", minify: true, legalComments: "inline", outfile, define: { "process.env.ADV_VERSION": JSON.stringify(version) } });
console.log("built");
