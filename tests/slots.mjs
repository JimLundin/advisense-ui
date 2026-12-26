// Slot check, against the built package: whatever an app can reasonably put in a place that takes other parts or free text
// (tests/slots.scenes.mjs), it stands on its line, keeps clear of its neighbours and stays inside its place. On a touch
// screen and with a mouse, in narrow and wide places. ONLY="MessageBar" looks at the places with that in their name.
// Run: npm run test:slots
import { launch, reporter, harness } from "./lib.mjs";
import { scenes } from "./slots.scenes.mjs";

const report = reporter("slots");
const only = new RegExp(process.env.ONLY ?? "");

/** Runs in the page: what is wrong inside `box`, as [rule, what] pairs. */
function faultsIn(box, touch) {
  const found = [];
  const add = (rule, what) => found.push([rule, what]);
  const rect = (el) => el.getBoundingClientRect();
  const css = (el, part) => getComputedStyle(el, part);
  const say = (el) => `${el.getAttribute("role") ?? el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent).trim().slice(0, 24)}"`;
  const middle = (r) => (r.top + r.bottom) / 2;
  /** How far two rectangles overlap across and down; negative is the room between them. */
  const overlap = (a, b) => [Math.min(a.right, b.right) - Math.max(a.left, b.left), Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)];
  const control = "a[href],button,[role=switch],[role=checkbox],[role=radio],[role=combobox],input,textarea";

  const seen = [...box.querySelectorAll("*")].filter((el) => {
    if (el instanceof SVGElement && el.tagName !== "svg") return false;
    const r = rect(el), style = css(el);
    return r.width >= 2 && r.height >= 2 && style.visibility !== "hidden" && style.opacity !== "0" && style.clipPath === "none";
  });
  const inSight = new Set(seen);
  const opaque = (colour) => (colour.startsWith("rgba") || colour.includes("/") ? Number(colour.match(/[\d.]+/g).at(-1)) > 0.02 : colour !== "transparent");
  const painted = (el) => { const style = css(el); return opaque(style.backgroundColor) || ["Top", "Left", "Right", "Bottom"].every((side) => parseFloat(style[`border${side}Width`]) > 0 && opaque(style[`border${side}Color`])); };
  const up = (el, test) => { for (let at = el.parentElement; at && at !== box; at = at.parentElement) if (test(at)) return at; return null; };
  /** The part around `el` that cuts what does not fit, if there is one. */
  const window_ = (el) => up(el, (at) => css(at).overflowX !== "visible");
  const ground = (el) => up(el, painted);
  /** The part of an element that is not scrolled out of sight. */
  const visible = (el) => { const r = rect(el), cut = window_(el); if (!cut) return r; const q = rect(cut); return { left: Math.max(r.left, q.left), right: Math.min(r.right, q.right), top: Math.max(r.top, q.top), bottom: Math.min(r.bottom, q.bottom) }; };

  /* Every line of text, as it is seen. */
  const lines = [];
  const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  for (let node; (node = walker.nextNode());) {
    const parent = node.parentElement;
    if (!node.data.trim() || !inSight.has(parent) || css(parent).fontFamily.includes("Material")) continue;
    const cutter = css(parent).overflowX === "visible" ? window_(parent) : parent, cut = cutter && rect(cutter);
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || (cut && (r.top >= cut.bottom - 2 || r.left >= cut.right - 1))) continue;
      lines.push({ parent, text: node.data.trim().slice(0, 24), cut: !!cut, left: r.left, right: cut ? Math.min(r.right, cut.right) : r.right, top: r.top, bottom: r.bottom });
    }
  }

  /* Inside its place. What answers to the pointer may reach a little past it, as long as nothing is drawn there. */
  const place = rect(box);
  const past = (el) => { const r = rect(el), room = painted(el) ? 1 : 17; return r.right > place.right + room || r.left < place.left - room; };
  const wide = seen.filter((el) => past(el) && !window_(el));
  for (const el of wide.filter((el) => !wide.some((other) => other !== el && el.contains(other))).slice(0, 2)) add("wider than its place", `${say(el)}, ${Math.round(rect(el).left - place.left)} to ${Math.round(rect(el).right - place.left)} of ${Math.round(place.width)}`);
  for (const el of seen) {
    const style = css(el);
    if (["hidden", "clip"].includes(style.overflowY) && style.webkitLineClamp === "none" && style.textOverflow !== "ellipsis" && el.clientHeight > 4 && el.scrollHeight > el.clientHeight + 6) add("cut at the foot", `${say(el)}, ${el.scrollHeight} in ${el.clientHeight}`);
  }

  /* Clear of its neighbours. */
  const controls = seen.filter((el) => el.matches(control) && !el.closest("[aria-hidden=true]") && (css(el).position !== "absolute" || el.matches("button,a")));
  const bareField = (el) => el.matches("input,textarea") && !painted(el);
  controls.forEach((a, i) => {
    const r = visible(a);
    for (const b of controls.slice(i + 1)) {
      if (a.contains(b) || b.contains(a) || bareField(a) || bareField(b)) continue;
      const [across, down] = overlap(r, visible(b)), joined = a.closest("[role=group],[role=tablist]")?.contains(b);
      /* A press area may reach over another by a few pixels: nobody sees that, and the one in front wins. */
      if (across > 1.5 && down > (painted(a) && painted(b) ? 1.5 : 8)) add("over another control", `${say(a)} and ${say(b)}, ${Math.round(across)} by ${Math.round(down)}`);
      else if (!joined && painted(a) && painted(b) && ((down > 8 && across > -2 && across <= 1.5) || (across > 8 && down > -2 && down <= 1.5))) add("against another control", `${say(a)} and ${say(b)}`);
    }
    for (const line of lines) {
      if (a.contains(line.parent) || line.parent.contains(a)) continue;
      const [across, down] = overlap(r, { ...line, top: line.top + 3, bottom: line.bottom - 3 });
      if (down > 1 && across > (painted(a) ? 1 : 8)) add("over text", `${say(a)} over "${line.text}"`);
    }
  });
  lines.forEach((a, i) => lines.slice(i + 1).forEach((b) => { const [across, down] = overlap(a, b); if (a.parent !== b.parent && across > 1 && down > 6) add("text over text", `"${a.text}" and "${b.text}"`); }));

  /* Inside the ground it stands on, with the same room on each side. */
  for (const el of seen) {
    const on = ground(el);
    if (!on || !painted(el) || window_(el) || (css(el).position === "absolute" && !el.matches(control))) continue;
    const r = rect(el), q = rect(on), room = { left: r.left - q.left, right: q.right - r.right, top: r.top - q.top, bottom: q.bottom - r.bottom };
    if (Math.min(...Object.values(room)) < -0.6) add("outside its ground", `${say(el)} on ${say(on)}`);
    if (!el.matches(control) || on.matches(`${control},tr,td`) || q.height > r.height + 26) continue;
    if (Math.abs(room.top - room.bottom) > 1.6) add("uneven room", `${say(el)}, ${room.top.toFixed(1)} above and ${room.bottom.toFixed(1)} below`);
  }
  for (const line of lines) {
    let on = line.parent;
    if (!painted(on)) on = ground(on);
    if (!on || on === box || line.cut) continue;
    const q = rect(on);
    if (line.right > q.right + 0.6 || line.left < q.left - 0.6 || line.bottom > q.bottom + 3 || line.top < q.top - 3) add("text outside its ground", `"${line.text}" on ${say(on)}`);
  }

  /* On its line: things side by side in a row, also of a table, have their middles at one height, when each of them is one line high. */
  for (const row of seen) {
    const style = css(row);
    const across = style.display === "table-row" || (style.display.includes("flex") && style.flexDirection.startsWith("row") && style.alignItems !== "baseline");
    if (!across) continue;
    const parts = [...row.children].filter((el) => inSight.has(el) && css(el).position !== "absolute").flatMap((el) => {
      const own = lines.filter((line) => el.contains(line.parent));
      if (new Set(own.map((line) => Math.round(line.bottom / 3))).size > 1) return [];
      const first = [el, ...el.querySelectorAll("*")].find((at) => inSight.has(at) && at.matches(`${control},[role=img]`) && rect(at).height <= 60);
      if (!first && !own.length) return [];
      return [{ el, at: middle(first ? rect(first) : own[0]) }];
    });
    for (let i = 1; i < parts.length; i++) {
      const [a, b] = [parts[i - 1], parts[i]], ra = rect(a.el), rb = rect(b.el), [, down] = overlap(ra, rb);
      if (down >= Math.min(ra.height, rb.height) / 2 && Math.abs(a.at - b.at) > 1.6) add("off its line", `${say(a.el)} and ${say(b.el)}, by ${(b.at - a.at).toFixed(1)}`);
    }
  }

  /* Large enough to press. */
  if (touch) for (const el of controls) {
    if (el.disabled || el.matches("[role=combobox]") || css(el).textDecorationLine === "underline") continue;
    const reach = [el, el.closest("label"), el.matches("input,textarea") && el.parentElement].filter(Boolean).map((at) => { const more = css(at, "::after"), r = rect(at), out = more.content !== "none" && more.position === "absolute"; return [Math.max(r.width, out ? parseFloat(more.width) || 0 : 0), Math.max(r.height, out ? parseFloat(more.height) || 0 : 0)]; });
    const across = Math.max(...reach.map((r) => r[0])), down = Math.max(...reach.map((r) => r[1]));
    if (across < 43.5 || down < 43.5) add("small to press", `${say(el)}, ${Math.round(across)} by ${Math.round(down)}`);
  }
  return found;
}

