// Content check, against the built package: does what real apps put in the parts still fit? Long names, large amounts,
// many bars and narrow places. The adaptive check uses the demos' ordinary content; the faults here only show with this.
// Run: npm run test:content
import { launch, reporter, harness, fileUrl, byLook } from "./lib.mjs";

const report = reporter("content");
/* Letters rounded to whole pixels, as on many Linux and Windows machines: the widest that text gets. */
const browser = await launch(["--font-render-hinting=full"]);
const { page, render } = await harness(browser);
page.on("pageerror", (e) => report.fail(`page error: ${String(e).slice(0, 200)}`));
let count = 0;
const check = (name, ok, detail = "") => { count++; if (!ok) report.fail(`${name}${detail ? `: ${detail}` : ""}`); };

const wide = (width, code) => render(`h('div', {id:'place', style:{width:${width}}}, ${code})`);
/** Elements of the place whose text or box reaches past its right edge. */
const past = () => page.evaluate(() => { const place = document.querySelector("#place"); const edge = place.getBoundingClientRect().right + 1;
  return [...place.querySelectorAll("*")].filter((e) => !e.closest(".adv\\:sr-only, [data-adv-segmented]") && e.getBoundingClientRect().right > edge).map((e) => e.tagName + " " + e.textContent.slice(0, 20)); });

const months = `['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => ({m, a:i + 5, b:30 - i, c:i % 5 + 3, d:12}))`;
const fourSeries = `series:['a','b','c','d'].map((k) => ({key:k, label:k}))`;
const thinnest = () => page.evaluate(() => { const s = [...document.querySelectorAll(".recharts-bar-rectangle path")].map((e) => e.getBBox()); const across = document.querySelector(".recharts-yAxis .recharts-cartesian-axis-tick text")?.textContent === "Jan"; return Math.min(...s.map((b) => (across ? b.height : b.width))); });
for (const width of [260, 340, 420, 600]) {
  await wide(width, `h(A.Chart, {type:'bar', summary:'x', xKey:'m', ${fourSeries}, data:${months}})`);
  await page.waitForTimeout(150);
  const thin = await thinnest();
  check(`chart: twelve months of four series have visible bars at ${width}px`, thin >= 4, String(thin));
}
/** Text of a chart that is cut by the edge of its drawing, and pairs of names that overlap. */
const chartText = () => page.evaluate(() => { const box = document.querySelector("svg.recharts-surface").getBoundingClientRect(); const texts = [...document.querySelectorAll("svg.recharts-surface text")].map((e) => [e.textContent, e.getBoundingClientRect(), !e.getAttribute("transform")]);
  const cut = texts.filter(([, r]) => r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1).map(([t]) => "cut " + t);
  const flat = texts.filter(([, , straight]) => straight);
  const over = flat.flatMap(([t, r], i) => flat.slice(i + 1).filter(([, q]) => r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1).map(([u]) => `${t} over ${u}`));
  return [...cut, ...over]; });
const longNames = `['Correspondent banking','Third-party cloud concentration','Credit scoring','Data protection officer'].map((m, i) => ({m, a:1200000 * (i + 1)}))`;
for (const type of ["bar", "line"]) for (const width of [260, 420, 800]) {
  await wide(width, `h(A.Chart, {type:'${type}', summary:'x', xKey:'m', series:[{key:'a', label:'Loss'}], data:${longNames}})`);
  await page.waitForTimeout(150);
  const faults = await chartText();
  check(`chart (${type}): large amounts and long names are whole at ${width}px`, faults.length === 0, faults.join("; "));
}
await wide(320, `h(A.Chart, {type:'pie', summary:'x', xKey:'m', series:[{key:'a', label:'Share'}], data:[{m:'AML', a:57}, {m:'Cyber', a:40}, {m:'Model', a:3}]})`);
await page.waitForTimeout(150);
check("chart: a pie writes each share", (await page.$$eval("svg.recharts-surface text", (e) => e.map((t) => t.textContent).sort().join())) === "3%,40%,57%");

