// How things move, against the built package: they start where they were, end where they belong, can be turned round on the
// way and leave nothing behind. With less motion they are simply there. The movements are stopped and looked at, not timed.
// Run: npm run test:motion
import { launch, reporter, harness } from "./lib.mjs";

const report = reporter("motion");
const browser = await launch();
let count = 0;
const check = (name, ok, detail = "") => { count++; if (!ok) report.fail(`${name}${detail ? `: ${detail}` : ""}`); };
const near = (a, b, by = 1.5) => Math.abs(a - b) <= by;

const open = async (options = {}) => {
  const it = await harness(browser, { reducedMotion: "no-preference", ...options });
  it.page.on("pageerror", (e) => report.fail(`page error: ${String(e).slice(0, 200)}`));
  await it.page.evaluate(() => {
    /** Does something, then holds every movement it started at a share of its time (scroll-driven ones have no time). */
    const timed = () => document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline && Number.isFinite(a.effect.getComputedTiming().endTime));
    const frame = () => new Promise(requestAnimationFrame);
    window.__act = async (act) => { act(); for (let i = 0; i < 4; i++) await frame(); };
    window.__hold = async (share) => { for (const a of timed()) { a.pause(); a.currentTime = a.effect.getComputedTiming().endTime * share; } await frame(); };
    window.__finish = async () => { for (let i = 0; i < 3; i++) { for (const a of timed()) try { a.finish(); } catch { /* gone */ } await frame(); await new Promise((r) => setTimeout(r, 20)); } };
    window.__box = (el) => { const r = (typeof el === "string" ? document.querySelector(el) : el)?.getBoundingClientRect(); return r && { left: r.left, top: r.top, width: r.width, height: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  });
  return it;
};
const desk = await open();
const { page, render } = desk;
const press = (p, sel) => p.evaluate((s) => window.__act(() => document.querySelector(s).click()), sel);
const hold = (p, share) => p.evaluate((s) => window.__hold(s), share);
const finish = (p) => p.evaluate(() => window.__finish());
const box = (p, sel) => p.evaluate((s) => window.__box(s), sel);

/* ---- 1. A dialog grows out of its trigger and goes back ---- */
const dialog = `h('div', {style:{padding:'300px 0 0 40px'}}, h(A.Dialog, null, h(A.DialogTrigger, {id:'t', render:h(A.Button)}, 'New engagement'),
  h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'New')), h(A.DialogBody, null, h('p', {style:{height:200}}, 'x')))))`;
await render(dialog);
const trigger = await box(page, "#t");
await press(page, "#t");
await hold(page, 0);
let at = await box(page, "[role=dialog]");
check("dialog: starts at its trigger, as wide as it", near(at.x, trigger.x) && near(at.y, trigger.y) && near(at.width, trigger.width, 3), JSON.stringify([trigger, at]));
await finish(page);
at = await box(page, "[role=dialog]");
check("dialog: ends in the middle at its own size", near(at.x, 640) && near(at.y, 400) && near(at.width, 520), JSON.stringify(at));
check("dialog: its trigger is not there as well", await page.$eval("#t", (e) => getComputedStyle(e).opacity) === "0");
await page.keyboard.press("Escape");
await page.evaluate(() => window.__act(() => {}));
await hold(page, 0.999);
at = await box(page, "[role=dialog]");
check("dialog: goes back to its trigger", at && near(at.x, trigger.x, 4) && near(at.y, trigger.y, 4), JSON.stringify(at));
await finish(page);
await page.waitForTimeout(100);
check("dialog: gone, and the trigger is back", await page.evaluate(() => !document.querySelector("[role=dialog]") && getComputedStyle(document.querySelector("#t")).opacity === "1"));

/* The app opens it itself: from a press it comes from there, from a key it doesn't. */
await render(`h(function X() { const [on, set] = React.useState(false); React.useEffect(() => { const k = (e) => e.key === 'k' && set(true); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return h('div', {style:{padding:'500px 0 0 900px'}}, h('button', {id:'own', onClick:() => set(true)}, 'Open'), h(A.Dialog, {open:on, onOpenChange:set}, h(A.DialogContent, null, h(A.DialogTitle, null, 'T'), 'x'))); })`);
const own = await box(page, "#own");
await press(page, "#own");
await hold(page, 0);
at = await box(page, "[role=dialog]");
check("dialog: opened by the app from a press, it grows out of what was pressed", near(at.x, own.x) && near(at.y, own.y), JSON.stringify([own, at]));
await finish(page);
await page.keyboard.press("Escape");
await page.waitForTimeout(500);
await page.keyboard.press("k");
await page.evaluate(() => window.__act(() => {}));
await hold(page, 0);
at = await box(page, "[role=dialog]");
check("dialog: opened by a key, it rises in its place", at && near(at.x, 640) && at.width > 400, JSON.stringify(at));

/* What comes into an open dialog makes it taller on the way, not at once. */
await render(`h(function X() { const [on, set] = React.useState(false); return h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'T')), h(A.DialogBody, null, h('button', {id:'more', onClick:() => set(!on)}, 'More'), on && h('p', {id:'new', style:{height:200, margin:0}}, 'x')))); })`);
await finish(page);
const low = (await box(page, "[role=dialog]")).height;
await press(page, "#more");
await hold(page, 0);
check("dialog: a taller content starts from the height it had", near((await box(page, "[role=dialog]")).height, low), `${(await box(page, "[role=dialog]")).height} from ${low}`);
await hold(page, 0.3);
const part = (await box(page, "[role=dialog]")).height;
await press(page, "#more");
await hold(page, 0);
check("dialog: turned round on the way, it goes on from where it is", part > low + 20 && near((await box(page, "[role=dialog]")).height, part, 3), `${(await box(page, "[role=dialog]")).height} from ${part}`);
await finish(page);
check("dialog: and ends where it began", near((await box(page, "[role=dialog]")).height, low) && !(await page.$("[data-adv-resizing]")));

/* ---- 2. Menus ---- */
await render(`h('div', {style:{padding:'100px 0 0 300px'}}, h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, {id:'m', render:h(A.Button)}, 'Actions'), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, 'Rename it'), h(A.DropdownMenuItem, null, 'Move it'))))`);
await page.click("#m");
await finish(page);
const menu = await box(page, "[role=menu]");
const button = await box(page, "#m");
await page.keyboard.press("Escape");
await page.evaluate(() => window.__act(() => {}));
await hold(page, 0.999);
at = await box(page, "[role=menu]");
check("menu: goes back towards what opened it", at && at.width < menu.width * 0.4 && at.top < menu.top + 4 && at.top >= button.top, JSON.stringify([menu, at]));

/* ---- 3. The mark of a choice ---- */
await render(`h(A.ToggleGroup, {defaultValue:['a'], 'aria-label':'View'}, h(A.ToggleGroupItem, {id:'a', value:'a'}, 'List'), h(A.ToggleGroupItem, {value:'b'}, 'Board'), h(A.ToggleGroupItem, {id:'c', value:'c'}, 'Calendar'))`);
const [first, last] = [await box(page, "#a"), await box(page, "#c")];
await press(page, "#c");
await hold(page, 0);
at = await box(page, "[data-adv-passing]");
check("choice: the mark starts on the old one", at && near(at.left, first.left) && near(at.width, first.width), JSON.stringify([first, at]));
check("choice: neither has a mark of its own meanwhile", await page.evaluate(() => ["#a", "#c"].every((s) => getComputedStyle(document.querySelector(s)).backgroundColor === "rgba(0, 0, 0, 0)")));
await hold(page, 0.999);
at = await box(page, "[data-adv-passing]");
check("choice: and ends on the new one", at && near(at.left, last.left) && near(at.width, last.width), JSON.stringify([last, at]));
await finish(page);
check("choice: the new one has the mark, and nothing is left", await page.evaluate(() => !document.querySelector("[data-adv-passing],[data-adv-sliding]") && getComputedStyle(document.querySelector("#c")).backgroundColor !== "rgba(0, 0, 0, 0)"));
for (const variant of ["underline", "segmented"]) {
  await render(`h(A.Tabs, {defaultValue:'a', variant:'${variant}'}, h(A.TabsList, {'aria-label':'T'}, h(A.TabsTrigger, {id:'a', value:'a'}, 'One'), h(A.TabsTrigger, {id:'b', value:'b'}, 'Another')), h(A.TabsContent, {value:'a'}, 'x'), h(A.TabsContent, {value:'b'}, 'y'))`);
  const to = await box(page, "#b");
  await press(page, "#b");
  await hold(page, 0.999);
  at = await box(page, "[data-adv-passing]");
  check(`tabs, ${variant}: the mark slides to the new tab`, at && near(at.left, to.left) && near(at.width, to.width) && near(at.top, to.top) && near(at.height, to.height), JSON.stringify([to, at]));
}

/* ---- 4. Rows ---- */
await render(`h(function X() { const [rows, set] = React.useState(['One','Two','Three','Four']); window.__rows = set; return h('div', null, h(A.List, null, rows.map((r) => h(A.ListItem, {key:r, id:r, title:r}))), h('p', {id:'after'}, 'After')); })`);
const before = { two: await box(page, "#Two"), three: await box(page, "#Three"), after: await box(page, "#after") };
await page.evaluate(() => window.__act(() => window.__rows(["One", "Three", "Four"])));
await hold(page, 0);
check("rows: the next one starts where it was", near((await box(page, "#Three")).top, before.three.top), JSON.stringify([before.three, await box(page, "#Three")]));
check("rows: so does what is under the list", near((await box(page, "#after")).top, before.after.top));
check("rows: the one that left is still in sight, and out of reach", await page.$eval("[data-adv-passing]", (e) => e.inert && e.getAttribute("aria-hidden") === "true" && !e.id && !e.querySelector("[id]")) && near((await box(page, "[data-adv-passing]")).top, before.two.top, 3));
await finish(page);
check("rows: it closes up and nothing is left", near((await box(page, "#Three")).top, before.two.top) && (await page.$$("ul > li")).length === 3 && !(await page.$("[data-adv-resizing]")));
await page.evaluate(() => window.__act(() => window.__rows(["Seven", "Eight"])));
check("rows: another content is there at once", await page.evaluate(() => document.getAnimations().length === 0 && document.querySelectorAll("li").length === 2));
await page.evaluate(() => window.__act(() => window.__rows([])));
check("rows: an emptied list is empty", (await page.$$("li")).length === 0);

/* ---- 5. Folding ---- */
await render(`h(A.Collapsible, null, h(A.CollapsibleTrigger, {id:'f'}, 'Why'), h(A.CollapsibleContent, {id:'in'}, h('p', {style:{height:200, margin:0}}, 'x')))`);
await press(page, "#f");
await hold(page, 0.2);
const mid = (await box(page, "#in")).height;
check("fold: opens on the way, not at once", mid > 10 && mid < 199, String(mid));
await finish(page);
check("fold: open", near((await box(page, "#in")).height, 200));

/* ---- 5b. A question that is answered, and a message box that gets a file ---- */
await render(`h(function X() { const [a, set] = React.useState(); return h(A.Question, {id:'q', title:'Send it?', description:'It leaves the building.', options:[{value:'y',label:'Send'},{value:'n',label:'No'}], answer:a, onAnswer:() => set('Sent by Anna')}, h('p', {style:{height:150, margin:0}}, 'x')); })`);
const asked = (await box(page, "#q")).height;
await page.evaluate(() => window.__act(() => [...document.querySelectorAll("#q button")].find((b) => b.textContent === "Send").click()));
await hold(page, 0);
const old = await page.$$eval("#q > [data-adv-passing]", (all) => all.map((e) => [e.inert, e.textContent.includes("It leaves the building."), e.querySelectorAll("[id], input, [role=status]").length]));
check("question: what it asked fades out over the answer, out of reach", JSON.stringify(old) === "[[true,true,0]]", JSON.stringify(old));
check("question: folds to its answer from the height it had", near((await box(page, "#q")).height, asked), `${(await box(page, "#q")).height} from ${asked}`);
await finish(page);
check("question: nothing of what it asked is left", (await page.$$("#q > [data-adv-passing]")).length === 0);
check("question: and is one line", (await box(page, "#q")).height < asked / 2 && !(await page.$("[data-adv-resizing]")));
await render(`h(function X() { const [f, set] = React.useState(); window.__file = set; return h(A.Page, {title:'P'}, h(A.MessageBar, {label:'Ask', onSend(){}, attachments:f && h(A.Attachment, {name:'Hours.xlsx'})})); })`);
const empty = await box(page, "[data-adv-write-box]");
const field = await box(page, "textarea");
await page.evaluate(() => window.__act(() => window.__file(true)));
await hold(page, 0.2);
const started = (await box(page, "[data-adv-write-box]"));
check("message box: makes room for a file on the way", started.height > empty.height + 1 && near(started.top + started.height, empty.top + empty.height), JSON.stringify([empty, started]));
check("message box: the field stays where it is", near((await box(page, "textarea")).top, field.top), `${(await box(page, "textarea")).top} from ${field.top}`);
await page.evaluate(() => window.__act(() => document.querySelector("[data-adv-write-box]").append(document.createElement("i"))));
check("message box: something else that changes doesn't start it over", (await box(page, "[data-adv-write-box]")).height >= started.height - 1);
await finish(page);

await render(`h(function X() { const [f, set] = React.useState(); window.__file = set; return h(A.Page, {title:'P'}, h('p', {style:{height:900, margin:0}}, 'x'), h(A.Question, {id:'q', title:'Which?', options:[{value:'y',label:'Yes'},{value:'n',label:'No'}], onAnswer(){}}), h(A.MessageBar, {label:'Ask', onSend(){}, attachments:f && h(A.Attachment, {name:'Hours.xlsx'})})); })`);
await page.waitForTimeout(700);
await page.evaluate(() => window.__act(() => window.__file(true)));
const apart = [];
for (const share of [0.1, 0.3, 0.6]) {
  await hold(page, share);
  await page.waitForTimeout(60);
  apart.push(await page.evaluate(() => document.querySelector("[data-adv-message-bar]").getBoundingClientRect().top - document.querySelector("#q").getBoundingClientRect().bottom));
}
await finish(page);
check("message box: the question against it stays against it all the way", apart.every((gap) => Math.abs(gap) < 1), JSON.stringify(apart));

/* ---- 6. On a phone: into something and back, and a sheet under a finger ---- */
const phone = await open({ viewport: { width: 390, height: 800 }, hasTouch: true });
await phone.render(`h(function X() { const [n, set] = React.useState(null); window.__go = set; return h(A.AppShell, {title:'App', navigation:[{items:[{label:'A',href:'#a',icon:'home'},{label:'B',href:'#b',icon:'home'}]}]}, h(A.SplitView, {onBack:() => set(null), placeholder:h('div', null, 'Nothing'), list:h(A.List, null, Array.from({length:40}, (_, i) => h(A.ListItem, {key:i, id:'r'+i, title:'Row '+i, onClick:() => set(i)}))), detail:n === null ? undefined : h('div', {key:n, id:'detail'}, h('h2', null, 'Row '+n), h('p', {style:{height:300}}, 'x'))})); })`);
await phone.page.evaluate(() => scrollTo(0, 900));
await phone.page.waitForTimeout(100);
const row = await phone.page.evaluate(() => { const el = [...document.querySelectorAll("li button")].find((e) => e.getBoundingClientRect().top > 200); el.id = "pick"; return window.__box(el); });
await press(phone.page, "#pick");
await hold(phone.page, 0);
check("views: the one that comes starts at the right edge", near((await box(phone.page, "#detail")).left, 390, 20));
check("views: the one that goes hasn't moved", near((await box(phone.page, "#pick")).top, row.top), JSON.stringify([row, await box(phone.page, "#pick")]));
check("views: nothing to scroll sideways", await phone.page.evaluate(() => document.documentElement.scrollWidth <= 390));
await hold(phone.page, 0.3);
const reached = (await box(phone.page, "#detail")).left;
await phone.page.evaluate(() => window.__act(() => window.__go(null)));
await hold(phone.page, 0);
check("views: turned round on the way, it goes back from where it is", reached > 5 && reached < 385 && near((await box(phone.page, "#detail, [data-adv-passing] h2"))?.left, reached, 4), `${reached}, ${(await box(phone.page, "#detail, [data-adv-passing] h2"))?.left}`);
check("views: the way back leaves with it, above it", await phone.page.evaluate(() => { const [bar, title] = ["button", "h2"].map((s) => window.__box(`section + [data-adv-passing] ${s}`)); return !!bar && bar.top + bar.height <= title.top + 1; }));
await finish(phone.page);
check("views: the list is back in its place, and nothing is left", near((await box(phone.page, "#pick")).top, row.top) && await phone.page.evaluate(() => !document.querySelector("[data-adv-passing],section[inert]") && ![...document.querySelectorAll("section")].some((s) => s.style.length)), JSON.stringify([row, await box(phone.page, "#pick")]));

await phone.render(`h(A.Sheet, {side:'bottom'}, h(A.SheetTrigger, {id:'s', render:h(A.Button)}, 'Filter'), h(A.SheetContent, null, h(A.DialogHeader, null, h(A.SheetTitle, null, 'Filter')), h(A.DialogBody, null, h('p', {style:{height:300}}, 'x'))))`);
await phone.page.tap("#s");
await finish(phone.page);
await phone.page.waitForTimeout(100);
const rest = await box(phone.page, "[role=dialog]");
const finger = await phone.page.context().newCDPSession(phone.page);
const touch = (type, y) => finger.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: 195, y }] });
await touch("touchStart", rest.top + 20);
const pulled = [];
for (let i = 1; i <= 6; i++) { await touch("touchMove", rest.top + 20 + i * 20); await phone.page.waitForTimeout(40); pulled.push((await box(phone.page, "[role=dialog]")).top - rest.top); }
const steps = pulled.slice(1).map((v, i) => v - pulled[i]);
check("sheet: goes with the finger, neither behind it nor ahead", steps.slice(1).every((s) => near(s, 20, 2)), steps.map(Math.round).join(", "));
await touch("touchEnd");
await finish(phone.page);

