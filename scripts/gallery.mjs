// Builds dist/gallery/index.html: every preview in docs/previews, rendered with the built package, light and dark, in the app look or the public one.
// Run `npm run build` first. Open the file in a browser; no server needed.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, cpSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";
const require = createRequire(import.meta.url);
const out = "dist/gallery";
mkdirSync(out, { recursive: true });
copyFileSync("dist/advisense-ui.iife.js", `${out}/advisense-ui.iife.js`);
copyFileSync("dist/advisense-ui.css", `${out}/advisense-ui.css`);
cpSync("dist/fonts", `${out}/fonts`, { recursive: true });
const pkgDir = (name) => dirname(require.resolve(`${name}/package.json`));
copyFileSync(`${pkgDir("react")}/umd/react.production.min.js`, `${out}/react.js`);
copyFileSync(`${pkgDir("react-dom")}/umd/react-dom.production.min.js`, `${out}/react-dom.js`);

// Neutral placeholder for brand photography (photos are not kept in this public repository).
const placeholder = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a38"/><stop offset="1" stop-color="#b6b4ad"/></linearGradient></defs><rect width="1200" height="800" fill="url(#g)"/></svg>');

const cards = [];
for (const file of readdirSync("docs/previews").filter((f) => f.endsWith(".html")).sort()) {
  const name = file.replace(/\.html$/, "");
  const src = readFileSync(`docs/previews/${file}`, "utf8");
  const [, group = "", height = "200"] = src.match(/@dsCard group="([^"]*)" height=(\d+)/) ?? [];
  for (const theme of ["light", "dark"]) {
    const page = `<!doctype html><html data-adv-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="advisense-ui.css"><style>body{margin:0;background:var(--adv-ground)}</style><script>if(location.hash==="#public")document.documentElement.setAttribute("data-adv-style","public")</script></head><body>
<script src="react.js"></script><script src="react-dom.js"></script><script src="advisense-ui.iife.js"></script>
<script>var IMG_HERO=${JSON.stringify(placeholder)}, IMG_CARD=IMG_HERO;</script>
${src}</body></html>`;
    writeFileSync(`${out}/${name}-${theme}.html`, page);
  }
  cards.push({ name, group, height: Number(height) + 48 });
}
const order = ["Foundations", "Actions", "Content", "Forms", "Overlays", "Navigation", "Brand layouts", "Layout", "Feedback", "Data"];
const groups = [...new Set([...order, ...cards.map((c) => c.group)])].filter((g) => cards.some((c) => c.group === g));
const index = `<!doctype html><html><head><meta charset="utf-8"><title>Advisense UI gallery</title>
<style>:root{scrollbar-width:thin;scrollbar-color:#777670 #f4f4f2}body{font:14px system-ui,sans-serif;margin:0;padding:24px 32px;background:#f4f4f2}h1{font-weight:500}h2{margin:40px 0 8px}
.c{margin:16px 0 28px}.c h3{margin:0 0 8px;font:600 13px monospace}.c a{font-weight:400;color:#555;margin-left:8px}
.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}iframe{width:100%;border:1px solid #ddd;background:#fff}
@media(max-width:900px){.row{grid-template-columns:1fr}}</style></head><body><h1>Advisense UI gallery</h1>
<p><button id="look" type="button" style="font:inherit;padding:6px 14px">Show the public look</button></p>
<p>Every component preview, light and dark. Resize the window to see responsive behaviour. Guidelines: docs/components.</p>
${groups.map((g) => `<h2>${g}</h2>` + cards.filter((c) => c.group === g).map((c) => `<div class="c"><h3>${c.name}<a href="${c.name}-light.html">open</a></h3>
<div class="row"><iframe loading="lazy" src="${c.name}-light.html" style="height:${c.height}px"></iframe><iframe loading="lazy" src="${c.name}-dark.html" style="height:${c.height}px"></iframe></div></div>`).join("")).join("\n")}
<script>
const look = document.getElementById("look");
look.addEventListener("click", () => {
  const hash = document.body.toggleAttribute("data-public") ? "#public" : "";
  look.textContent = hash ? "Show the app look" : "Show the public look";
  for (const f of document.querySelectorAll("iframe")) { const next = f.cloneNode(); next.src = f.src.split("#")[0] + hash; f.replaceWith(next); }
  for (const a of document.querySelectorAll(".c a")) a.href = a.href.split("#")[0] + hash;
});
</script>
</body></html>`;
writeFileSync(`${out}/index.html`, index);
console.log(`gallery: ${cards.length} components → ${out}/index.html`);