const cells = `columns:[{accessorKey:'id', header:'ID'}, {accessorKey:'t', header:'Title'}, {accessorKey:'r', header:'Rating', cell:() => h(A.Status, {level:'high'})}, {accessorKey:'d', header:'Reported'}, {accessorKey:'u', header:'Business unit'}, {accessorKey:'x', header:'Loss', meta:{numeric:true}}, {id:'m', header:'Actions', meta:{actions:true}, enableSorting:false, cell:() => h(A.Button, {size:'sm', variant:'ghost', icon:'more_vert', 'aria-label':'Actions'})}], data:[{id:'I-1000', t:'Payment file sent twice to the clearing house', d:'2026 / 11 / 01', u:'Corporate and institutional banking', x:'1 250 000'}]`;
await wide(640, `h(A.DataTable, {selectable:true, getRowId:(r) => r.id, ${cells}})`);
{ const high = await page.evaluate(() => [...document.querySelectorAll("tbody td")].filter((e) => /^(I-1000|High risk|2026|1 250)/.test(e.textContent)).map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().height; }));
  check("data table: ids, ratings, dates and amounts stay on one line", high.length === 4 && high.every((h) => h < 30), high.join());
  check("data table: fades at the edge that hides columns", await page.evaluate(() => { const s = document.querySelector("table").parentElement; return s.scrollWidth > s.clientWidth && getComputedStyle(s).maskImage !== "none"; })); }
await wide(360, `h(A.DataTable, {selectable:true, getRowId:(r) => r.id, ${cells}})`);
{ const [menu, first, tick] = await page.evaluate(() => { const row = document.querySelector("tbody tr"); return [row.querySelector("button[aria-label=Actions]"), row.querySelectorAll("td")[1], row.querySelector("[role=checkbox]")].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + r.height / 2, right: r.right }; }); });
  check("data table: stacked, a row menu is in the corner of the record beside the checkbox", Math.abs(menu.y - first.y) < 8 && menu.right <= tick.x && first.right <= menu.x, JSON.stringify([menu, first, tick])); }

const amountWhole = () => page.evaluate(() => { const v = [...document.querySelectorAll("#place span span")].find((e) => e.textContent.startsWith("SEK")); const r = document.createRange(); const n = v.firstChild; r.setStart(n, 4); r.setEnd(n, n.length); return r.getClientRects().length === 1 && r.getBoundingClientRect().right <= document.querySelector("#place").getBoundingClientRect().right; });
/* The headline font arrives after the figure is drawn, as on a first visit: take it out of the stylesheet, then put it back. */
await page.evaluate(() => { window.__faces = []; const walk = (group) => { for (let i = group.cssRules.length - 1; i >= 0; i--) { const rule = group.cssRules[i];
  if (rule instanceof CSSFontFaceRule) { if (rule.cssText.includes("Playfair")) { window.__faces.push(rule.cssText); group.deleteRule(i); } } else if (rule.cssRules && !(rule instanceof CSSStyleRule)) walk(rule); } }; walk(document.styleSheets[0]); });
