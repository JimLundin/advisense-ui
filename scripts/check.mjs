// Static checks for the rules in docs/engineering.md and docs/composition.md. Fails with a list of what broke them.
// Run: npm run check   (CI runs it on every pull request)
import { readFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { basename, dirname, join } from "node:path";
import { reference } from "./reference.mjs";

/* The layers of components, lowest first (docs/composition.md, "What is built from what"). */
const layers = ["base", "composed", "frame"];
const components = layers.flatMap((layer) => readdirSync(`src/components/${layer}`).map((f) => `src/components/${layer}/${f}`));
const sources = [...components, ...readdirSync("src").filter((f) => /\.tsx?$/.test(f)).map((f) => `src/${f}`)];
const problems = [];
const scan = (files, pattern, message, allow = () => false) => {
  for (const file of files) {
    readFileSync(file, "utf8").split("\n").forEach((line, i) => {
      for (const m of line.matchAll(pattern)) if (!allow(m, file)) problems.push(`${file}:${i + 1}  ${message}: ${m[0]}`);
    });
  }
};

// 1. Only the frame and surfaces read the window's width. Everything else responds to its own width or its slot's
//    (container queries). One file per component family, so the list names components, not grab-bag files.
//    The screen conditions `short` and `tall` are about the device, like `pointer-coarse`, and are allowed anywhere.
const mayReadWindow = ["frame/AppShell", "composed/Dialog", "composed/OverlayParts", "composed/Sheet", "base/NavigationMenu", "composed/Toast"].map((n) => `src/components/${n}.tsx`);
scan(sources.filter((f) => !mayReadWindow.includes(f)),
  /adv:(?:max-)?(?:medium|expanded|large|xlarge|side-nav|bottom-nav):/g, "window width variant outside the frame and surfaces");

scan(sources.filter((f) => !mayReadWindow.includes(f)), /\d(?:d|s|l)?v(?:w|i|min|max)\b/g, "window width unit outside the frame and surfaces: use the width of the place");

// 2. The lock. Forwarded props go through own(), which drops className, style and a styled `render` at runtime;
//    a Base UI part is never re-exported behind a type cast, and only parts that draw nothing (roots, providers,
//    collections) are re-exported as they are.
scan(components, /\{\.\.\.(?:rest|props)\}/g, "props spread without own()");
scan(components, /as React\.ComponentType</g, "Base UI part re-exported by a type cast: use locked()");
scan(components, /^export const \w+ = Base[\w.]+;/g, "Base UI part re-exported unlocked: use locked()",
  (m) => /\.(?:Root|Provider|Collection|SubmenuRoot)(?:;|$)/.test(m[0]));

scan(components, /\(\{[^}]*\brender\b[^}]*\}: Locked/g, "`render` taken out of the props before own(): leave it in the rest");
scan(components, /<Base\w+\.Portal\b/g, "Base UI portal used directly: use SurfacePortal from src/surface.tsx, which keeps theme and context right",
  (m, file) => file.endsWith("Toast.tsx"));

