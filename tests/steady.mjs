// What one presses stays under the finger, and what is around it doesn't jump: against the built package and every preview.
// A control may not move because of what it opens, and what a press makes room for makes it smoothly.
// Run: npm run test:steady   (needs npm run build, gallery and demo)
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileUrl, harness, launch, reporter, root } from "./lib.mjs";

const report = reporter("steady");
const browser = await launch();
let count = 0;
const check = (name, ok, detail = "") => { count++; if (!ok) report.fail(`${name}${detail ? `: ${detail}` : ""}`); };
const near = (a, b, by = 1) => Math.abs(a - b) <= by;
const phone = { viewport: { width: 390, height: 760 }, hasTouch: true };
const top = (page, sel, at = 0) => page.evaluate(([s, i]) => document.querySelectorAll(s)[i]?.getBoundingClientRect().top, [sel, at]);

/* ---- 1. Opening a menu, a list or a popover moves nothing on the page, in any preview ---- */
for (const [size, options] of [["phone", phone], ["desktop", { viewport: { width: 1280, height: 800 } }]]) {
  const context = await browser.newContext({ reducedMotion: "reduce", ...options });
  const page = await context.newPage();
  for (const file of readdirSync(resolve(root, "dist/gallery")).filter((f) => f.endsWith("-light.html"))) {
    await page.goto(fileUrl(`dist/gallery/${file}`));
    await page.waitForTimeout(60);
    const moved = await page.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      /* What fills in a Form floats over it and changes its own shape when one goes on to a field. What it may not do is move anything else. */
      const places = () => new Map([...document.querySelectorAll("#root *")].filter((e) => !e.closest("svg,[data-adv-form-fill]")).map((e) => { const r = e.getBoundingClientRect(); return [e, [r.left, r.top, r.width, r.height]]; }));
      const out = [];
      let n = 0;
      for (const trigger of [...document.querySelectorAll("#root [aria-haspopup]")].slice(0, 8)) {
        if (!trigger.getClientRects().length || trigger.disabled) continue;
        trigger.scrollIntoView({ block: "center", inline: "center" });
        trigger.focus({ preventScroll: true });
        await wait(30);
        const before = places();
        trigger.click();
        await wait(120);
        if (trigger.getAttribute("aria-expanded") !== "true") continue;
        n++;
        for (const [el, was] of before) {
          if (!el.isConnected) continue;
          const r = el.getBoundingClientRect();
          const by = Math.max(...[r.left, r.top, r.width, r.height].map((v, i) => Math.abs(v - was[i])));
          if (by > 0.6 && r.width > 1 && was[2] > 1) { out.push(`${trigger.getAttribute("aria-label") ?? trigger.textContent.slice(0, 20)} moves a ${el.tagName.toLowerCase()} by ${by.toFixed(1)}px`); break; }
        }
        (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await wait(120);
      }
      return { out, n };
    });
    count += moved.n;
    for (const m of moved.out) report.fail(`${file.replace("-light.html", "")}, ${size}: ${m}`);
  }
  await context.close();
}

/* The first and the last of a row stay so while they are open: their edges, their corners, the row's own room. */
const open = async (options) => {
  const it = await harness(browser, options);
  it.page.on("pageerror", (e) => report.fail(`page error: ${String(e).slice(0, 200)}`));
  return it;
};
const desk = await open({});
const menu = (id, props = "{variant:'ghost',size:'sm',icon:'more_horiz','aria-label':'More'}") => `h(A.DropdownMenu, {key:'${id}'}, h(A.DropdownMenuTrigger, {id:'${id}', render:h(A.Button, ${props})}), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, 'One')))`;
for (const [name, code] of [
  ["Page actions", `h(A.Page, {title:'T', actions:[h(A.Button, {key:'x', variant:'ghost'}, 'Export'), ${menu("t")}]}, 'x')`],
  ["Section actions", `h(A.Section, {title:'T', actions:${menu("t")}}, 'x')`],
  ["AppShell actions", `h(A.AppShell, {actions:[${menu("a")}, ${menu("t")}]}, 'x')`],
  ["ButtonGroup", `h(A.ButtonGroup, {'aria-label':'G'}, ${menu("t", "{variant:'secondary',children:'First'}")}, h(A.Button, {variant:'secondary'}, 'Second'))`],
  ["ActionBar", `h('div', {style:{width:390}}, h(A.Page, null, 'x', h(A.ActionBar, null, ${menu("t", "{children:'Finish'}")})))`],
]) {
  await desk.render(code);
  const look = () => desk.page.evaluate(() => { const t = document.querySelector("#t"), r = t.getBoundingClientRect(), s = getComputedStyle(t), p = t.parentElement.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, p.left, p.width, p.height, s.borderRadius].join(" "); });
  const before = await look();
  await desk.page.click("#t");
  await desk.page.waitForTimeout(150);
  const after = await look();
  check(`${name}: a button in it stays as it is while its menu is open`, before === after, `${before} → ${after}`);
  await desk.page.keyboard.press("Escape");
}

