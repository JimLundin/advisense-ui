// Accessibility check, against the built package (npm run build && npm run gallery && npm run demo).
//  1. Keyboard focus is visible: every Tab stop in every preview and demo route draws an outline, on the element or
//     on the frame around it, at least 2px wide and at least 3:1 against the page ground.
//  2. Every Tab stop has an accessible name, and scrolls clear of the shell's sticky bars.
//  3. axe-core finds no WCAG 2.2 A or AA violation in any preview (light and dark) or demo route (phone and desktop,
//     light and dark).
//  4. What opens a menu or a panel is a button, not an image.
//  5. With forced colours (Windows contrast themes) a pressed toggle still differs from an unpressed one.
// It cannot hear a screen reader: what is announced, and when, still needs a person. See docs/accessibility.md.
// Run: npm run test:a11y
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { launch, fileUrl, reporter, root } from "./lib.mjs";

const report = reporter("a11y");
if (!existsSync(resolve(root, "dist/gallery/index.html"))) throw new Error('dist/gallery is missing: run "npm run gallery" first');
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const previews = readdirSync(resolve(root, "docs/previews")).filter((f) => f.endsWith(".html")).map((f) => f.replace(/\.html$/, ""));
const routes = { home: ["#/", "#/closed"], workspace: ["#/overview", "#/work/W-22", "#/risks", "#/risks/R-104", "#/new", "#/controls", "#/reports", "#/map", "#/client", "#/inbox/2", "#/team", "#/settings"], website: ["#"], review: ["#/T-209", "#/T-214", "#/T-214/changes"], app: ["#/feedback", "#/today", "#/work", "#/work/W-38", "#/work/W-40", "#/work/W-41", "#/work/W-34", "#/give", "#/agents/planner", "#/engagements", "#/board", "#/engagements/E-318", "#/new/3", "#/settings/look", "#/states", "#/signin"] };
const sizes = [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]];

// Rules that do not apply. The previews are fragments, not pages, so the page-level rules are off for them.
const fragmentRules = ["document-title", "html-has-lang", "landmark-one-main", "region", "page-has-heading-one"];
// aria-hidden-focus: Base UI's focus guards are focusable and hidden on purpose; they hand focus on at once.
// region: floating surfaces (menus, popovers, toasts) are portalled to the end of the body, outside the landmarks.
const always = ["aria-hidden-focus"];

