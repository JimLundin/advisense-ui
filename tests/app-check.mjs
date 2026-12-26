// The check for apps, against the built file: does it find what goes around the library, and leave the rest alone?
// Run: npm run test:check   (needs npm run build)
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { root, reporter } from "./lib.mjs";

const report = reporter("check for apps");
const dir = resolve(root, "dist/test/app");
let count = 0;
/** Runs it on an app made of these files, and says which findings it should have, by a part of their text. None means it passes. */
function app(name, files, expected = [], css = readFileSync(resolve(root, "dist/advisense-ui.css"), "utf8").slice(0, 200)) {
  rmSync(dir, { recursive: true, force: true });
  for (const [path, text] of Object.entries({ "src/advisense-ui.css": css, "src/App.tsx": frame(""), ...files })) {
    mkdirSync(dirname(resolve(dir, path)), { recursive: true });
    writeFileSync(resolve(dir, path), text);
  }
  for (const f of ["check.mjs", "check-small.mjs"]) copyFileSync(resolve(root, "dist", f), resolve(dir, f));
  const run = spawnSync("node", ["check.mjs"], { cwd: dir, encoding: "utf8" });
  const found = run.stderr.trim().split("\n").filter((line) => /^\S+:\d+ {2}/.test(line));
  count++;
  /* The small one finds the same, with the parser of the folder it stands in: here that of this repository. */
  const small = spawnSync("node", ["check-small.mjs"], { cwd: dir, encoding: "utf8" });
  if (small.status !== run.status || small.stderr !== run.stderr) report.fail(`${name}: the small check says something else: ${small.stdout}${small.stderr}`);
  if (found.length !== expected.length || expected.some((text, i) => !found[i].includes(text)) || run.status !== (expected.length ? 1 : 0)) report.fail(`${name}: expected ${JSON.stringify(expected)}, got exit ${run.status}\n${run.stdout}${run.stderr}`);
}
const frame = (inside, shell = "search={s} apps={a} account={me} ") => `import { AppShell, Text } from "./advisense-ui";\nexport const App = () => <AppShell navigation={n} ${shell}>${inside}</AppShell>;\n`;

app("an app that follows", { "src/index.css": "@import './advisense-ui.css';\nbody { margin: 0; }\n#root { isolation: isolate }", "index.html": "<style>\nbody { margin: 0 }\n</style>", "src/a.test.tsx": "<div className='x' />" });
app("own HTML", { "src/B.tsx": "export const B = () => <><strong>a</strong><br />\n<div>b</div></>;\n" }, ["B.tsx:2  <div>"]);
app("own look", { "src/B.tsx": "export const B = () => <Text className='x' style={{}} />;\n" }, ["className on <Text>", "style on <Text>"]);
app("own colour", { "src/b.ts": "export const c = ['#1a2b3c', 'rgb(1, 2, 3)', '#top', '#/work/123456'];\n" }, ["#1a2b3c", "rgb(1, 2, 3)"]);
app("own CSS", { "src/b.css": "/* a note */\n.mine { color: red }\n@media (min-width: 600px) {\n  body { margin: 0; color: red }\n}\n/* advisense-allow: the map has no part yet */\n.map { height: 10px }" }, ["b.css:2  own CSS: .mine", "b.css:4  own CSS: body"]);
app("other parts", { "src/b.ts": "import { Menu } from '@base-ui/react/menu';\nimport type { X } from 'recharts';\nexport { Menu };\n" }, ["@base-ui/react/menu"]);
app("a reason", { "src/B.tsx": "export const B = () => <>\n{/* advisense-allow: the voice panel is drawn here */}\n<div />\n<div /> {/* advisense-allow */}\n</>;\n" }, ["B.tsx:4  advisense-allow needs a reason", "B.tsx:4  <div>"]);
app("a reason with a capital", { "src/B.tsx": "export const B = () => <>\n{/* Advisense-allow: the voice panel is drawn here */}\n<div />\n<div /> {/* Drawn elsewhere. advisense-allow: the voice panel */}\n</>;\n", "src/b.css": "/* Advisense-allow: the map has no part yet */\n.map { height: 10px }" });
app("the frame", { "src/App.tsx": frame("", "search={s} ") }, ["without apps, account"]);
app("a page before the app", { "src/App.tsx": "import { AppShell } from '@advisense/ui';\nexport const App = () => <AppShell title='Sign in' />;\n" });
app("no frame", { "src/App.tsx": "export const App = 1;\n" }, ["no AppShell"]);
app("own search and no toaster", { "src/B.tsx": "import { CommandDialog, toast } from '@advisense/ui';\ntoast.add({});\nexport const B = () => <CommandDialog />;\n" }, ["toast without a Toaster", "CommandDialog"]);
app("an old version", {}, ["Advisense UI is 0.38.2"], "/*! Advisense UI 0.38.2 */");
app("no version", {}, ["can’t be told"], ".x{}");
app("code that can't be read", { "src/b.ts": "export const = ;;(\n" }, ["b.ts:1  could not be read"]);
rmSync(dir, { recursive: true, force: true });
report.done(`${count} apps`);