// 2b. One link, one stacking order, one set of durations.
scan(components, /<a\s(?!href=\{`#)/g, "plain <a>: use Anchor or Pressable from src/provider.tsx, so the app's router is used");
scan(sources, /adv:(?:[\w-]+:)*-?z-\d+/g, "raw z-index: use a layer token (adv:z-(--adv-layer-…))");
scan(sources, /adv:(?:[\w-]+:)*duration-\d+/g, "raw duration: use a motion token (adv:duration-(--adv-duration-…))");

// 3. Every custom property is the package's (--adv-*) or one Base UI sets.
const baseUi = /^--(?:anchor-width|available-(?:width|height)|transform-origin|accordion-panel-height|collapsible-panel-height|popup-(?:width|height)|positioner-(?:width|height)|toast-[a-z-]*|drawer-swipe-[a-z-]*)$/;
scan([...sources, "src/styles/base.css", "src/styles/motion.css"], /(?<!diff )--[a-z][a-z0-9-]*/g, "custom property without the adv- prefix",
  (m) => m[0].startsWith("--adv-") || baseUi.test(m[0]) || m.input.startsWith("--spacing(", m.index)); // Tailwind's function for a step of the space scale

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

// 6b. The one spring that a script plays itself is the one in the tokens.
const edge = JSON.parse(readFileSync("tokens/tokens.json", "utf8")).motion.springs.find((s) => s.name === "edge");
if (edge.damping !== 1 || !readFileSync("src/joining.ts", "utf8").includes(`(2 * Math.PI) / ${edge.response},`)) problems.push("src/joining.ts  its spring is not the spring `edge` of tokens.json");

// 7. One name for one thing (docs/composition.md, "Names"). These are the second names the library once had.
const secondNames = { onChange: "on…Change after the value it reports", onSelect: "onClick", headingLevel: "titleAs", excerpt: "description", note: "description", rowKey: "getRowId", selectedKeys: "selectedIds", action: "actions" };
scan(components, /^ {2}(\w+)\??: /g, "a second name for something that has one, see \"Names\" in docs/composition.md", (m) => !(Object.hasOwn(secondNames, m[1])));

// 7b. One definition per pattern: the same run of classes in two files belongs in src/recipes.ts.
const runs = new Map();
for (const file of sources) for (const [, run] of readFileSync(file, "utf8").matchAll(/"((?:adv:[^"\s]+ ?){4,})"/g)) {
  const where = runs.get(run) ?? runs.set(run, new Set()).get(run);
  where.add(file);
}
for (const [run, files] of runs) if (files.size > 1) problems.push(`${[...files].join(" and ")}  the same classes, make them a recipe: ${run}`);

// 8. The guides list every exported part and its props, as the source has them.
const guides = reference();
problems.push(...guides.problems);
if (guides.changed.size) problems.push(`the parts and props in ${guides.changed.size} guide(s) are out of date: run npm run reference and commit the result`);

// 9. The list of components in the README has them all: at least the first part of every guide.
const readme = readFileSync("README.md", "utf8");
for (const file of readdirSync("docs/components")) {
  const first = /<!-- parts: (\w+)/.exec(readFileSync(`docs/components/${file}`, "utf8"))?.[1];
  if (first && !readme.includes(`\`${first}\``)) problems.push(`README.md does not name ${first}: add it to the list of components`);
}

// 10. Components are built in layers. A part uses parts of its own layer or a lower one, never a higher one and never in a circle.
//     A base part does one thing: inside itself it uses other parts only as marks. One that needs more is composed.
//     What is not a component (recipes, hooks, contexts…) knows nothing of components.
for (const f of readdirSync("src/components")) if (!layers.includes(f)) problems.push(`src/components/${f}  is in no layer: put it in ${layers.join(", ")}`);
const marks = ["Icon", "Marks", "Logo", "Typography", "Tag", "Feedback", "Breadcrumb"];
const layerOf = (file) => file.split("/").at(-2);
const uses = new Map(components.map((file) => [file, [...readFileSync(file, "utf8").matchAll(/^(?:import|export) (type )?[^;]*? from "(\.[^"]+)";/gms)]
  .map(([, type, path]) => ({ type: !!type, file: `${join(dirname(file), path)}.tsx` })).filter((use) => components.includes(use.file))]));
for (const [file, used] of uses) for (const use of used) {
  if (layers.indexOf(layerOf(use.file)) > layers.indexOf(layerOf(file))) problems.push(`${file}  is ${layerOf(file)} and uses ${use.file}, from a higher layer`);
  else if (layerOf(file) === "base" && !use.type && !marks.includes(basename(use.file, ".tsx"))) problems.push(`${file}  is base and is built on ${use.file}: move it to composed`);
}
const clear = new Set();
const follow = (file, path) => {
  if (path.includes(file)) return problems.push(`${[...path.slice(path.indexOf(file)), file].join(" → ")}  parts use each other in a circle`);
  if (clear.has(file)) return;
  for (const use of uses.get(file)) follow(use.file, [...path, file]);
  clear.add(file);
};
for (const file of components) follow(file, []);
scan(sources.filter((f) => !components.includes(f) && f !== "src/index.ts"), /from "\.\/components\//g, "only components use components");

if (problems.length) {
  console.error(`check: ${problems.length} problem(s)`);
  for (const p of problems) console.error("  ✗ " + p);
  process.exit(1);
}
console.log(`check: ok (${sources.length} files)`);
