// The checks that depend on the look, once more in the public style. Everything else runs them in the app style, the default.
// Run: npm run test:public   (needs npm run build, gallery and demo)
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { root } from "./lib.mjs";

const suites = ["isolation", "behaviour", "interactions", "content", "conditions", "a11y"];
const run = (name) => new Promise((done) => {
  const child = spawn(process.execPath, [resolve(root, `tests/${name}.mjs`)], { env: { ...process.env, LOOK: "public" }, stdio: "inherit" });
  child.on("exit", (code) => { if (code) { process.exitCode = 1; console.error(`${name} failed in the public style`); } done(); });
});
/* Two at a time. */
const left = [...suites];
await Promise.all([1, 2].map(async () => { for (let name; (name = left.shift());) await run(name); }));
