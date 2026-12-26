#!/usr/bin/env node
// The check that an app runs with its tests: does it leave the look and the frame to Advisense UI?
//   npx advisense-check [folder…]        or, where the kit is copied into the app: node path/to/check.mjs src index.html
//   --latest   also asks GitHub whether there is a newer version (the only thing that needs the network)
// npm run build makes two of it: dist/check.mjs has the parser in it, and dist/check-small.mjs takes it from the app. The guide is docs/check.md.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";

/* The small file (dist/check-small.mjs) leaves the parser out, and takes the one the app has. */
const { parse } = await import("@babel/parser").catch(() => { console.error("advisense-check: this small version needs @babel/parser in the app: npm install --save-dev @babel/parser. The large one, check.mjs, has it inside"); process.exit(2); });

/* The version this check came with. Put in by scripts/build.mjs. */
const VERSION = process.env.ADV_VERSION;
const args = process.argv.slice(2);
const given = args.filter((a) => !a.startsWith("--"));
const roots = given.length ? given : ["src", "index.html"].filter((p) => existsSync(p));
if (!roots.length) { console.error("advisense-check: there is no src here. Name the folder of the app: npx advisense-check path/to/src"); process.exit(2); }

const problems = [];
const report = (file, line, text) => problems.push({ file: relative(process.cwd(), file), line, text });

/* The kit's own files, where an app keeps a copy of it, and what isn't the app: tests and what is built. */
const kitMark = /Advisense UI (\d+\.\d+\.\d+)/;
const isKit = (file) => /(?:^|[/\\])advisense-ui[^/\\]*$/.test(file);
const skip = /(?:^|[/\\])(?:node_modules|dist|build|coverage|__tests__|\.[^/\\.][^/\\]*)$|\.(?:test|spec|d)\.[cm]?[jt]sx?$/;
const files = [];
const walk = (path) => {
  if (skip.test(path)) return;
  if (statSync(path).isDirectory()) for (const f of readdirSync(path)) walk(join(path, f));
  else if (/\.(?:[cm]?[jt]sx?|css|s[ac]ss|less|html)$/.test(path)) files.push(path);
};
for (const root of roots) {
  if (!existsSync(root)) { console.error(`advisense-check: ${root} is not there`); process.exit(2); }
  walk(root);
}

