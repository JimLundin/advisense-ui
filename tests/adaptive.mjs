// Adaptivity check. Opens every view of the demo apps at every supported form factor (and at the size-class
// boundaries) and fails when a view scrolls sideways, puts something outside the window, logs an error, or, on a
// touch screen, offers a target smaller than 44px. Run: npm run test:adaptive
import { launch, fileUrl, reporter, wear } from "./lib.mjs";

// [name, width, height, touch]
const sizes = [
  ["small phone", 320, 568, 1], ["tall foldable folded", 323, 792, 1], ["passport foldable folded", 466, 678, 1], ["passport folded, in a browser", 466, 600, 1], ["passport folded, sideways", 678, 466, 1], ["side-nav edge", 400, 660, 1], ["phone", 390, 844, 1], ["phone sideways", 844, 390, 1],
  ["tall foldable open", 619, 720, 1], ["passport foldable open", 890, 626, 1], ["passport open, larger estimate", 951, 669, 1], ["passport open, upright", 626, 890, 1], ["compact edge", 599, 900, 1], ["medium edge", 600, 900, 1], ["tablet portrait", 768, 1024, 1],
  ["container-wide edge", 790, 1000, 0], ["medium top", 839, 700, 1], ["expanded edge", 840, 700, 1], ["tablet landscape", 1180, 820, 1],
  ["laptop", 1366, 768, 0], ["desktop", 1920, 1080, 0], ["short laptop", 1280, 460, 0],
];
const views = [
  ["workspace", "#/overview"], ["workspace", "#/risks"], ["workspace", "#/risks/R-104"], ["workspace", "#/new"], ["workspace", "#/work/W-22"], ["workspace", "#/give"],
  ["workspace", "#/controls"], ["workspace", "#/reports"], ["workspace", "#/map"],
  ["workspace", "#/client"], ["workspace", "#/inbox"], ["workspace", "#/inbox/2"], ["workspace", "#/team"], ["workspace", "#/settings"], ["website", "#"], ["home", "#/"], ["home", "#/closed"],
  // The public style has its own sizes and spacing. The website demo is in it already.
  ["workspace", "#/overview", "public"], ["workspace", "#/risks/R-104", "public"], ["workspace", "#/new", "public"], ["workspace", "#/controls", "public"], ["workspace", "#/client", "public"], ["workspace", "#/map", "public"], ["workspace", "#/reports", "public"],
  ["app", "#/today"], ["app", "#/work"], ["app", "#/work/W-38"], ["app", "#/work/W-40"], ["app", "#/work/W-41"], ["app", "#/give"], ["app", "#/feedback"], ["app", "#/agents/planner"], ["app", "#/engagements"], ["app", "#/board"], ["app", "#/engagements/E-318"], ["app", "#/new/3"], ["app", "#/settings/look"], ["app", "#/states"], ["app", "#/signin"],
  ["review", "#/"], ["review", "#/T-209"], ["review", "#/T-214"], ["review", "#/T-214/changes"], ["review", "#/give"],
];
const MIN_TARGET = 44;

