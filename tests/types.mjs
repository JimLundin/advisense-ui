// Type check, against the built package: does an app that installs it get its types, whichever module rules it uses?
// The library's own typecheck reads src with one setting, so it can't tell. Run: npm run test:types
import { spawnSync } from "node:child_process";
import { root, reporter } from "./lib.mjs";

const report = reporter("types");
const rules = [["esnext", "bundler"], ["nodenext", "nodenext"]];
for (const [module, resolution] of rules) {
  /* tests/types/app.tsx imports "@advisense/ui", which package.json's own exports lead to dist. */
  const run = spawnSync("npx", ["tsc", "--noEmit", "--strict", "--jsx", "react", "--target", "es2022", "--lib", "es2022,dom,dom.iterable", "--skipLibCheck", "--module", module, "--moduleResolution", resolution, "tests/types/app.tsx"], { cwd: root, encoding: "utf8" });
  if (run.status !== 0) report.fail(`${resolution}:\n${run.stdout}${run.stderr}`);
}
report.done(rules.map((r) => r[1]).join(", "));