/* ---- 7. A conversation: what comes, what goes, and the box at its foot ---- */
const talk = `h(function X() { const [now, set] = React.useState('asked'); window.__now = set;
  return h(A.AppShell, {title:'App'}, h(A.Page, {title:'P'}, Array.from({length:20}, (_, i) => h('p', {key:i, id:'m' + i, style:{margin:0, height:60}}, 'Message ' + i)),
    now === 'asked' && h(A.Question, {key:'q', id:'q', title:'Send it?', description:'They leave the house.', options:[{value:'y',label:'Send it'},{value:'n',label:'Wait'}], onAnswer(){}}),
    now !== 'asked' && h('p', {key:'new', id:'new', style:{margin:0, height:40}}, 'Sent'), now === 'more' && h('p', {key:'next', id:'next', style:{margin:0, height:90}}, 'Next'),
    h(A.MessageBar, {key:'b', label:'Ask', onSend(){}}))); })`;
await phone.render(talk);
await phone.page.waitForTimeout(700);
const writing = "[data-adv-message-bar]";
const stood = await box(phone.page, "#m19"), bottom = await phone.page.$eval(writing, (e) => e.getBoundingClientRect().bottom);
await phone.page.evaluate(() => window.__act(() => window.__now("sent")));
await hold(phone.page, 0);
check("conversation: what stays starts where it was when a question goes", near((await box(phone.page, "#m19")).top, stood.top), JSON.stringify([stood, await box(phone.page, "#m19")]));
check("conversation: the question goes down behind the box, out of reach", await phone.page.evaluate(() => { const left = document.querySelector("[data-adv-message-bar] > [data-adv-passing]"); return !!left && left.inert && left.textContent.includes("Send it?"); }));
const kept = [];
for (const share of [0.1, 0.4, 0.8]) { await hold(phone.page, share); kept.push(await phone.page.$eval(writing, (e) => e.getBoundingClientRect().bottom)); }
check("conversation: the box stays at the foot all the way", kept.every((at) => near(at, bottom)), JSON.stringify([bottom, ...kept]));
await finish(phone.page);
await phone.page.waitForTimeout(100);
const rests = () => phone.page.evaluate(() => ({ left: document.querySelectorAll("[data-adv-passing]").length, clip: document.querySelector("[data-adv-message-bar]").parentElement.style.overflowY, end: document.documentElement.scrollHeight - innerHeight - scrollY, moving: document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline && a.effect.target?.matches?.("p")).length }));
let quiet = await rests();
check("conversation: it ends at its end, and nothing is left", quiet.left === 0 && quiet.clip === "" && quiet.moving === 0 && near(quiet.end, 0), JSON.stringify(quiet));
const said = await box(phone.page, "#new");
await phone.page.evaluate(() => window.__act(() => window.__now("more")));
await hold(phone.page, 0);
check("conversation: a new message pushes the others up from where they stood", near((await box(phone.page, "#new")).top, said.top), JSON.stringify([said, await box(phone.page, "#new")]));
await hold(phone.page, 0.2);
const goes = (await box(phone.page, "#new")).top;
await finish(phone.page);
check("conversation: and they go there, not jump", goes < said.top - 1 && goes > (await box(phone.page, "#new")).top + 1, JSON.stringify([said.top, goes, (await box(phone.page, "#new")).top]));

