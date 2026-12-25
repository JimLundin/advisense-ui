// Package check: what npm would publish is whole. Every file that a published module, type file or stylesheet leads to is in the
// package, and so is everything package.json points at. Run: npm run test:package   (needs npm run build)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { posix, resolve } from "node:path";
import { root, reporter } from "./lib.mjs";

const report = reporter("package");
const [{ files }] = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
const published = new Set(files.map((f) => f.path));
const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));

const entries = Object.values(pkg.exports).flatMap((entry) => (typeof entry === "string" ? [entry] : Object.values(entry)));
for (const entry of entries) if (!published.has(posix.normalize(entry))) report.fail(`package.json exports ${entry}, which is not published`);

/* Packages that an app gets with this one, or has to have. */
const installed = new Set([...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]);
const links = { ".js": /(?:\bfrom|\bimport)\s*\(?\s*"([\w@./-]+)"/g, ".ts": /(?:\bfrom|\bimport)\s*\(?\s*"([\w@./-]+)"/g, ".css": /url\(["']?([^"')]+)["']?\)/g };
let count = 0;
for (const file of published) {
  const pattern = links[posix.extname(file)];
  if (!pattern) continue;
  for (const [, to] of readFileSync(resolve(root, file), "utf8").matchAll(pattern)) {
    if (/^(?:data|https?):/.test(to)) continue;
    count++;
    if (to.startsWith(".")) {
      const target = posix.join(posix.dirname(file), to);
      if (!published.has(target) && !published.has(target.replace(/\.js$/, ".d.ts"))) report.fail(`${file} needs ${to}, which is not published`);
    } else if (!installed.has(to.split("/").slice(0, to.startsWith("@") ? 2 : 1).join("/"))) report.fail(`${file} needs ${to}, which is not a dependency`);
  }
}
/* Built beside the package, for the previews and the tests. */
for (const file of published) if (/^dist\/(?:demo|gallery|test)\/|\.iife\.js$/.test(file)) report.fail(`${file} is published but is not for apps`);
report.done(`${published.size} files, ${count} links between them`);