/* ---- 2. A conversation: what is opened in it stays under the finger, and new messages are still followed ---- */
const talk = await open({ ...phone });
await talk.render(`h(function X() { const [n, set] = React.useState(12); window.more = () => set((v) => v + 1);
  return h(A.Page, {title:'T'}, Array.from({length:n}, (_, i) => h('p', {key:i, style:{margin:0, height:60}}, 'Message ' + i)),
    h(A.Collapsible, {key:'c'}, h(A.CollapsibleTrigger, {id:'steps'}, 'Steps'), h(A.CollapsibleContent, null, h('div', {style:{height:300}}, 'x'))),
    h(A.MessageBar, {key:'b', label:'Write', onSend:() => {}})); })`);
const end = () => talk.page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
check("conversation: opens at its end", near(await end(), 0, 2), String(await end()));
await talk.page.evaluate(() => window.more());
await talk.page.waitForTimeout(150);
check("conversation: follows a new message", near(await end(), 0, 2), String(await end()));
let was = await top(talk.page, "#steps");
await talk.page.tap("#steps");
await talk.page.waitForTimeout(300);
check("conversation: steps that are opened at the end stay where they were pressed", near(await top(talk.page, "#steps"), was), `${was} → ${await top(talk.page, "#steps")}`);
check("conversation: and there is more below", await end() > 200, String(await end()));
await talk.page.tap("#steps");
await talk.page.waitForTimeout(1000);
await talk.page.evaluate(() => window.more());
await talk.page.waitForTimeout(150);
check("conversation: closed again at the end, it follows again", near(await end(), 0, 2), String(await end()));

/* ---- 3. Selecting rows, going through months and pages ---- */
await talk.render(`h(A.Page, null, h(A.DataTable, {selectable:true, searchPlaceholder:'Search', columns:[{accessorKey:'name', header:'Name'}], data:[{id:'a', name:'A'}, {id:'b', name:'B'}], getRowId:(r) => r.id,
  selectionActions:() => [h(A.Button, {key:1, variant:'secondary'}, 'Change lead'), h(A.Button, {key:2, variant:'secondary'}, 'Archive')]}))`);
was = await top(talk.page, "tbody tr");
await talk.page.tap("tbody [role=checkbox]");
await talk.page.waitForTimeout(100);
check("DataTable: a row that is selected stays under the finger", await talk.page.locator("text=Archive").count() === 1 && near(await top(talk.page, "tbody tr"), was), `${was} → ${await top(talk.page, "tbody tr")}`);

await desk.render(`h(A.Calendar, {mode:'single', defaultMonth:new Date(2026, 1, 1)})`);
const heights = new Set();
for (let i = 0; i < 12; i++) { heights.add(await desk.page.evaluate(() => Math.round(document.querySelector("table").getBoundingClientRect().height))); await desk.page.click("[aria-label='Next month']"); }
check("Calendar: every month is as tall as the next", heights.size === 1, [...heights].join(", "));

await desk.render(`h(function X() { const [p, set] = React.useState(1); return h('div', {style:{width:600}}, h(A.Pagination, {page:p, pageCount:20, onPageChange:set})); })`);
const lefts = new Set();
for (let i = 0; i < 20; i++) { lefts.add(await desk.page.evaluate(() => Math.round(document.querySelector("nav button").getBoundingClientRect().left))); await desk.page.click("nav button:last-of-type"); }
check("Pagination: previous and next stay where they are through all pages", lefts.size === 1, [...lefts].join(", "));