/** What to use instead. Elements that aren't named here are drawn by the app itself all the same. */
const instead = {
  a: "Link, or href on a Button", button: "Button", input: "Input, Checkbox, Switch or FileUpload", textarea: "Textarea or MessageBar", select: "Select", form: "Form",
  table: "DataTable or Table", ul: "List", ol: "List or Steps", dl: "Facts", h1: "Page with a title", h2: "Section with a title, or Heading", h3: "Heading", p: "Text", span: "Text, Tag or Status",
  div: "Stack, Grid, Columns or Section", section: "Section", header: "Page", nav: "navigation of AppShell, or Tabs", main: "AppShell", img: "Avatar, Logo or Attachment", dialog: "Dialog", details: "Section with folds, or Accordion",
  label: "Field", progress: "Progress", code: "Code", pre: "CodeBlock", hr: "Rule", svg: "Icon, Sparkline or NodeGraph", output: "Announce, or Text", time: "Age or formatDate",
};
/* Marks inside a line of text, which have no look of their own to choose. */
const words = new Set(["br", "wbr", "strong", "b", "em", "i", "sub", "sup", "del", "ins", "q", "abbr", "bdi", "bdo", "ruby", "rt"]);
/* What the kit is built on, and what draws beside it. */
const parts = /^(?:@base-ui\/|@radix-ui\/|radix-ui$|@headlessui\/|@mui\/|@chakra-ui\/|@mantine\/|antd$|bootstrap|recharts$|react-day-picker|@tanstack\/react-table$|cmdk$|sonner$|vaul$|lucide-react$|react-icons|@heroicons\/|styled-components$|@emotion\/|tailwindcss|clsx$|classnames$|class-variance-authority$|tailwind-merge$)/;
const colour = /^(?:#[0-9a-f]{6}(?:[0-9a-f]{2})?|(?:rgb|hsl|oklch|oklab|lab|lch)a?\(.*\))$/i;

let frames = 0, toasts, toaster = false;
/** What an app's module does by itself that the kit does for it. */
function readScript(file, code) {
  let tree;
  try { tree = parse(code, { sourceType: "module", errorRecovery: true, plugins: [...(/\.[cm]?tsx?$/.test(file) ? ["typescript"] : ["flow"]), ...(/\.(?:[cm]?ts)$/.test(file) ? [] : ["jsx"]), "decorators"] }); } catch (error) { return report(file, error.loc?.line ?? 1, `could not be read: ${error.message}`); }
  /* "advisense-allow: why" on the line, or alone on the line above. The reason is part of it. */
  const allowed = new Set();
  const lines = code.split("\n");
  for (const c of tree.comments ?? []) {
    const m = /advisense-allow\b:?\s*(.*)/i.exec(c.value);
    if (!m) continue;
    if (!/\w{3}/.test(m[1])) report(file, c.loc.start.line, "advisense-allow needs a reason: advisense-allow: why the kit can’t do it");
    else { allowed.add(c.loc.start.line); if (/^\s*(?:\{\s*)?\/[/*]/.test(lines[c.loc.start.line - 1])) allowed.add(c.loc.end.line + 1); }
  }
  const say = (node, text) => { if (!allowed.has(node.loc.start.line)) report(file, node.loc.start.line, text); };
  /* Names that come from the kit, however they are called here. */
  const kit = new Map();
  const nameOf = (n) => (n.type === "JSXIdentifier" ? n.name : n.type === "JSXMemberExpression" ? n.property.name : "");
  const fromKit = (n) => (n.type === "JSXIdentifier" ? kit.get(n.name) : n.type === "JSXMemberExpression" && kit.get(n.object.name) === "*" ? n.property.name : undefined);
  const isKitPath = (path) => path === "@advisense/ui" || /(?:^|\/)advisense-ui(?:\.\w+)*$/.test(path);
  for (const n of tree.program.body) if (n.type === "ImportDeclaration") {
    const from = n.source.value;
    if (parts.test(from) && n.importKind !== "type") say(n, `${from} draws beside the kit: use the kit’s own part`);
    if (isKitPath(from)) for (const s of n.specifiers) kit.set(s.local.name, s.type === "ImportNamespaceSpecifier" ? "*" : s.imported?.name ?? s.local.name);
  }
  const visit = (n) => {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "JSXOpeningElement") {
      const name = nameOf(n.name);
      const attributes = n.attributes.filter((a) => a.type === "JSXAttribute");
      const open = n.attributes.some((a) => a.type === "JSXSpreadAttribute");
      const has = (prop) => attributes.some((a) => a.name.name === prop);
      if (n.name.type === "JSXIdentifier" && /^[a-z]/.test(name) && !words.has(name)) say(n, `<${name}>: use ${instead[name] ?? "a part of the kit"}`);
      for (const a of attributes) if (a.name.name === "className" || a.name.name === "style") say(a, `${a.name.name} on <${name}>: the look is the kit’s. Choose a variant, or ask for one`);
      const part = fromKit(n.name);
      if (part === "AppShell") {
        frames++;
        /* A shell without destinations is a page before the app: signing in, a dead end. */
        if (has("navigation") && !open) {
          const missing = ["search", "apps", "account"].filter((prop) => !has(prop));
          if (missing.length) say(n, `AppShell without ${missing.join(", ")}: every app has the same top bar`);
        }
      }
      if (part === "CommandDialog") say(n, "CommandDialog: give AppShell `search`. It has the button, the shortcut and the palette");
      if (part === "Toaster") toaster = true;
    }
    if ((n.type === "StringLiteral" || n.type === "TemplateElement") && colour.test(n.type === "StringLiteral" ? n.value : n.value.raw)) say(n, `${n.type === "StringLiteral" ? n.value : n.value.raw}: a colour of its own. The kit has the colours`);
    if (n.type === "Identifier" && kit.get(n.name) === "toast") toasts ??= { file, line: n.loc.start.line };
    for (const key in n) {
      if (key === "loc" || key === "leadingComments" || key === "trailingComments" || key === "innerComments") continue;
      const value = n[key];
      if (Array.isArray(value)) value.forEach(visit); else if (value && typeof value === "object") visit(value);
    }
  };
  visit(tree.program);
}

/* What a page needs around the kit, and nothing else. */
const pageOnly = { html: /^(?:height|min-height|margin|background|background-color|color-scheme)$/, body: /^(?:margin|height|min-height|background|background-color)$/, "#root": /^(?:isolation|height|min-height)$/ };
function readStyles(file, css, from = 1) {
  const allow = /\/\*\s*advisense-allow:\s*\w{3}[^*]*\*\/\s*$/i;
  const text = css.replace(/\/\*(?!\s*advisense-allow)[\s\S]*?\*\//gi, (c) => c.replace(/[^\n]/g, " "));
  const rule = /([^{};]+)\{([^{}]*)\}/g;
  for (const m of text.matchAll(rule)) {
    const selector = m[1].replace(/\/\*[\s\S]*?\*\//g, "").trim();
    const line = from + text.slice(0, m.index + m[1].length - m[1].trimStart().length).split("\n").length - 1;
    const before = text.slice(0, m.index) + m[1].slice(0, m[1].length - m[1].replace(/\/\*[\s\S]*?\*\/\s*/g, "").trimStart().length);
    if (!selector || selector.startsWith("@font-face") || allow.test(before)) continue;
    const props = m[2].split(";").map((d) => d.split(":")[0].trim()).filter(Boolean);
    const own = selector.split(",").every((s) => { const may = pageOnly[s.trim()]; return may && props.every((p) => may.test(p)); });
    if (!own) report(file, line, `own CSS: ${selector.replace(/\s+/g, " ").slice(0, 60)}`);
  }
}

let found;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (isKit(file)) { found ??= kitMark.exec(text)?.[1]; continue; }
  if (/\.html$/.test(file)) for (const m of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) readStyles(file, m[1], text.slice(0, m.index).split("\n").length);
  else if (/\.(?:css|s[ac]ss|less)$/.test(file)) readStyles(file, text);
  else readScript(file, text);
}
if (toasts && !toaster) report(toasts.file, toasts.line, "toast without a Toaster: put <Toaster /> in the AppShell, or nobody sees it");
if (!frames) report(roots[0], 1, "no AppShell: an app stands in the kit’s frame");

/* Which version the app has: the installed package, or the mark in the stylesheet of a copy. */
for (let dir = process.cwd(); !found; dir = dirname(dir)) {
  const path = join(dir, "node_modules/@advisense/ui/package.json");
  if (existsSync(path)) found = JSON.parse(readFileSync(path, "utf8")).version;
  if (dir === dirname(dir)) break;
}
const older = (a, b) => { const [x, y] = [a, b].map((v) => v.split(".").map(Number)); const i = x.findIndex((n, at) => n !== y[at]); return i >= 0 && x[i] < y[i]; };
if (!found) report(roots[0], 1, "which version of Advisense UI this is can’t be told: copy the whole advisense-ui.css, its first line has it");
else if (older(found, VERSION)) report(roots[0], 1, `Advisense UI is ${found}, and this check came with ${VERSION}: take both from the same version`);
if (args.includes("--latest")) {
  try {
    const answer = await fetch("https://raw.githubusercontent.com/JimLundin/advisense-ui/main/package.json", { signal: AbortSignal.timeout(10_000) });
    if (!answer.ok) throw new Error(`${answer.status}`);
    const { version } = await answer.json();
    if (found && older(found, version)) report(roots[0], 1, `Advisense UI is ${found}. The latest is ${version}`);
  } catch (error) { console.warn(`advisense-check: the latest version could not be read (${error.message})`); }
}

if (problems.length) {
  problems.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  for (const p of problems) console.error(`${p.file}:${p.line}  ${p.text}`);
  console.error(`advisense-check: ${problems.length} ${problems.length === 1 ? "place goes" : "places go"} around the kit. Is something missing in it? Ask for it, or write "advisense-allow: why" on the line.`);
  process.exit(1);
}
console.log(`advisense-check: ok (${files.length} files, Advisense UI ${found})`);