async function axe(page, where, off) {
  await page.addScriptTag({ content: axeSource });
  const violations = await page.evaluate(async (off) => {
    const res = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
      rules: Object.fromEntries(off.map((id) => [id, { enabled: false }])),
    });
    /* A target that lies half under a bar that stays on the screen is only small where the page happens to be scrolled to: look again with it in the middle. */
    for (const v of res.violations.filter((one) => one.id === "target-size")) {
      const small = [];
      for (const node of v.nodes) {
        const el = document.querySelector(node.target[0]);
        el.scrollIntoView({ block: "center", behavior: "instant" });
        const again = await window.axe.run(el, { runOnly: { type: "rule", values: ["target-size"] } });
        if (again.violations.length) small.push(node);
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      v.nodes = small;
    }
    return res.violations.filter((v) => v.nodes.length).map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0].html.slice(0, 120)}`);
  }, [...always, ...off]);
  for (const v of violations) report.fail(`${where}: axe ${v}`);
  /* What opens something is a control to a screen reader too, not an image or a plain box that happens to take a click. */
  const boxes = await page.$$eval("[aria-haspopup], [aria-expanded]", (els) => els
    .filter((e) => !(e.hasAttribute("role") ? ["button", "combobox", "menuitem", "link", "tab", "treeitem", "row"].includes(e.getAttribute("role")) : e.matches("button, a[href], input, select, textarea, summary")))
    .map((e) => e.cloneNode(false).outerHTML.slice(0, 120)));
  for (const b of boxes) report.fail(`${where}: opens something and is not a button: ${b}`);
}

/** What the focused element looks like, read in the page. */
const probe = () => {
  const lum = (c) => {
    const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { if (!c.startsWith("color(")) v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  /* What is really behind an element: a see-through ground (the tints of the glass style) is laid over what is under it. */
  const ground = (el) => {
    const layers = [];
    for (let p = el; p; p = p.parentElement) {
      const c = getComputedStyle(p).backgroundColor;
      const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number);
      if (!a) continue;
      layers.push({ rgb: [r, g, b].map((v) => (c.startsWith("color(") ? v * 255 : v)), a });
      if (a === 1) break;
    }
    return `rgb(${layers.reduceRight((under, { rgb, a }) => rgb.map((v, i) => v * a + under[i] * (1 - a)), [255, 255, 255]).join(", ")})`;
  };
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  if (el.hasAttribute("data-base-ui-focus-guard")) return { guard: true };
  // The outline is on the element, or on the frame that holds it (an input inside an InputGroup, a slider thumb, the text of a MessageBar three levels down).
  let ring = null;
  for (let p = el, i = 0; p && i < 4 && !ring; p = p.parentElement, i++) {
    const cs = getComputedStyle(p);
    if (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2) {
      // A ring drawn inside the edge sits on the element's own ground; one drawn outside sits on what is around it.
      const a = lum(cs.outlineColor), b = lum(ground(parseFloat(cs.outlineOffset) < 0 ? p : p.parentElement ?? p));
      ring = { contrast: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
      // An inset ring that touches the edge also has to stand out from what is around the element, or it reads as
      // the element shrinking (a black ring on a green tile, on a black page).
      const off = parseFloat(cs.outlineOffset), w = parseFloat(cs.outlineWidth);
      if (off < 0 && -off < w * 2) {
        const c = lum(ground(p.parentElement ?? p));
        ring.edge = (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05);
      }
    }
  }
  const r = el.getBoundingClientRect();
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  const onScreen = r.bottom > 0 && r.top < innerHeight;
  const name = el.getAttribute("aria-label") || (el.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" ")
    || el.labels?.[0]?.textContent || el.textContent || el.getAttribute("placeholder") || "";
  return {
    key: `${el.tagName} ${name.trim().slice(0, 40)} ${Math.round(r.left + scrollX)},${Math.round(r.top + scrollY)}`, what: `${el.tagName.toLowerCase()} "${name.trim().slice(0, 40)}"`,
    // A dialog or panel that takes focus as a whole is a container, not a control: it needs no ring of its own.
    container: ["dialog", "alertdialog", "tabpanel"].includes(el.getAttribute("role")) || el.tagName === "MAIN",
    ring, named: !!name.trim(), covered: !onScreen || !(top && (el.contains(top) || top.contains(el))),
    place: `${Math.round(r.top)} to ${Math.round(r.bottom)} in a window of ${innerHeight}, page scrolled ${Math.round(scrollY)} of ${document.documentElement.scrollHeight - innerHeight}, under ${top ? `${top.tagName.toLowerCase()} "${(top.textContent ?? "").trim().slice(0, 30)}"` : "nothing"}`,
  };
};

async function walk(page, where, max) {
  const seen = new Set();
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(30);
    /* The shell checks where a Tab stop ended up two frames after the focus moved (useTabClear). On a busy machine that
       takes longer than any fixed wait, so wait for the frames themselves, and one more. */
    await page.evaluate(() => new Promise((done) => { let n = 3; const next = () => (n-- ? requestAnimationFrame(next) : done()); next(); }));
    const s = await page.evaluate(probe);
    if (!s) { if (seen.size) break; continue; }
    if (s.guard) continue;
    if (seen.has(s.key)) break;
    seen.add(s.key);
    if (!s.named) report.fail(`${where}: ${s.what} has no accessible name`);
    if (s.container) continue;
    if (!s.ring) report.fail(`${where}: ${s.what} shows no focus outline`);
    else if (s.ring.contrast < 3) report.fail(`${where}: focus outline of ${s.what} is ${s.ring.contrast.toFixed(1)}:1 against its ground`);
    if (s.ring && s.ring.edge < 3) report.fail(`${where}: inset focus outline of ${s.what} touches the edge and is ${s.ring.edge.toFixed(1)}:1 against the page around it`);
    if (s.covered) report.fail(`${where}: ${s.what} is focused but covered or off screen (${s.place})`);
  }
  return seen.size;
}

// Reduced motion is on throughout, so a colour transition is never caught half way.
const browser = await launch();
let stops = 0, pages = 0;

await Promise.all(["light", "dark"].map(async (theme) => {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 }, reducedMotion: "reduce" });
  for (const name of previews) {
    const page = await context.newPage();
    page.on("pageerror", (e) => report.fail(`${name}: page error: ${String(e).slice(0, 200)}`));
    await page.goto(fileUrl(`dist/gallery/${name}-${theme}.html`));
    await page.waitForTimeout(250);
    await axe(page, `${name} (${theme})`, fragmentRules);
    const n = await walk(page, `${name} (${theme})`, 45); stops += n; if (process.env.A11Y_VERBOSE) console.log(name, theme, n);
    pages++;
    await page.close();
  }
  await context.close();
}));

await Promise.all(sizes.flatMap(([size, viewport]) => ["light", "dark"].map(async (theme) => {
  const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
  for (const [demo, list] of Object.entries(routes)) for (const route of list) {
    const page = await context.newPage();
    const where = `${demo}${route} at ${size} (${theme})`;
    await page.goto(fileUrl(`dist/demo/${demo}.html`) + route);
    await page.evaluate((t) => document.documentElement.setAttribute("data-adv-theme", t), theme);
    await page.waitForTimeout(400);
    await axe(page, where, []);
    if (theme === "light") { const n = await walk(page, where, 90); stops += n; if (process.env.A11Y_VERBOSE) console.log(where, n); }
    pages++;
    await page.close();
  }
  await context.close();
})));

// Forced colours: the pressed toggle must not look like the unpressed one.
{
  const context = await browser.newContext({ viewport: { width: 1000, height: 400 }, forcedColors: "active" });
  const page = await context.newPage();
  await page.goto(fileUrl("dist/gallery/Toggle-light.html"));
  await page.waitForTimeout(250);
  const [on, off] = await page.evaluate(() => ["true", "false"].map((v) => getComputedStyle(document.querySelector(`[aria-pressed="${v}"]`)).backgroundColor));
  if (on === off) report.fail(`forced colours: a pressed Toggle has the same ground as an unpressed one (${on})`);
  await context.close();
}

await browser.close();
report.done(`${pages} pages, ${stops} tab stops`);