await wide(130, `h(A.Stat, {label:'Exposure', value:'SEK 1,284,500,000'})`);
check("stat: a long number gets smaller instead of breaking", await amountWhole());
await page.evaluate(async () => { const style = document.createElement("style"); style.textContent = window.__faces.join("").replace(/url\("?([^")]+)"?\)/g, (_, url) => `url(${new URL(url, document.styleSheets[0].href).href})`); document.head.append(style); await document.fonts.load("44px 'Playfair Display'"); });
await page.waitForTimeout(100);
check("stat: and again when its font arrives late", await amountWhole());
await wide(700, `h(A.Stack, {direction:'row'}, h(A.Stat, {label:'Open', value:'1,284'}), h(A.Stat, {label:'New', value:'12'}))`);
check("stat: in a row it is as wide as its value, at full size", await page.evaluate(() => [...document.querySelectorAll("#place span span")].map((e) => getComputedStyle(e).fontSize)).then((sizes) => sizes.length > 0 && sizes.every((s) => s === byLook("30px", "44px"))));
/* Key figures by the row, on a phone, an upright tablet and a computer. No row ends in a hole. */
for (const [n, ...wants] of [[2, "1+1", "2", "2", "2"], [3, "1+1+1", "2+1", "3", "3"], [4, "1+1+1+1", "2+2", "2+2", "4"], [5, "1+1+1+1+1", "2+2+1", "3+2", "5"], [6, "1+1+1+1+1+1", "2+2+2", "3+3", "3+3"]]) {
  for (const [i, width] of [260, 358, 600, 900].entries()) {
    await wide(width, `h(A.Grid, {tile:'sm'}, Array.from({length:${n}}, (_, i) => h(A.Stat, {key:i, label:'Open', value:'1'})))`);
    const [rows, whole] = await page.evaluate(() => {
      const grid = document.querySelector("#place > *"), lines = Object.values(Object.groupBy([...grid.children].map((e) => e.getBoundingClientRect()), (b) => Math.round(b.top)));
      return [lines.map((l) => l.length).join("+"), lines.every((l) => Math.abs(l.at(-1).right - grid.getBoundingClientRect().right) < 1.5)];
    });
    check(`grid: ${n} key figures at ${width}px`, rows === wants[i] && whole, `${rows}${whole ? "" : ", with a hole"}`);
  }
}

const lined = (values, more = "") => `h(A.Stat, {label:'Open', value:'1', ${more}}, h(A.Sparkline, {summary:'x', values:${values}}))`;
/** Boxes of the lines, their dots and the tiles, and the drawn paths. */
const lines = () => page.evaluate(() => [...document.querySelectorAll("#place [role=img]")].map((e) => { const r = (n) => { const b = n?.getBoundingClientRect(); return b && { left: b.left, right: b.right, top: b.top, bottom: b.bottom, height: b.height, width: b.width }; };
  return { line: r(e), drawn: r(e.querySelector("path")), dot: r(e.querySelector("svg + span")), tile: r(e.parentElement.parentElement), d: e.querySelector("path").getAttribute("d") }; }));
for (const width of [130, 340, 900]) {
  await wide(width, `h(A.Grid, {tile:'sm'}, ${lined("[3,1,2,9]")}, ${lined("[9,5,1]", "delta:'+1', description:'What it covers'")})`);
  const all = await lines();
  check(`sparkline: line and dot stay inside the tile at ${width}px`, all.length === 2 && all.every(({ line, dot, tile }) => line.right <= tile.right && line.bottom <= tile.bottom && dot.right <= tile.right && dot.top >= line.top && dot.bottom <= line.bottom), JSON.stringify(all));
  if (width === 900) check("sparkline: the lines of a row of tiles stand level", all[0].line.top === all[1].line.top);
}
await wide(300, `h('div', null, ...[[1, 2, null, 4, null, 6, 7], [5, 5, 5], [], [null, 3], [0, NaN, 1]].map((values, i) => h(A.Sparkline, {key:i, summary:'x', values})), h(A.Sparkline, {summary:'x', min:0, max:10, values:[5, 20]}))`);
{ const all = await lines();
  check("sparkline: a missing value leaves a gap, and a value between gaps is a point", all[0].d.split("M").length === 4, all[0].d);
  check("sparkline: a figure that never changed runs through the middle", all[1].d.split("L").slice(1).every((p) => p.endsWith(" 50")), all[1].d);
  check("sparkline: without values it is empty and keeps its height", all[2].d === "" && !all[2].dot && all[2].line.height === all[0].line.height);
  check("sparkline: no value breaks the drawing", all.every(({ d }) => !/NaN|Infinity/.test(d)));
  check("sparkline: a value outside the scale stays inside the drawing", all[5].dot.top >= all[5].line.top, JSON.stringify(all[5])); }
for (const width of [700, 340]) {
  const table = (cell) => `h(A.Table, {variant:'data', getRowId:(r) => r.a, data:[{a:'Payments'}], columns:[{key:'a', header:'Team'}, {key:'b', header:'Weeks', render:() => ${cell}}]})`;
  await wide(width, table("'12'"));
  const row = () => page.$eval("tbody tr", (e) => e.getBoundingClientRect().height);
  const plain = await row();
  await wide(width, table("h(A.Sparkline, {summary:'x', values:[1,3,2]})"));
  const [{ line }] = await lines();
  check(`sparkline: a table row keeps its height at ${width}px`, Math.abs(await row() - plain) < 1 && line.width >= 80, `${plain} ${await row()} ${line.width}`);
}
await wide(700, `h(A.List, {label:'L'}, h(A.ListItem, {title:'Payments', trailing:h(A.Sparkline, {summary:'x', values:[1,3,2]})}))`);
check("sparkline: has a width at the end of a list row", (await lines())[0].line.width === 80);

/* ---- NodeGraph: it fits its place, and nothing lies on anything else ---- */
const flow = (more = "") => `h(A.NodeGraph, {summary:'x', nodes:[{id:'a', label:'Contract expires', kind:'end'}, {id:'b', label:'Critical function?', kind:'decision'}, {id:'c', label:'Check the exit plan'}, {id:'d', label:'Renew as before'}, {id:'e', label:'Sign the new contract', group:'g'}, {id:'f', label:'File it', kind:'store', group:'g'}], groups:[{id:'g', label:'Nordic Bank'}], links:[{from:'a', to:'b'}, {from:'b', to:'c', label:'Yes'}, {from:'b', to:'d', label:'No'}, {from:'c', to:'e'}, {from:'d', to:'e'}, {from:'e', to:'f'}, {from:'f', to:'f', label:'yearly'}] ${more}})`;
const fan = `h(A.NodeGraph, {summary:'x', nodes:['Third-party risk','Cloud hosting','Payment messages','Archive','Identity','Backup','Monitoring'].map((label, i) => ({id:String(i), label})), links:[1,2,3,4,5,6].map((i) => ({from:'0', to:String(i)}))})`;
/** Boxes, words and group names with their places, those that touch, and whether the drawing scrolls. */
const laid = () => page.evaluate(() => { const frame = document.querySelector("#place [role=img]");
  const parts = [...frame.querySelectorAll("[data-adv-node], [data-adv-link], [data-adv-group]")].map((e) => { const r = e.getBoundingClientRect(); return { text: e.innerText, left: r.left, right: r.right, top: r.top, bottom: r.bottom }; });
  const touch = parts.flatMap((a, i) => parts.slice(i + 1).filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1).map((b) => `${a.text} / ${b.text}`));
  return { parts, touch, scrolls: frame.scrollWidth > frame.clientWidth, stop: frame.tabIndex, bad: [...frame.querySelectorAll("path")].filter((p) => /NaN|undefined/.test(p.getAttribute("d"))).length }; });