/** Runs in the page. */
function inspect(min) {
  const vw = document.documentElement.clientWidth;
  const out = { overflow: document.documentElement.scrollWidth - vw, outside: [], small: [] };
  const coarse = matchMedia("(pointer: coarse)").matches;
  const name = (e) => `<${e.tagName.toLowerCase()}> "${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 32)}"`;
  const clipped = (e) => { for (let a = e.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") return true; return false; };
  const px = (v) => (v.endsWith("px") ? parseFloat(v) : 0);
  for (const e of document.querySelectorAll("body *")) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === "hidden") continue;
    if ((r.right > vw + 1 || r.left < -1) && !clipped(e)) out.outside.push(`${name(e)} spans ${Math.round(r.left)}–${Math.round(r.right)}px`);
    if (!coarse || !e.matches("a,button,input,select,textarea,[role=button],[role=tab],[role=checkbox],[role=switch],[role=radio]")) continue;
    // A link in the middle of a sentence is as high as its line: a larger target would lie over the lines around it (WCAG 2.5.8, "inline").
    if (e.matches("a") && cs.display === "inline" && [...e.parentElement.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
    if (r.width <= 1 || cs.opacity === "0") continue; // the hidden native input behind a custom control
    // The target is the element, or the invisible hit area it carries (::after), or the label or field box around it.
    let w = r.width, h = r.height;
    const after = getComputedStyle(e, "::after");
    if (after.content !== "none" && after.position === "absolute") { w = Math.max(w, px(after.width)); h = Math.max(h, px(after.height)); }
    const box = e.closest("label") || (e.matches("input,textarea") && px(cs.borderTopWidth) === 0 ? e.closest("[class*='has-[input'], [class*='has-[:is(input']") : null);
    if (box) {
      const b = box.getBoundingClientRect(), more = getComputedStyle(box, "::after"), out = more.content !== "none" && more.position === "absolute";
      w = Math.max(w, b.width, out ? px(more.width) : 0); h = Math.max(h, b.height, out ? px(more.height) : 0);
    }
    if (w < min || h < min) out.small.push(`${name(e)} is ${Math.round(w)}×${Math.round(h)}px`);
  }
  return out;
}

const report = reporter("adaptive");
const browser = await launch();
let count = 0;
const left = [...sizes];
/* Four sizes at a time. */
await Promise.all([1, 2, 3, 4].map(async () => { for (let size; (size = left.shift());) await at(...size); }));

async function at(label, width, height, touch) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch });
  for (const [demo, route, style] of views) {
    const page = await context.newPage();
    if (style) await wear(page, style);
    const where = `${demo}${route}${style ? ` in ${style}` : ""} at ${label} (${width}×${height})`;
    page.on("console", (m) => m.type() === "error" && report.fail(`${where}: console error: ${m.text().slice(0, 160)}`));
    page.on("pageerror", (e) => report.fail(`${where}: ${String(e).slice(0, 160)}`));
    await page.goto(fileUrl(`dist/demo/${demo}.html`) + route);
    await page.waitForTimeout(300);
    const r = await page.evaluate(inspect, MIN_TARGET);
    if (r.overflow > 0) report.fail(`${where}: page scrolls sideways by ${r.overflow}px`);
    for (const o of r.outside.slice(0, 3)) report.fail(`${where}: outside the window: ${o}`);
    for (const s of [...new Set(r.small)].slice(0, 5)) report.fail(`${where}: touch target under ${MIN_TARGET}px: ${s}`);
    await page.close();
    count++;
  }
  await context.close();
}

// The device lab itself: a frame for every device, with the app drawn inside it.
{
  const page = await browser.newPage();
  page.on("pageerror", (e) => report.fail(`device lab: ${String(e).slice(0, 160)}`));
  await page.goto(fileUrl("dist/demo/index.html"));
  await page.waitForTimeout(1500);
  const frames = page.frames().filter((f) => f !== page.mainFrame());
  if (frames.length < 10) report.fail(`device lab: shows ${frames.length} device frames`);
  for (const f of frames) if (!(await f.evaluate(() => document.getElementById("root")?.childElementCount))) report.fail(`device lab: an empty frame (${f.url()})`);
  await page.close();

  // On a phone the app is the whole screen, and the lab's options open from its top bar.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const phone = await context.newPage();
  phone.setDefaultTimeout(8000);
  phone.on("pageerror", (e) => report.fail(`device lab on a phone: ${String(e).slice(0, 160)}`));
  await phone.goto(fileUrl("dist/demo/index.html"));
  const app = phone.frameLocator("iframe");
  const pick = async (label, option) => { await phone.getByRole("combobox", { name: label }).click(); await phone.getByRole("option", { name: option, exact: true }).click(); };
  try {
    await app.getByRole("button", { name: "Lab options" }).click();
    await pick("App", "Risk workspace");
    await pick("Page", "Reports");
    await app.getByRole("heading", { level: 1, name: "Reports", includeHidden: true }).waitFor();
    await pick("App", "Engagements");
    await app.getByRole("heading", { level: 1, name: "For you", includeHidden: true }).waitFor();
    await phone.getByRole("button", { name: "Dark" }).click();
    await app.locator("html[data-adv-theme=dark]").waitFor({ state: "attached" });
    await phone.getByRole("button", { name: "All sizes" }).click();
    await phone.locator("iframe").nth(9).waitFor({ state: "attached" });
    const { overflow } = await phone.evaluate(inspect, MIN_TARGET);
    if (overflow > 0) report.fail(`device lab on a phone: scrolls sideways by ${overflow}px`);
  } catch (e) { report.fail(`device lab on a phone: ${String(e).slice(0, 200)}`); }
  await context.close();
}
await browser.close();
report.done(`${count} views × sizes`);
