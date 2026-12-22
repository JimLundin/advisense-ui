// Behaviour check, against the built package: does each stateful or structural piece do its job?
// The other browser checks sweep for faults (overflow, contrast, leaked styles); this one asserts outcomes.
// Run: npm run test:behaviour
import { launch, reporter, harness } from "./lib.mjs";

const report = reporter("behaviour");
const browser = await launch();
const { page, render, log } = await harness(browser);
page.on("pageerror", (e) => report.fail(`page error: ${String(e).slice(0, 200)}`));
let count = 0;
const check = (name, ok, detail = "") => { count++; if (!ok) report.fail(`${name}${detail ? `: ${detail}` : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const texts = (sel) => page.$$eval(sel, (els) => els.map((e) => e.textContent.trim()));
const px = (sel, prop) => page.$eval(sel, (e, p) => getComputedStyle(e)[p], prop);

/* ---- 1. Every link goes through the app's router ---- */
const nav = `[{items:[{label:'Overview',href:'/a',icon:'dashboard',current:true},{label:'Risks',href:'/b',icon:'warning'}]}]`;
await render(`h(A.AdvisenseProvider, {link: React.forwardRef((p, ref) => h('a', {...p, ref, 'data-router': ''}))},
  h(A.AppShell, {title:'App', navigation:${nav}, primaryAction:{label:'New', icon:'add', href:'/new'}},
    h(A.NavBar, {items:[{label:'Home', href:'/'}]}),
    h(A.Breadcrumb, {items:[{label:'Home', href:'/'}, {label:'Here'}]}),
    h(A.Card, {title:'Card', href:'/card'}), h(A.Tile, {icon:'group', title:'Tile', href:'/tile'}),
    h(A.List, null, h(A.ListItem, {title:'Row', href:'/row'})),
    h(A.Button, {href:'/button'}, 'Go'), h(A.Link, {href:'/link'}, 'Read'),
    h(A.Footer, {links:[{label:'Privacy', href:'/privacy'}]})))`);
const links = await page.$$eval("a[href]", (els) => els.filter((e) => !e.getAttribute("href").startsWith("#")).map((e) => [e.getAttribute("href"), e.hasAttribute("data-router")]));
check("router links: found", links.length >= 14, `only ${links.length} links`);
check("router links: all through the provider", links.every(([, r]) => r), links.filter(([, r]) => !r).map(([h]) => h).join(", "));

/* ---- 2. The library's own words come from the provider ---- */
await render(`h(A.AdvisenseProvider, {strings:{previousPage:'Föregående sida', nextPage:'Nästa sida', pageOf:(p,n)=>p+' av '+n, status:{high:'Hög risk'}}},
  h('div', {style:{width:300}}, h(A.Pagination, {page:2, pageCount:9, onChange(){}})), h(A.Status, {level:'high'}), h(A.Status, {level:'low'}))`);
check("strings: pagination labels", same(await page.$$eval("nav button[aria-label]", (e) => e.map((b) => b.getAttribute("aria-label"))), ["Föregående sida", "Nästa sida"]));
check("strings: page x of y", (await texts("nav [aria-current=page]")).includes("2 av 9"));
check("strings: partial override keeps the rest", same(await texts("#root > span"), ["Hög risk", "Low risk"]));

/* ---- 3. Pagination ---- */
await render(`h('div', {style:{width:700}}, h(A.Pagination, {page:5, pageCount:12, onChange:(p)=>log(p)}))`);
check("pagination: pages around the current one", same((await texts("nav > span:last-of-type > *")), ["1", "…", "4", "5", "6", "…", "12"]), (await texts("nav > span:last-of-type > *")).join(" "));
await page.click("nav button[aria-label='Next page']");
await page.click("nav button:text-is('12')");
check("pagination: reports the page asked for", same(await log(), [[6], [12]]));
await render(`h('div', {style:{width:700}}, h(A.Pagination, {page:1, pageCount:3, onChange(){}}))`);
check("pagination: previous is off on the first page", await page.$eval("nav button[aria-label='Previous page']", (b) => b.disabled));

/* ---- 4. DataTable: own state, controlled state, server data ---- */
const rows = `[{id:'a',name:'Beta',n:2},{id:'b',name:'Alpha',n:3},{id:'c',name:'Gamma',n:1}]`;
const cols = `[{accessorKey:'name',header:'Name'},{accessorKey:'n',header:'N',meta:{numeric:true}}]`;
const firstCol = () => texts("tbody tr td:first-child");
await render(`h('div', {style:{width:800}}, h(A.DataTable, {columns:${cols}, data:${rows}, getRowId:(r)=>r.id, selectable:true, onSelectionChange:(ids)=>log('sel', ids), onSortChange:(s)=>log('sort', s)}))`);
check("data table: no selection event before anything is selected", same(await log(), []));
await page.click("thead button:has-text('Name')");
check("data table: sorts by itself", same(await texts("tbody tr td:nth-child(2)"), ["Alpha", "Beta", "Gamma"]));
await page.click("tbody tr:first-child [role=checkbox]");
check("data table: reports sort and selection from the change", same(await log(), [["sort", { key: "name", direction: "ascending" }], ["sel", ["b"]]]));
await render(`h('div', {style:{width:800}}, h(A.DataTable, {columns:${cols}, data:${rows}, sort:{key:'n', direction:'descending'}, onSortChange:(s)=>log(s)}))`);
check("data table: controlled sort is applied", same(await firstCol(), ["Alpha", "Beta", "Gamma"]));
await page.click("thead button:has-text('Name')");
check("data table: controlled sort only reports", same(await firstCol(), ["Alpha", "Beta", "Gamma"]) && (await log()).length === 1);
await render(`h('div', {style:{width:800}}, h(A.DataTable, {columns:${cols}, data:${rows}, rowCount:30, pageSize:3, page:2, onPageChange:(p)=>log('page', p), onSortChange:(s)=>log('sort', s.key)}))`);
check("data table: server data is shown as given", same(await firstCol(), ["Beta", "Alpha", "Gamma"]));
check("data table: server page count", (await texts("nav button")).includes("10"));
await page.click("thead button:has-text('Name')");
await page.click("nav button[aria-label='Next page']");
check("data table: server mode reports and leaves the rows alone", same(await log(), [["sort", "name"], ["page", 3]]) && same(await firstCol(), ["Beta", "Alpha", "Gamma"]));

/* ---- 5. Slots: a Page follows the width it is given, not the window ---- */
await page.setViewportSize({ width: 1400, height: 800 });
await render(`h('div', {style:{display:'flex'}}, h('div', {id:'narrow', style:{width:360}}, h(A.Page, {title:'Narrow'}, 'x')), h('div', {id:'wide', style:{width:1000}}, h(A.Page, {title:'Wide'}, 'y')))`);
check("page: compact in a narrow slot on a wide window", (await px("#narrow h1", "fontSize")) === "24px" && (await px("#narrow [data-adv-page] > div", "paddingLeft")) === "16px", `${await px("#narrow h1", "fontSize")}, ${await px("#narrow [data-adv-page] > div", "paddingLeft")}`);
check("page: roomier in a wide slot", parseFloat(await px("#wide h1", "fontSize")) > 30 && (await px("#wide [data-adv-page] > div", "paddingLeft")) === "24px");
await page.setViewportSize({ width: 400, height: 800 });
await render(`h('div', null, h(A.ActionBar, null, h(A.Button, null, 'Save')))`);
check("action bar: no overflow outside a Page", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await render(`h(A.Page, {title:'Form'}, h(A.ActionBar, null, h(A.Button, null, 'Save')))`);
check("action bar: reaches the edges of its Page", await page.$eval("[data-adv-action-bar]", (e) => { const r = e.getBoundingClientRect(); return Math.round(r.left) === 0 && Math.round(r.right) === innerWidth; }));
await page.setViewportSize({ width: 1280, height: 800 });

/* ---- 6. The shell publishes its insets on itself ---- */
await render(`h(A.AppShell, {header: h('div', {style:{height:100}}, 'Custom header'), navigation:${nav}}, h(A.SplitView, {onBack(){}, list:'list', detail:'detail'}), h(A.Toaster, null))`);
check("shell: a custom header is measured", (await page.$eval("[data-adv-shell]", (e) => getComputedStyle(e).getPropertyValue("--adv-shell-top").trim() && getComputedStyle(e.querySelector("section")).height)) === "700px", await page.$eval("[data-adv-shell] section", (e) => getComputedStyle(e).height));
check("shell: nothing set on the page root", (await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--adv-shell-top"))) === "");
await page.evaluate(() => window.Advisense.toast.add({ title: "Saved" }));
await page.waitForTimeout(200);
check("shell: toasts are placed inside it", await page.evaluate(() => !!document.querySelector("[data-adv-shell] [data-adv-toast]")));

/* ---- 7. Dialog: opens, closes on Escape, hands focus back ---- */
await render(`h(A.Dialog, null, h(A.DialogTrigger, {render: h(A.Button, {id:'open'})}, 'Open'), h(A.DialogContent, null, h(A.DialogTitle, null, 'Title')))`);
await page.click("#open");
check("dialog: opens", await page.locator("[role=dialog]").isVisible());
await page.keyboard.press("Escape");
await page.waitForTimeout(250);
check("dialog: closes and returns focus", (await page.locator("[role=dialog]").count()) === 0 && (await page.evaluate(() => document.activeElement?.id)) === "open");

/* ---- 8. NumberField shares the control recipe ---- */
await render(`h(A.Field, {label:'Amount', error:'Too high'}, h(A.NumberField, {defaultValue:1}))`);
const invalid = await page.$eval("[role=group]", (e) => getComputedStyle(e).borderTopColor);
await render(`h(A.Field, {label:'Amount', error:'Too high'}, h(A.Input, null))`);
check("number field: invalid looks like an invalid input", invalid === await px("input", "borderTopColor"), invalid);
const touch = await harness(browser, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
await touch.render(`h(A.NumberField, {defaultValue:1})`);
check("number field: 16px text on touch screens", (await touch.page.$eval("input", (e) => getComputedStyle(e).fontSize)) === "16px");

await browser.close();
report.done(`${count} assertions`);