/**
 * What is meant to be so, or is the best there is: [place, content, rule], each a pattern. Every line says why, and one that
 * nothing needs any longer fails the check.
 */
const meant = [
  [/^ListItem|^TimelineItem|^Entry/, /avatar|skeleton/, "off its line", "the title stays at the top beside a picture that is higher than a line"],
  [/^Free text/, /^List/, "wider than its place", "the ground of a row reaches into the gutter, so that its words line up with the text above"],
  [/^ListItem actions/, /long label/, "wider than its place", "the same for a row that can be pressed"],
  [/^MessageBar attachments/, /^going/, "off its line", "the name shares its height with a bar, and the button stands beside both"],
  [/^Free text/, /^FileUpload/, "off its line", "the same in the list of files"],
  [/^Free text/, /^Footer/, "off its line", "the logo stands on the foot of the line, as in the style guide"],
  [/^Free text/, /^Steps/, "off its line", "a step that can be pressed is higher than one that cannot, their marks and words are at one height"],
  [/^Table (cell|total)/, /^(icons|input)$/, "off its line", "what starts with a sign has the foot of that sign on the line; row actions have a column of their own, which centres them"],
  [/./, /^citation$/, "small to press", "a mark in a line of text: higher, it would lie over a mark in the next line"],
  [/^Shell actions/, /^(input|date)$/, "small to press", "a field in the top bar is as high as its ground lets it be, 40px"],
];

