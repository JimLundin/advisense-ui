// Style check, against the built package: a style may only change how things look, never whether they can be read.
// For the app style, in both themes: text against the pixels that are really behind it (glass lets the page through, which
// axe cannot judge), axe on every preview, and the plain fallback for readers who ask for less transparency, more contrast, or print.
// Run: npm run test:styles   (needs npm run build, gallery and demo)
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { launch, fileUrl, reporter, root } from "./lib.mjs";

const report = reporter("styles");
const browser = await launch();
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const themes = ["light", "dark"];
let read = 0;

/** Every piece of text on the screen: its colour, its size and where it is. */
const collect = () => {
  const out = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const el = n.parentElement;
    if (!n.textContent.trim() || el.closest("script,style,[disabled],[aria-disabled=true],[data-disabled],.adv\\:sr-only,[inert]")) continue;
    let faint = false;
    for (let p = el; p; p = p.parentElement) if (getComputedStyle(p).opacity !== "1") faint = true;
    if (faint || getComputedStyle(el).visibility === "hidden" || el.className.includes?.("material")) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const cs = getComputedStyle(el);
    for (const r of range.getClientRects()) {
      if (r.width < 4 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) continue;
      /* Text that something else lies over is not judged. */
      const free = [1, r.width / 2, r.width - 1].flatMap((x) => [1, r.height / 2, r.height - 1].map((y) => [x, y])).every(([x, y]) => { const top = document.elementFromPoint(r.left + x, r.top + y); return top && (el.contains(top) || top.contains(el)); });
      if (!free) continue;
      const size = parseFloat(cs.fontSize);
      out.push({ text: n.textContent.trim().slice(0, 30), color: el.closest("svg") ? cs.fill : cs.color, large: size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700), box: [r.left, r.top, r.width, r.height].map(Math.round) });
    }
  }
  /* The words in an empty box. */
  const pen = document.createElement("canvas").getContext("2d");
  for (const el of document.querySelectorAll("input:placeholder-shown, textarea:placeholder-shown")) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (el.disabled || !r.width || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight || document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) !== el) continue;
    pen.font = cs.font;
    const side = parseFloat(cs.paddingLeft), top = parseFloat(cs.paddingTop);
    out.push({ text: el.placeholder.slice(0, 30), color: getComputedStyle(el, "::placeholder").color, large: false, box: [r.left + side, r.top + top, Math.min(pen.measureText(el.placeholder).width, r.width - side * 2), Math.min(parseFloat(cs.lineHeight), r.height - top)].map(Math.round) });
  }
  return out;
};