/* The words sent took two lines: the box gets lower while the message comes in. By its own clock, because the fault stood between two frames. */
await phone.render(`h(function X() { const [all, set] = React.useState([]); return h(A.AppShell, {title:'App'}, h(A.Page, {title:'P'}, Array.from({length:20}, (_, i) => h('p', {key:i, style:{margin:0, height:60}}, 'Message ' + i)), all.map((t, i) => h('p', {key:'n' + i}, t)), h(A.MessageBar, {key:'b', label:'Ask', actions:h(A.Button, {icon:'attach_file', variant:'ghost', 'aria-label':'File'}), onSend:(t) => set([...all, t])}))); })`);
await phone.page.fill("textarea", "Thank you, and see you on Monday when all of it is signed.");
await phone.page.waitForTimeout(700);
await phone.page.click("[aria-label=Send]");
await phone.page.waitForTimeout(1500);
quiet = await rests();
check("conversation: after a long message it is still at its end", near(quiet.end, 0), JSON.stringify(quiet));

/* Back from a detail that is scrolled: its words don't run over the bar at the top on their way out. */
await phone.render(`h(function X() { const [n, set] = React.useState(1); window.__go = set; return h(A.AppShell, {title:'App'}, h(A.SplitView, {onBack:() => set(null), placeholder:h('div', null, 'Nothing'), list:h(A.List, null, h(A.ListItem, {title:'Row', onClick:() => set(1)})), detail:n === null ? undefined : h('div', {key:n, id:'detail'}, h('p', {style:{height:3000}}, 'x'))})); })`);
await phone.page.evaluate(() => scrollTo(0, 1200));
await phone.page.waitForTimeout(100);
await phone.page.evaluate(() => window.__act(() => window.__go(null)));
await hold(phone.page, 0.3);
check("views: one that goes while it is scrolled ends below the top bar", await phone.page.evaluate(() => [...document.querySelectorAll("[data-adv-passing]")].some((e) => getComputedStyle(e).maskImage.includes("gradient"))));
await finish(phone.page);