/* ---- 4. The destinations of an app stay when a page has no main action ---- */
for (const width of [1280, 700]) {
  await desk.page.setViewportSize({ width, height: 800 });
  await desk.render(`h(function X() { const [on, set] = React.useState(true); window.leave = () => set(false);
    return h(A.AppShell, {navigation:[{items:[{label:'Overview', icon:'home', href:'#'}, {label:'Risks', icon:'warning', href:'#'}]}], primaryAction:on ? {label:'New risk', icon:'add', href:'#new'} : undefined}, 'x'); })`);
  const place = () => desk.page.evaluate(() => [...document.querySelectorAll("a")].filter((a) => a.getClientRects().length && /Overview/.test(a.textContent)).map((a) => a.getBoundingClientRect().top).join());
  const before = await place();
  await desk.page.evaluate(() => window.leave());
  await desk.page.waitForTimeout(100);
  check(`AppShell, ${width}px: the destinations stay when the main action goes`, before === await place(), `${before} → ${await place()}`);
  check(`AppShell, ${width}px: the main action itself can't be seen or reached`, await desk.page.evaluate(() => [...document.querySelectorAll("a[href='#new']")].every((a) => !a.checkVisibility({ visibilityProperty: true }))));
}

/* And when the first page has none, and a later one does. */
for (const width of [1280, 700]) {
  await desk.page.setViewportSize({ width, height: 800 });
  await desk.render(`h(function X() { const [on, set] = React.useState(false); window.arrive = () => set(true);
    return h(A.AppShell, {navigation:[{items:[{label:'Overview', icon:'home', href:'#'}, {label:'Risks', icon:'warning', href:'#'}]}], primaryAction:on ? {label:'New risk', icon:'add', href:'#new'} : null}, 'x'); })`);
  const place = () => desk.page.evaluate(() => [...document.querySelectorAll("a")].filter((a) => a.getClientRects().length && /Overview/.test(a.textContent)).map((a) => a.getBoundingClientRect().top).join());
  const before = await place();
  check(`AppShell, ${width}px: the place that is kept has nothing to press`, await desk.page.evaluate(() => [...document.querySelectorAll("button")].every((b) => b.textContent.trim() !== "add" || !b.checkVisibility({ visibilityProperty: true }))));
  await desk.page.evaluate(() => window.arrive());
  await desk.page.waitForTimeout(100);
  check(`AppShell, ${width}px: the destinations stay when the first main action comes`, before === await place(), `${before} → ${await place()}`);
}