/** The contrast of each text with the picture of the page without its text. The worst tenth of its box counts. */
const judge = async ([shot, items]) => {
  const image = new Image();
  image.src = `data:image/png;base64,${shot}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.width; canvas.height = image.height;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.drawImage(image, 0, 0);
  const lum = (r, gr, b) => { const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(gr) + 0.0722 * f(b); };
  return items.map((it) => {
    const own = lum(...it.color.match(/[\d.]+/g).slice(0, 3).map(Number));
    const px = g.getImageData(...it.box).data;
    const all = [];
    for (let i = 0; i < px.length; i += 4) { const l = lum(px[i], px[i + 1], px[i + 2]); all.push((Math.max(l, own) + 0.05) / (Math.min(l, own) + 0.05)); }
    all.sort((a, b) => a - b);
    return { ...it, contrast: all[Math.floor(all.length / 10)] };
  }).filter((it) => it.contrast < (it.large ? 3 : 4.5));
};

async function contrast(page, where) {
  const items = await page.evaluate(collect);
  if (!items.length) report.fail(`${where}: no text found`);
  read += items.length;
  const hide = await page.addStyleTag({ content: "*, ::placeholder { -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; caret-color: transparent !important } svg text, svg text * { fill: transparent !important }" });
  const shot = (await page.screenshot()).toString("base64");
  await hide.evaluate((e) => e.remove());
  for (const it of await page.evaluate(judge, [shot, items])) report.fail(`${where}: "${it.text}" is ${it.contrast.toFixed(2)}:1`);
}

/* ---- 1. The demo apps, at the top and scrolled so that content lies under the bars, and with a surface open over them ---- */
const routes = ["app.html#/feedback", "workspace.html#/overview", "workspace.html#/work/W-22", "workspace.html#/risks/R-104", "workspace.html#/new", "workspace.html#/controls", "workspace.html#/reports", "workspace.html#/map", "workspace.html#/client", "workspace.html#/inbox/2", "workspace.html#/settings", "review.html#/T-209", "review.html#/T-214", "review.html#/T-214/changes", "app.html#/today", "app.html#/work", "app.html#/work/W-38", "app.html#/work/W-40", "app.html#/work/W-41", "app.html#/give", "app.html#/agents/planner", "app.html#/engagements", "app.html#/board", "app.html#/engagements/E-318", "app.html#/new/3", "app.html#/settings/look", "app.html#/states", "app.html#/signin"];
const open = { "workspace.html#/client": "tbody tr button", "workspace.html#/overview": "button[aria-label*='Search' i]", "workspace.html#/new": "[role=combobox]" };
await Promise.all(themes.flatMap((theme) => [[1440, 900], [393, 852]].map(async ([width, height]) => {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce" });
  for (const route of routes) {
    const page = await context.newPage();
    const where = `${route} at ${width} (${theme})`;
    page.on("pageerror", (e) => report.fail(`${where}: ${String(e).slice(0, 160)}`));
    await page.goto(fileUrl("dist/demo/") + "/" + route);
    await page.waitForTimeout(300);
    await contrast(page, where);
    await page.evaluate(() => { for (const e of [document.scrollingElement, ...document.querySelectorAll("main, main *")]) if (e.scrollHeight > e.clientHeight + 40) e.scrollTop = 130; });
    await page.waitForTimeout(100);
    await contrast(page, `${where}, scrolled`);
    if (open[route]) {
      await page.locator(open[route]).filter({ visible: true }).first().click();
      await page.waitForTimeout(300);
      /* Base UI lets a menu that has just opened take no pointer for a moment, and collect asks what lies under one. */
      await page.waitForFunction(`(${collect})().length > 0`, null, { timeout: 5000 }).catch(() => {});
      if (!(await page.locator("[role=menu], [role=dialog], [role=listbox]").count())) report.fail(`${where}: nothing opened`);
      await contrast(page, `${where}, with a surface open`);
    }
    await page.close();
  }
  await context.close();
})));

/* ---- 1b. The worst that can lie under the bars: all black and all white, as in a photo. The labels in them still have to be read ---- */
await Promise.all(themes.flatMap((theme) => ["black", "white"].map(async (ground) => {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, colorScheme: theme, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(fileUrl("dist/demo/") + "/workspace.html#/overview");
  await page.waitForTimeout(300);
  await page.evaluate((colour) => {
    const photo = document.querySelector("main").appendChild(document.createElement("div"));
    photo.style.cssText = `position:absolute;left:0;right:0;top:0;height:${document.documentElement.scrollHeight}px;z-index:9;background:${colour}`;
    scrollTo(0, 300);
  }, ground);
  await page.waitForTimeout(200);
  await contrast(page, `the bars over ${ground} (${theme})`);
  await context.close();
})));

/* ---- 2. Every component, by axe ---- */
await Promise.all(themes.map(async (theme) => {
  const context = await browser.newContext({ viewport: { width: 1000, height: 800 }, reducedMotion: "reduce" });
  for (const file of readdirSync(resolve(root, "dist/gallery")).filter((f) => f.endsWith(`-${theme}.html`))) {
    const page = await context.newPage();
    page.on("pageerror", (e) => report.fail(`${file}: ${String(e).slice(0, 160)}`));
    await page.goto(fileUrl(`dist/gallery/${file}`));
    await page.waitForTimeout(200);
    await page.addScriptTag({ content: axeSource });
    for (const v of await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["color-contrast"] })).violations.flatMap((r) => r.nodes.map((n) => n.html.slice(0, 120))))) report.fail(`${file}: contrast of ${v}`);
    await page.close();
  }
  await context.close();
}));

/* ---- 3. Who asks for less transparency or more contrast, or prints, gets solid grounds ---- */
for (const [name, media] of [["less transparency", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] }], ["more contrast", { features: [{ name: "prefers-contrast", value: "more" }] }], ["print", { media: "print" }]]) for (const theme of themes) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: theme });
  const page = await context.newPage();
  await page.goto(fileUrl("dist/demo/workspace.html") + "#/overview");
  const features = [...(media.features ?? []), { name: "prefers-color-scheme", value: theme }];
  await (await context.newCDPSession(page)).send("Emulation.setEmulatedMedia", { ...media, features });
  await page.waitForTimeout(300);
  const left = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    const alpha = (name) => { const probe = document.body.appendChild(document.createElement("i")); probe.style.background = cs.getPropertyValue(name); const c = getComputedStyle(probe).backgroundColor; probe.remove(); return /^rgba\(/.test(c) ? `${name} ${c}` : null; };
    return [...["--adv-panel", "--adv-bar", "--adv-top", "--adv-frame", "--adv-float", "--adv-figure", "--adv-field"].map(alpha).filter(Boolean),
      ...[...document.querySelectorAll("*")].filter((e) => getComputedStyle(e).backdropFilter !== "none").map((e) => `frost on ${e.tagName}`)];
  });
  if (name === "print" && (await page.$eval("[data-adv-shell]", (e) => getComputedStyle(e).backgroundColor)) !== "rgb(255, 255, 255)") left.push("the page is not white");
  for (const l of left) report.fail(`${name} (${theme}): still see-through: ${l}`);
  await context.close();
}

/* ---- 4. Boxes that stand together share their edges. The public style draws many of them as a line; here every one shows ---- */
const at = async (route, width, height, theme = "light") => {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: "reduce", hasTouch: width < 1000 });
  const page = await context.newPage();
  await page.goto(fileUrl("dist/demo/") + `/workspace.html#/${route}`);
  await page.waitForTimeout(300);
  return page;
};
const expect = (what, ok, seen) => { if (!ok) report.fail(`${what}: ${JSON.stringify(seen)}`); };
const box = (locator) => locator.evaluate((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height }; });
const near = (a, b) => Math.abs(a - b) <= 1;
await Promise.all([
  async () => {
    const page = await at("overview", 1440, 900);
    const gaps = await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => getComputedStyle(e).display === "grid" && e.children.length > 1 && getComputedStyle(e).gridTemplateColumns.split(" ").length > 1 && e.getBoundingClientRect().width > 600).map((e) => getComputedStyle(e).columnGap));
    expect("the rows of tiles have different gaps", gaps.length > 1 && new Set(gaps).size === 1, gaps);
    await page.context().close();
  },
  ...[1440, 393].map((width) => async () => {
    const page = await at("new", width, 852);
    const select = page.getByRole("combobox").first(), field = await box(select);
    await select.click();
    await page.waitForTimeout(300);
    const list = await box(page.getByRole("listbox").locator(".."));
    expect(`the list of a Select is not as wide as its field at ${width}px`, near(field.left, list.left) && near(field.right, list.right), { field, list });
    await page.context().close();
  }),
  async () => {
    const page = await at("settings", 393, 852);
    const bar = page.locator("[data-adv-action-bar]"), outer = await box(bar), button = await box(bar.locator("> *"));
    expect("a button alone in an ActionBar has a box around it", near(outer.left, button.left) && near(outer.right, button.right) && near(outer.top, button.top) && near(outer.bottom, button.bottom), { outer, button });
    const dock = await box(page.locator("nav").filter({ visible: true }).last());
    expect("an ActionBar and the bottom bar have different widths", near(outer.left, dock.left) && near(outer.right, dock.right), { outer, dock });
    await page.context().close();
  },
  ...[[852, 393], [740, 360]].map(([width, height]) => async () => {
    const page = await at("overview", width, height);
    const current = page.locator("nav [aria-current]").filter({ visible: true }).first(), ground = await box(current), label = await box(current.locator("> :last-child"));
    expect(`the label of the current page touches the edge of its ground at ${width}×${height}`, ground.bottom - label.bottom >= (height < 380 ? 1 : 4), { ground, label });
    await page.context().close();
  }),
].map((run) => run()));

await browser.close();
report.done(`${read} texts measured`);