/* ---- 8. Less motion: nothing travels ---- */
await page.emulateMedia({ reducedMotion: "reduce" });
const travels = () => page.evaluate(() => document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k))).filter((k) => !["offset", "easing", "composite", "computedOffset", "opacity"].includes(k) && !/color/i.test(k)));
await render(dialog);
await press(page, "#t");
check("less motion: a dialog only fades", (await travels()).length === 0, (await travels()).join(", "));
at = await box(page, "[role=dialog]");
check("less motion: and is in its place", near(at.x, 640) && near(at.width, 520), JSON.stringify(at));
await render(`h(A.ToggleGroup, {defaultValue:['a'], 'aria-label':'View'}, h(A.ToggleGroupItem, {value:'a'}, 'List'), h(A.ToggleGroupItem, {id:'c', value:'c'}, 'Calendar'))`);
await press(page, "#c");
check("less motion: the mark is there at once", !(await page.$("[data-adv-passing]")) && (await travels()).length === 0);
await render(`h(function X() { const [rows, set] = React.useState(['One','Two','Three']); window.__rows = set; return h(A.List, null, rows.map((r) => h(A.ListItem, {key:r, title:r}))); })`);
await page.evaluate(() => window.__act(() => window.__rows(["One", "Three"])));
check("less motion: a row that left has gone", (await page.$$("li")).length === 2 && (await travels()).length === 0);
await render(talk);
await page.waitForTimeout(700);
await page.evaluate(() => window.__act(() => window.__now("sent")));
check("less motion: a question that is answered has gone", !(await page.$("[data-adv-passing]")) && (await travels()).length === 0, (await travels()).join(", "));

await browser.close();
report.done(`${count} outcomes`);