/* ---- 5. What a press makes room for ---- */
const lively = await open({ ...phone, reducedMotion: "no-preference" });
/* The place of something in every frame after a press. */
const follow = (sel, press) => lively.page.evaluate(async ([s, p]) => {
  const at = () => document.querySelector(s).getBoundingClientRect().top;
  const all = [at()];
  document.querySelector(p).click();
  /* By its own clock and not by ours: a slow machine shows fewer frames, not another movement. */
  for (let i = 0; i < 4; i++) await new Promise((r) => { queueMicrotask(r); });
  await new Promise(requestAnimationFrame);
  const moving = document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline && Number.isFinite(a.effect.getComputedTiming().endTime));
  for (const share of [0, 0.1, 0.2, 0.4, 1]) { for (const a of moving) { a.pause(); a.currentTime = a.effect.getComputedTiming().endTime * share * 0.999; } all.push(at()); }
  for (const a of moving) a.finish();
  await new Promise((r) => setTimeout(r, 100));
  all.push(at());
  return { all: all.map((v) => Math.round(v * 10) / 10), left: document.querySelectorAll("[data-adv-passing]").length };
}, [sel, press]);
const smooth = ({ all, left }, down) => {
  const [before, start] = all, last = all.at(-1);
  return left === 0 && Math.abs(last - before) > 20 && (last > before) === down && near(start, before, 1.5) && all[3] !== before && Math.abs(all[3] - last) > 2 && near(all.at(-2), last, 1.5);
};
const page = (inner) => `h(function X() { const [on, set] = React.useState(START); const turn = () => set(!on); return h(A.Page, null, h('button', {id:'press', onClick:turn}, 'Press'), ${inner}); })`;
await lively.render(page(`on && h(A.Alert, {key:'a', title:'Heard', onDismiss:turn}), h('p', {id:'below', key:'b'}, 'Below')`).replace("START", "true"));
let went = await follow("#below", "[aria-label=Dismiss]");
check("Alert: what is below it comes up smoothly when it is dismissed", smooth(went, false), JSON.stringify(went));
went = await follow("#below", "#press");
check("Alert: and goes down smoothly when one comes", smooth(went, true), JSON.stringify(went));
await lively.render(page(`h(A.Field, {label:'Name', error:on ? 'Give it a name' : undefined}, h(A.Input)), h('p', {id:'below'}, 'Below')`).replace("START", "false"));
went = await follow("#below", "#press");
check("Field: its message pushes the rest down smoothly", smooth(went, true), JSON.stringify(went));
went = await follow("#below", "#press");
check("Field: and lets it up again", smooth(went, false), JSON.stringify(went));
await lively.render(`h(A.Page, null, h(A.Columns, {sidePosition:'start', sideLabel:'Filters', side:h('div', {style:{height:200}}, 'x')}, h('p', {id:'below'}, 'Below')))`);
went = await follow("#below", "button[aria-expanded]");
check("Columns: the side column unfolds smoothly", smooth(went, true), JSON.stringify(went));
await lively.render(`h(function X() { const [on, set] = React.useState(false); return h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'T')),
  h(A.DialogBody, null, h('p', {style:{height:60}}, 'x'), on && h('p', {style:{height:120}}, 'More')), h(A.DialogFooter, null, h(A.Button, {id:'more', onClick:() => set(!on)}, 'Show more')))); })`);
await lively.page.waitForTimeout(700);
for (const down of [true, false]) {
  went = await follow("#more", "#more");
  const [before, start] = went.all;
  check(`Dialog: its buttons go along with its edge when it gets ${down ? "taller" : "lower"}`, near(start, before, 2), JSON.stringify(went));
}

/* ---- 6. A form that finds a fault shows the field with its label ---- */
await lively.page.setViewportSize({ width: 390, height: 500 });
await lively.render(`h(A.AppShell, {title:'App'}, h(A.Page, {title:'New'}, h(A.Form, null, h(A.Field, {label:'Name'}, h(A.Input, {required:true})), h('div', {style:{height:900}}), h(A.Button, {type:'submit', id:'save'}, 'Save'))))`);
await lively.page.evaluate(() => { scrollTo(0, 9999); document.querySelector("#save").click(); });
await lively.page.waitForTimeout(700);
const seen = await lively.page.evaluate(() => ({ label: document.querySelector("label").getBoundingClientRect().top, bar: document.querySelector("header").getBoundingClientRect().bottom }));
check("Form: the field at fault comes into view with its label, clear of the bar", seen.label >= seen.bar - 1, JSON.stringify(seen));

/* ---- 7. A notice stands clear of what fills in a form, and of the buttons under that ---- */
await lively.page.setViewportSize({ width: 390, height: 760 });
await lively.render(`h(A.AppShell, {title:'App', navigation:[{items:[{label:'A', icon:'home', href:'#'}, {label:'B', icon:'warning', href:'#'}]}]}, h(A.Page, {title:'New'}, h(A.Form, {onFill:async () => ({})}, Array.from({length:14}, (_, i) => h(A.Field, {key:i, name:'f' + i, label:'Field ' + i}, h(A.Input))), h(A.ActionBar, null, h(A.Button, {type:'submit'}, 'Save')))), h(A.Toaster))`);
await lively.page.evaluate(() => window.Advisense.toast.add({ title: "Saved", timeout: 0 }));
await lively.page.waitForTimeout(900);
const over = await lively.page.evaluate(() => ({ notice: document.querySelector("[data-adv-toast]").getBoundingClientRect().bottom, fill: document.querySelector("[data-adv-form-fill]")?.getBoundingClientRect().top }));
check("Toaster: a notice stands above what fills in a form", over.fill > 0 && over.notice <= over.fill, JSON.stringify(over));

await browser.close();
report.done(`${count} checks`);
