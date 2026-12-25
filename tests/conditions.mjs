// Conditions check, against the built package: the same screens when something about the device or the reader differs.
// The camera of a phone held sideways, paper, larger text, a page zoomed in to 400% and high contrast.
// Run: npm run test:conditions
import { launch, fileUrl, reporter, harness } from "./lib.mjs";

const report = reporter("conditions");
const browser = await launch();
const APP = fileUrl("dist/demo/workspace.html") + "#/";
const SITE = fileUrl("dist/demo/website.html");

/** Opens a page. `insets` stands in for what the device covers (env(safe-area-inset-*)). */
async function open(url, width, height, { insets, from = browser, ...options } = {}) {
  const context = await from.newContext({ viewport: { width, height }, reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  if (insets) await (await context.newCDPSession(page)).send("Emulation.setSafeAreaInsetsOverride", { insets });
  await page.goto(url);
  await page.waitForTimeout(400);
  return page;
}
/** Text, icons and controls that show on screen and reach into the covered parts at the sides or the top. */
const covered = (page, { left = 0, right = 0, top = 0 }) => page.evaluate(([l, r, t]) => {
  const out = [];
  /* What a scrolling row has cut off is not on the screen. */
  const clip = (el, b) => {
    let { left, right } = b;
    const { top, bottom } = b;
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      if (getComputedStyle(p).overflowX === "visible") continue;
      const c = p.getBoundingClientRect();
      left = Math.max(left, c.left); right = Math.min(right, c.right);
    }
    return { left, right, top, bottom, width: right - left, height: bottom - top };
  };
  const say = (name, el, rect) => {
    const b = clip(el, rect);
    if (b.width < 2 || b.height < 2 || b.bottom <= 0 || b.top >= innerHeight || b.right <= 0 || b.left >= innerWidth) return;
    if (b.left < l - 1 || b.right > innerWidth - r + 1 || (t && b.top < t - 1)) out.push(`${name} at ${Math.round(b.left)}–${Math.round(b.right)}, ${Math.round(b.top)}`);
  };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const el = n.parentElement;
    if (!n.data.trim() || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || el.closest("script, style, .adv\\:sr-only")) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    say(`"${n.data.trim().slice(0, 24)}"`, el, range.getBoundingClientRect());
  }
  /* A button without a ground of its own is seen by its words or its sign, which are looked at above: what can be pressed may reach further. */
  const drawn = (el) => !el.matches("button") || ["backgroundColor", "borderTopColor"].some((of) => { const colour = getComputedStyle(el)[of]; return colour !== "rgba(0, 0, 0, 0)" && !colour.endsWith("/ 0)"); });
  for (const el of document.querySelectorAll("button, input, svg")) if (drawn(el) && el.checkVisibility({ visibilityProperty: true }) && !el.closest("[aria-hidden]:not(svg)")) say(el.tagName.toLowerCase(), el, el.getBoundingClientRect());
  return out.slice(0, 4);
}, [left, right, top]);

/* ---- 1. Nothing to read or press is under the camera or the status bar ---- */
const SIDEWAYS = { top: 0, left: 59, right: 59, bottom: 21 };
const UPRIGHT = { top: 59, left: 0, right: 0, bottom: 34 };
const phone = { hasTouch: true, isMobile: true };
await Promise.all([
  ...["overview", "risks", "risks/R-104", "new", "client", "inbox/2", "settings", "reports"].map((v) => [APP + v, v]), [SITE, "website"],
].map(async ([url, name]) => {
  for (const [insets, w, h, how] of [[SIDEWAYS, 852, 393, "sideways"], [UPRIGHT, 393, 852, "upright, installed"]]) {
    const page = await open(url, w, h, { insets, ...phone });
    /* A conversation opens at its end. What has scrolled up lies under the cover of the top bar, so look at the page from its start. */
    await page.evaluate(() => scrollTo(0, 0));
    const bad = await covered(page, insets);
    if (bad.length) report.fail(`${name}, ${how}: covered by the device: ${bad.join("; ")}`);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) report.fail(`${name}, ${how}: the page scrolls sideways by ${wide}px`);
    await page.context().close();
  }
}));
{
  const page = await open(`${APP}overview`, 852, 393, { insets: SIDEWAYS, ...phone });
  await page.locator("nav button:visible", { hasText: "More" }).click();
  await page.waitForTimeout(400);
  const left = await page.evaluate(() => Math.min(...[...document.querySelectorAll("[role=dialog] a, [role=dialog] h2")].map((e) => e.getBoundingClientRect().left)));
  if (left < 59) report.fail(`the More drawer starts ${left}px from the edge, under the camera`);
  await page.context().close();
}

/* ---- 2. The rail shows every destination on a very low screen ---- */
for (const height of [320, 344, 375]) {
  const page = await open(`${APP}overview`, 667, height, phone);
  const last = await page.evaluate(() => { const a = [...document.querySelectorAll("nav button, nav a")].filter((e) => e.checkVisibility() && /More/.test(e.textContent)); return a[0].getBoundingClientRect().bottom; });
  if (last > height) report.fail(`rail at ${height}px high: More ends at ${Math.round(last)}px`);
  await page.context().close();
}

