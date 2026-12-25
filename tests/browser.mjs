// Runs the browser checks, several at a time: each in the app style, the default, and the ones that depend on the look once more
// in the public style. What a check prints is kept together and shown when it is done. One alone: node tests/<name>.mjs
// Run: npm run test:browser, or npm run test:public for the public style only   (needs npm run build, gallery and demo)
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { resolve } from "node:path";
import { root } from "./lib.mjs";

/* The longest first, so that none of them is left running alone at the end. */
const app = ["styles", "adaptive", "a11y", "interactions", "slots", "behaviour", "joining", "conditions", "content", "motion", "steady", "filling", "isolation"];
const open = ["a11y", "interactions", "slots", "behaviour", "joining", "conditions", "content", "motion", "steady", "filling", "isolation"];
const jobs = [...(process.argv[2] === "public" ? [] : app.map((name) => [name])), ...open.map((name) => [name, "public"])];

const run = ([name, look]) => new Promise((done) => {
  const began = Date.now();
  let said = "";
  const child = spawn(process.execPath, [resolve(root, `tests/${name}.mjs`)], { env: { ...process.env, ...(look && { LOOK: look }) } });
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (text) => { said += text; });
  child.on("close", (code) => {
    if (code !== 0) process.exitCode = 1;
    console.log(`${said.trim()}\n  ${code === 0 ? "✓" : "✗ failed:"} ${name}${look ? `, ${look} style` : ""}, ${Math.round((Date.now() - began) / 1000)} s\n`);
    done();
  });
});
/* A check drives a browser and waits for it, so more at a time than half the processors makes them late, not quicker. */
const lanes = Math.max(2, Math.floor(availableParallelism() / 2));
await Promise.all(Array.from({ length: lanes }, async () => { for (let job; (job = jobs.shift());) await run(job); }));
