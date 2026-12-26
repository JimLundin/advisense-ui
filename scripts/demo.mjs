// Builds the demo apps and the device lab into dist/demo/. Run `npm run build` first (it compiles the stylesheet).
//   dist/demo/index.html      device lab: a demo as the whole screen, or at phone, foldable, landscape, tablet, laptop and desktop sizes
//   dist/demo/<name>.html     each demo on its own: open it on a real phone or tablet
// The demos import "@advisense/ui" exactly as an app would; here it resolves to src/.
import { build } from "esbuild";
import { copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const out = "dist/demo";
const demos = [
  { name: "app", title: "Engagements", routes: [["For you", "#/today"], ["Review and send", "#/work/W-38"], ["Choose a way", "#/work/W-40"], ["Agent at work", "#/work/W-41"], ["Your feedback", "#/feedback"], ["Conversation with an answer", "#/work/W-36"], ["All work", "#/work"], ["Give a task", "#/give"], ["What agents may do", "#/agents/planner"], ["Register", "#/engagements"], ["Board", "#/board"], ["Record", "#/engagements/E-318"], ["By hand, in steps", "#/new/3"], ["Settings", "#/settings/look"], ["Missing things", "#/states"], ["Sign in", "#/signin"]] },
  { name: "workspace", title: "Risk workspace", routes: [["Overview", "#/overview"], ["Review a rating", "#/work/W-22"], ["Agent at work", "#/work/W-24"], ["Give a task", "#/give"], ["Risks", "#/risks"], ["Risk detail", "#/risks/R-104"], ["New risk, by hand", "#/new"], ["Controls", "#/controls"], ["Risk map", "#/map"], ["Reports", "#/reports"], ["Client file", "#/client"], ["Inbox", "#/inbox/2"], ["Team", "#/team"], ["Settings", "#/settings"]] },
  { name: "review", title: "Tasks", routes: [["Review", "#/T-214"], ["Code changes", "#/T-214/changes"], ["One question", "#/T-209"], ["Work list", "#/"], ["Give a task", "#/give"]] },
  { name: "home", title: "Home", routes: [["Your apps", "#/"], ["An app that isn’t open to you", "#/closed"]] },
  { name: "website", title: "Website", style: "public", routes: [["Home", "#"]] },
];
mkdirSync(out, { recursive: true });
copyFileSync("dist/advisense-ui.css", `${out}/advisense-ui.css`);
cpSync("dist/fonts", `${out}/fonts`, { recursive: true });

const bundle = (name) => build({
  entryPoints: [`demo/${name}.tsx`], bundle: true, format: "iife", target: "es2020", minify: true, legalComments: "none",
  jsx: "automatic", alias: { "@advisense/ui": "./src/index.ts" }, define: { "process.env.NODE_ENV": '"production"' },
  outfile: `${out}/${name}.js`,
});

for (const d of demos) {
  await bundle(d.name);
  writeFileSync(`${out}/${d.name}.html`, `<!doctype html>
<html lang="en"${d.style ? ` data-adv-style="${d.style}"` : ""}><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${d.title} · Advisense UI demo</title>
<link rel="stylesheet" href="advisense-ui.css">
<style>body{margin:0}#root{isolation:isolate}</style>
</head><body><div id="root"></div><script src="${d.name}.js"></script></body></html>
`);
}

await bundle("lab");
const lab = readFileSync("demo/lab.html", "utf8").replace("/*DEMOS*/[]", JSON.stringify(demos));
writeFileSync(`${out}/index.html`, lab);
console.log(`demo: ${demos.map((d) => d.name).join(", ")} + device lab → ${out}/index.html`);