/* ---- 3. A page zoomed in to 400%: only the navigation keeps its place ---- */
{
  const page = await open(`${APP}new`, 320, 256);
  await page.evaluate(() => scrollTo(0, 300));
  await page.waitForTimeout(200);
  const free = await page.evaluate(() => {
    const fixed = [...document.querySelectorAll("header, nav, [data-adv-action-bar], button")].filter((e) => e.checkVisibility() && ["fixed", "sticky"].includes(getComputedStyle(e).position)).map((e) => e.getBoundingClientRect()).filter((b) => b.bottom > 0 && b.top < innerHeight && b.width > 200);
    return innerHeight - fixed.reduce((sum, b) => sum + Math.min(b.bottom, innerHeight) - Math.max(b.top, 0), 0);
  });
  if (free < 180) report.fail(`320 × 256: only ${Math.round(free)}px is left for the page`);
  await page.context().close();
}

/* ---- 4. Paper: the light theme on every device, no navigation, whole lists ---- */
for (const colorScheme of ["light", "dark"]) {
  const page = await open(`${APP}risks/R-104`, 1280, 700, { colorScheme });
  await page.emulateMedia({ media: "print", colorScheme });
  const seen = await page.evaluate(() => {
    const show = (sel) => [...document.querySelectorAll(sel)].some((e) => e.checkVisibility());
    const list = document.querySelector("section li")?.closest("section");
    return { ink: getComputedStyle(document.querySelector("h1, h2")).color, ground: getComputedStyle(document.querySelector("[data-adv-shell]")).backgroundColor, nav: show("[data-adv-shell] nav:not(main nav), [data-adv-shell] aside"), cut: list ? getComputedStyle(list).overflowY : "no list" };
  });
  if (seen.ink !== "rgb(0, 0, 0)" || seen.ground !== "rgb(255, 255, 255)") report.fail(`print from a ${colorScheme} device: ${seen.ink} on ${seen.ground}`);
  if (seen.nav) report.fail(`print from a ${colorScheme} device: the navigation is on the paper`);
  if (seen.cut !== "visible") report.fail(`print from a ${colorScheme} device: the list pane still cuts its rows (${seen.cut})`);
  await page.context().close();
}

{
  /* A conversation is as tall as the window on a screen. On paper it starts right under its heading, on the first page. */
  const page = await open(`${APP}inbox/2`, 1280, 1400);
  await page.emulateMedia({ media: "print" });
  const tall = await page.evaluate(() => { const talk = document.querySelector("article").closest("section"), list = document.querySelector("section li").closest("section"); return Math.round(talk.getBoundingClientRect().bottom - Math.max(...[...talk.querySelectorAll("article, [role=group]"), ...list.querySelectorAll("li")].map((e) => e.getBoundingClientRect().bottom))); });
  if (tall > 100) report.fail(`print of a conversation: ${tall}px of nothing under it, so the browser moves it to a page of its own`);
  await page.context().close();
}

/* ---- 5. Larger text: the reader's own text size counts, the app's html font size does not ---- */
{
  const large = await launch(["--blink-settings=defaultFontSize=24"]);
  const [plain, big] = await Promise.all([harness(browser), harness(large)]);
  const view = `h("div", {id:"v"}, h(A.Text, null, "Text"), h(A.Icon, {name:"search"}), h(A.Button, {icon:"add"}, "New"))`;
  const measure = async ({ page, render }) => {
    await render(view);
    return page.evaluate(() => { const i = document.querySelector("#v span"); return { text: getComputedStyle(document.querySelector("#v p")).fontSize, icon: i.getBoundingClientRect().width, glyph: parseFloat(getComputedStyle(i).fontSize) }; });
  };
  const a = await measure(plain), b = await measure(big);
  if (a.text !== "15px" || b.text !== "22.5px") report.fail(`body text is ${a.text} at the normal size and ${b.text} at 150%`);
  if (b.icon !== b.glyph) report.fail(`an icon of ${b.glyph}px is in a box of ${b.icon}px`);
  await plain.page.addStyleTag({ content: "html { font-size: 62.5% }" });
  const c = await measure(plain);
  if (c.text !== a.text || c.icon !== a.icon) report.fail(`an app's html font size changes the library: ${a.text} → ${c.text}`);
  for (const [width, height] of [[393, 852], [1280, 900]]) for (const v of ["overview", "new", "client"]) {
    const page = await open(APP + v, width, height, { from: large });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (wide > 0) report.fail(`${v} at ${width}px with text at 150% scrolls sideways by ${wide}px`);
    await page.context().close();
  }
  await large.close();
}

/* ---- 6. High contrast: a chart's legend keeps its colours ---- */
{
  const page = await open(`${APP}overview`, 1280, 900, { forcedColors: "active" });
  const colours = await page.evaluate(() => [...document.querySelectorAll("figure li span")].map((e) => getComputedStyle(e).backgroundColor));
  if (new Set(colours).size < 3) report.fail(`legend in high contrast: ${colours.join(", ")}`);
  await page.context().close();
}

{
  const { page, render } = await harness(browser, { forcedColors: "active" });
  await render(`h("div", {id:"v"}, h(A.Skeleton, null))`);
  const [mark, ground] = await page.evaluate(() => [document.querySelector("#v > span"), document.body].map((e) => getComputedStyle(e).backgroundColor));
  if (mark === ground || mark === "rgba(0, 0, 0, 0)") report.fail(`skeleton in high contrast: ${mark} on ${ground}`);
}

await browser.close();
report.done("camera and status bar, low screens, 400% zoom, print, larger text, high contrast");