for (const [name, code, widths] of [["flow", flow(), [900, 500, 360]], ["flow, sideways", flow(", direction:'right'"), [1000, 500, 360]], ["fan", fan, [900, 500, 340]]]) for (const width of widths) {
  await wide(width, code);
  const got = await laid();
  check(`graph: ${name} fits ${width}px and nothing touches`, !got.scrolls && !got.touch.length && !got.bad && got.parts.every((p) => p.right > p.left), JSON.stringify([got.scrolls, got.touch, got.bad]));
}
await wide(900, fan);
{ const wideOne = (await laid()).parts; await wide(340, fan); const narrow = (await laid()).parts;
  check("graph: a fan leads down where there is room, and sideways where there is not", wideOne[0].bottom < wideOne[1].top && narrow[0].right < narrow[1].left);
  check("graph: equals keep the order they were given", narrow.slice(1).every((p, i, all) => !i || p.top > all[i - 1].top)); }
check("graph: stands in the middle of its place", await (async () => { await wide(900, fan); const [a, b] = [(await laid()).parts, await page.evaluate(() => { const r = document.querySelector("#place").getBoundingClientRect(); return [r.left, r.right]; })]; return Math.abs((Math.min(...a.map((p) => p.left)) - b[0]) - (b[1] - Math.max(...a.map((p) => p.right)))) < 3; })());
{ const chain = (more = "") => `h(A.NodeGraph, {summary:'x', nodes:['A','B','C','D'].map((label) => ({id:label, label})), links:['AB','BC','CD'].map((l) => ({from:l[0], to:l[1]}))${more}})`;
  const flat = async () => { const p = (await laid()).parts; return p[0].right < p[1].left; };
  await wide(900, chain()); const free = await flat(); await wide(900, chain(", direction:'down'"));
  check("graph: a chain lies flat where it fits, but not when it is told to lead down", free && !(await flat())); }