const browser = await launch();
const found = new Map();
let count = 0;

/** A page with the scenes and the rules in it. */
async function open(touch, viewport) {
  const { page } = await harness(browser, { hasTouch: touch, viewport });
  page.on("pageerror", (error) => report.fail(`page error: ${String(error).slice(0, 200)}`));
  await page.evaluate(([draw, rules]) => {
    window.scenes = (0, eval)(`(${draw})`)(window.Advisense, React.createElement);
    window.faultsIn = (0, eval)(`(${rules})`);
  }, [scenes.toString(), faultsIn.toString()]);
  return page;
}
const note = (where, place, faults) => { for (const [content, rule, what] of faults) { const key = `${place} | ${content} | ${rule}`; if (!found.has(key)) found.set(key, `${where}: ${what}`); } };

/** The places, all contents of one below each other, as wide as asked for. Each box is a slot, as every place in a Page is: parts go by its width. */
async function look(touch, widths) {
  /* As high as the longest list of contents, so that a bar that stands at the foot of the window covers nothing. */
  const page = await open(touch, { width: 1400, height: 16000 });
  const names = (await page.evaluate(() => Object.keys(window.scenes.places))).filter((name) => only.test(name));
  for (const width of widths) for (const place of names) {
    const faults = await page.evaluate(async ([place, width, touch]) => {
      const h = React.createElement, host = document.getElementById("root"), cases = window.scenes.places[place];
      ReactDOM.unmountComponentAtNode(host);
      ReactDOM.render(h("div", { style: { display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 24, padding: 16 } },
        cases.map(([name, draw]) => h("div", { key: name, "data-content": name, style: { width, position: "relative", container: "slot / inline-size" } }, draw()))), host);
      await new Promise((done) => setTimeout(done, 150));
      const faults = [];
      for (const box of host.querySelectorAll("[data-content]")) {
        /* A Page with a bar is as high as the window. It is looked at as one sees it, with the bar at the foot, and not half out of sight. */
        if (box.querySelector("[data-adv-message-bar]")) {
          box.scrollIntoView({ block: "end", behavior: "instant" });
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 30))));
        }
        faults.push(...window.faultsIn(box, touch).map((fault) => [box.dataset.content, ...fault]));
      }
      return faults;
    }, [place, width, touch]);
    note(`${width}px, ${touch ? "touch" : "mouse"}`, place, faults);
    count++;
  }
}