await wide(338, fan);
for (let width = 338; width > 200; width -= 6) {
  await page.evaluate((w) => { document.querySelector("#place").style.width = `${w}px`; }, width);
  await page.waitForTimeout(40);
  const got = await page.evaluate(() => { const s = document.querySelector("#place [role=img] > div > div"); return new DOMMatrix(getComputedStyle(s).transform).a; });
  if (got < 1) { const { scrolls } = await laid(); check("graph: a little too wide, it is drawn smaller and does not scroll", got >= 0.85 && !scrolls, `${width} ${got}`); break; }
  if (width < 210) check("graph: is drawn smaller at some width", false);
}
await wide(900, fan);
await page.evaluate(() => { document.querySelector("#place").style.width = "340px"; });
await page.waitForTimeout(150);
check("graph: follows its place when that gets narrower", !(await laid()).scrolls);
await wide(240, `h(A.NodeGraph, {summary:'x', direction:'right', nodes:[0,1,2,3,4,5].map((i) => ({id:'n'+i, label:'Outsourcing register '+i})), links:[0,1,2].flatMap((a) => [3,4,5].map((b) => ({from:'n'+a, to:'n'+b})))})`);
{ const got = await laid(); check("graph: too wide for its place, it scrolls and can be reached with Tab", got.scrolls && got.stop === 0); }
await wide(500, `h(A.NodeGraph, {summary:'x', nodes:[{id:'a', label:'A', group:'gone'}], links:[{from:'a', to:'nowhere', label:'lost'}, {from:'a', to:'a'}], groups:[{id:'x', label:'X', group:'y'}, {id:'y', label:'Y', group:'x'}]})`);
check("graph: links and groups that lead nowhere do no harm", (await page.locator("#place [data-adv-node]").isVisible()) && !(await page.locator("#place [data-adv-link]").isVisible()) && (await laid()).bad === 0);

const word = "Informationssicherheitsbeauftragter";
for (const [name, code] of [
  ["page title", `h(A.Page, {title:'${word}'})`],
  ["section title", `h(A.Section, {title:'${word}', actions:h(A.Button, {size:'sm'}, 'Ask')})`],
  ["facts", `h(A.Facts, {items:[{label:'${word}', value:'${word}'}]})`],
  ["facts with a change", `h(A.Facts, {items:[{label:'${word}', before:'${word}', value:'${word}'}]})`],
  ["info panel", `h(A.InfoPanel, {title:'${word}'})`],
  ["tile", `h(A.Tile, {icon:'gavel', title:'${word}', href:'#'})`],
  ["alert", `h(A.Alert, {title:'${word}'})`],
  ["button", `h(A.Button, null, 'Approve and send to the risk committee for review')`],
  ["choices", `h(A.ToggleGroup, {'aria-label':'x', defaultValue:['a']}, ['Last seven days','Last month','Last quarter','Year to date'].map((t) => h(A.ToggleGroupItem, {key:t, value:t}, t)))`],
]) {
  await wide(280, code);
  const out = await past();
  const text = await page.evaluate(() => { const edge = document.querySelector("#place").getBoundingClientRect().right + 1; const r = document.createRange(); r.selectNodeContents(document.querySelector("#place")); return [...r.getClientRects()].some((q) => q.right > edge) && !document.querySelector("[data-adv-segmented]"); });
  check(`long content stays inside its place: ${name}`, out.length === 0 && !text, out.join("; "));
}
check("choices: a row too wide for its place scrolls by itself", await page.evaluate(() => { const s = document.querySelector("[data-adv-segmented]"); return s.scrollWidth > s.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; }));
await wide(280, `h(A.Meta, null, 'Published by the board 2026 / 10 / 28')`);
check("meta: a date stays on one line", (await page.textContent("#place")).includes("2026\u00a0/\u00a010\u00a0/\u00a028"));
await wide(320, `h(A.Entry, {title:'Anna'}, 'Ready by 2026 / 10 / 28.')`);
check("entry: a date in a message stays on one line", (await page.textContent("#place article")).includes("2026\u00a0/\u00a010\u00a0/\u00a028"));

/* A phone that is turned keeps its place on the page. Only touch emulation shows the jump. */
{
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await phone.newPage();
  await p.goto(fileUrl("dist/demo/workspace.html") + "#/new");
  await p.waitForSelector("h1");
  await p.evaluate(() => scrollTo(0, 500));
  await p.setViewportSize({ width: 844, height: 390 });
  await p.waitForTimeout(400);
  const y = await p.evaluate(() => scrollY);
  check("app shell: turning a phone sideways keeps the place on the page", y > 100, String(y));
  const bar = () => p.evaluate(() => Math.round(document.querySelector("header").getBoundingClientRect().bottom));
  check("app shell: sideways, the top bar has scrolled away", (await bar()) <= 0, String(await bar()));
  await p.evaluate(() => document.querySelector("header [data-adv-actions] button").focus());
  await p.waitForTimeout(100);
  check("app shell: the top bar comes back for keyboard focus", (await bar()) > 40, String(await bar()));
  await phone.close();
}

await browser.close();
report.done(`${count} assertions`);