/** What covers or frames the window, one at a time. */
async function lookAtScreens(touch, viewport) {
  const page = await open(touch, viewport);
  const names = (await page.evaluate(() => Object.keys(window.scenes.screens))).filter((name) => only.test(name));
  for (const screen of names) {
    const faults = await page.evaluate(async ([screen, touch]) => {
      const host = document.getElementById("root"), all = [];
      document.body.style.minHeight = "100vh";
      for (const [name, draw] of window.scenes.screens[screen]) {
        ReactDOM.unmountComponentAtNode(host);
        ReactDOM.render(draw(), host);
        await new Promise((done) => setTimeout(done, 80));
        all.push(...window.faultsIn(document.body, touch).map((fault) => [name, ...fault]));
        if (document.documentElement.scrollWidth > innerWidth) all.push([name, "wider than its place", `the page, ${document.documentElement.scrollWidth} of ${innerWidth}`]);
      }
      return all;
    }, [screen, touch]);
    note(`${viewport.width}px, ${touch ? "touch" : "mouse"}`, screen, faults);
    count++;
  }
}

await Promise.all([look(true, [320, 760]), look(false, [480, 1100]), lookAtScreens(true, { width: 390, height: 700 }), lookAtScreens(false, { width: 1100, height: 700 })]);
await browser.close();

const used = new Set();
for (const [key, what] of found) {
  const [place, content, rule] = key.split(" | ");
  const reason = meant.find(([p, c, r]) => p.test(place) && c.test(content) && r === rule);
  if (reason) used.add(reason);
  else report.fail(`${place}, ${content}: ${rule} (${what})`);
}
/* The two looks differ in what they need, so one of them decides. */
if (!process.env.ONLY && process.env.LOOK !== "public") for (const line of meant) if (!used.has(line)) report.fail(`nothing needs the exception ${line.join(", ")} any longer: take it out`);
report.done(`${count} places at a size, ${process.env.LOOK === "public" ? "public" : "app"} style`);
