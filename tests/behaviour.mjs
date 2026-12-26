// Behaviour check, against the built package: does each stateful or structural piece do its job?
// The other browser checks sweep for faults (overflow, contrast, leaked styles); this one asserts outcomes.
// Run: npm run test:behaviour
import { readFileSync } from "node:fs";
import { launch, reporter, harness, fileUrl, byLook, root, writePage } from "./lib.mjs";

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
  h('div', {style:{width:300}}, h(A.Pagination, {page:2, pageCount:9, onPageChange(){}})), h(A.Status, {level:'high'}), h(A.Status, {level:'low'}))`);
check("strings: pagination labels", same(await page.$$eval("nav button[aria-label]", (e) => e.map((b) => b.getAttribute("aria-label"))), ["Föregående sida", "Nästa sida"]));
check("strings: page x of y", (await texts("nav [aria-current=page]")).includes("2 av 9"));
check("strings: partial override keeps the rest", same(await texts("#root > span"), ["Hög risk", "Low risk"]));

/* ---- 3. Pagination ---- */
await render(`h('div', {style:{width:700}}, h(A.Pagination, {page:5, pageCount:12, onPageChange:(p)=>log(p)}))`);
check("pagination: pages around the current one", same((await texts("nav > span:last-of-type > *")), ["1", "…", "4", "5", "6", "…", "12"]), (await texts("nav > span:last-of-type > *")).join(" "));
await page.click("nav button[aria-label='Next page']");
await page.click("nav button:text-is('12')");
check("pagination: reports the page asked for", same(await log(), [[6], [12]]));
await render(`h('div', {style:{width:700}}, h(A.Pagination, {page:1, pageCount:3, onPageChange:(p)=>log(p)}))`);
await page.focus("nav button[aria-label='Previous page']");
check("pagination: previous is off on the first page, and still holds the focus", await page.$eval("nav button[aria-label='Previous page']", (b) => b.getAttribute("aria-disabled") === "true" && !b.disabled && document.activeElement === b));
await page.keyboard.press("Enter");
check("pagination: an end button does nothing", same(await log(), []));
await render(`h('div', {id:'one'}, h(A.Pagination, {page:1, pageCount:1, onPageChange(){}}))`);
check("pagination: nothing to show for one page", (await page.$eval("#one", (e) => e.childElementCount)) === 0);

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
check("data table: server mode reports and leaves the rows alone", same(await log(), [["sort", "name"], ["page", 1], ["page", 3]]) && same(await firstCol(), ["Beta", "Alpha", "Gamma"]));

/** The ground of what floats, in the dark theme. */
const darkFloat = byLook("rgba(37, 40, 44, 0.95)", "rgb(0, 0, 0)");

/* ---- 5. Slots: a Page follows the width it is given, not the window ---- */
await page.setViewportSize({ width: 1400, height: 800 });
await render(`h('div', {style:{display:'flex'}}, h('div', {id:'narrow', style:{width:360}}, h(A.Page, {title:'Narrow'}, 'x')), h('div', {id:'wide', style:{width:1000}}, h(A.Page, {title:'Wide'}, 'y')))`);
check("page: compact in a narrow slot on a wide window", (await px("#narrow h1", "fontSize")) === byLook("24px", "28px") && (await px("#narrow [data-adv-page] > div", "paddingLeft")) === "16px", `${await px("#narrow h1", "fontSize")}, ${await px("#narrow [data-adv-page] > div", "paddingLeft")}`);
check("page: roomier in a wide slot", parseFloat(await px("#wide h1", "fontSize")) > byLook(24, 30) && (await px("#wide [data-adv-page] > div", "paddingLeft")) === "24px");
await page.setViewportSize({ width: 400, height: 800 });
await render(`h('div', null, h(A.ActionBar, null, h(A.Button, null, 'Save')))`);
check("action bar: no overflow outside a Page", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await render(`h(A.Page, {title:'Form'}, h(A.ActionBar, null, h(A.Button, null, 'Save')))`);
/* In the app style the bar is a capsule as wide as the content. */
check("action bar: reaches the edges of its Page", await page.$eval("[data-adv-action-bar]", (e, inset) => { const r = e.getBoundingClientRect(); return Math.round(r.left) === inset && Math.round(r.right) === innerWidth - inset; }, byLook(16, 0)));
await page.setViewportSize({ width: 1280, height: 800 });

/* ---- 6. The shell publishes its insets on itself ---- */
await render(`h(A.AppShell, {header: h('div', {style:{height:100}}, 'Custom header'), navigation:${nav}}, h(A.SplitView, {onBack(){}, list:'list', detail:'detail'}), h(A.Toaster, null))`);
check("shell: a custom header is measured", (await page.$eval("[data-adv-shell]", (e) => getComputedStyle(e).getPropertyValue("--adv-shell-top").trim() && getComputedStyle(e.querySelector("section")).height)) === "700px", await page.$eval("[data-adv-shell] section", (e) => getComputedStyle(e).height));
check("shell: nothing set on the page root", (await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--adv-shell-top"))) === "");
await page.evaluate(() => window.Advisense.toast.add({ title: "Saved" }));
await page.waitForTimeout(200);
await render(`h('div', {'data-adv-theme':'dark'}, h(A.AppShell, null, 'x'), h(A.Toaster, null))`);
await page.evaluate(() => window.Advisense.toast.add({ title: "Saved" }));
await page.waitForTimeout(200);
check("shell: toasts take the theme it is pinned to", (await px("[data-adv-toast]", "backgroundColor")) === darkFloat, await px("[data-adv-toast]", "backgroundColor"));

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

/* ---- 9. Forms: messages, dates as form controls, reset ---- */
const form = (fields) => `h(A.Form, {onSubmit:(e)=>{e.preventDefault(); log(Object.fromEntries(new FormData(e.target)))}}, ${fields}, h(A.Button, {type:'submit'}, 'Save'), h(A.Button, {type:'reset', variant:'ghost'}, 'Reset'))`;
const fieldText = (n) => page.$eval(`form > div:nth-of-type(${n})`, (d) => d.innerText.replace(/\s*\n\s*/g, " | "));
await render(form(`h(A.Field, {label:'Name', name:'name'}, h(A.Input, {required:true})),
  h(A.Field, {label:'Code', name:'code', validate:(v)=> v === 'ok' ? null : 'Use the code "ok".'}, h(A.Input, {defaultValue:'no'})),
  h(A.Field, {label:'Due date', name:'due'}, h(A.DatePicker, {required:true}))`));
await page.click("button[type=submit]");
await page.waitForTimeout(150);
check("field: a native constraint prints its message", /Name \| .+\S/.test(await fieldText(1)) && (await fieldText(1)).length > 12, await fieldText(1));
check("field: a validate message is printed", (await fieldText(2)).includes('Use the code "ok".'), await fieldText(2));
check("form: an invalid form is not submitted", same(await log(), []));
check("date picker: required is enforced and shown on the trigger", (await page.$eval("form > div:nth-of-type(3) button", (b) => b.getAttribute("aria-invalid") === "true" || b.hasAttribute("data-invalid"))) && (await fieldText(3)).split("|").length > 3, await fieldText(3));
check("date picker: named by its Field label, with the value", (await page.getByRole("button", { name: /^Due date/ }).count()) === 1);
await page.fill("input[name=name]", "Ada");
await page.fill("input[name=code]", "ok");
await page.getByText("Due date", { exact: true }).click();
await page.waitForTimeout(150);
check("date picker: the label opens it", await page.locator("[role=dialog]").isVisible());
check("calendar: month and year lists, named by the provider", same(await page.$$eval("[role=dialog] select", (s) => s.map((e) => e.getAttribute("aria-label"))), ["Month", "Year"]));
await page.selectOption("[role=dialog] select >> nth=1", "2031");
await page.selectOption("[role=dialog] select >> nth=0", "2");
await page.click("[role=dialog] td:not([data-outside]) button:text-is('15')");
await page.waitForTimeout(200);
check("date picker: picking closes it and shows the date", (await page.locator("[role=dialog]").count()) === 0 && (await fieldText(3)).startsWith("Due date | 2031 / 03 / 15"), await fieldText(3));
await page.click("button[type=submit]");
await page.waitForTimeout(150);
check("date picker: the value is submitted under its name", same(await log(), [[{ name: "Ada", code: "ok", due: "2031-03-15" }]]));

await render(form(`h(A.Field, {label:'Name', name:'name'}, h(A.Input, {defaultValue:'start'})),
  h(A.Field, {label:'Due date', name:'due'}, h(A.DatePicker, {defaultValue:new Date(2026,0,5)})),
  h(A.Field, {label:'Kind', name:'kind'}, h(A.Select, {defaultValue:'a', items:[{value:'a',label:'Alpha'},{value:'b',label:'Beta'}]}, h(A.SelectTrigger), h(A.SelectContent, null, h(A.SelectItem,{value:'a'},'Alpha'), h(A.SelectItem,{value:'b'},'Beta')))),
  h(A.Field, {label:'Agreement', name:'agree'}, h(A.Checkbox, {label:'I accept the terms'})),
  h(A.Field, {label:'Level', name:'level'}, h(A.RadioGroup, {defaultValue:'x'}, h(A.Radio,{value:'x',label:'X'}), h(A.Radio,{value:'y',label:'Y'}))),
  h(A.Field, {label:'Amount', name:'amount'}, h(A.Slider, {defaultValue:20}))`));
check("choices: a checkbox or radio in a Field keeps its own name", (await page.getByRole("checkbox", { name: "I accept the terms" }).count()) === 1 && (await page.getByRole("radio", { name: "Y", exact: true }).count()) === 1 && (await page.getByRole("radiogroup", { name: "Level" }).count()) === 1);
check("slider: one label inside a Field", (await page.getByText("Amount", { exact: true }).count()) === 1 && (await page.getByRole("slider", { name: "Amount" }).count()) === 1);
await page.fill("input[name=name]", "changed");
await page.getByRole("checkbox").click();
await page.getByRole("radio", { name: "Y", exact: true }).click();
await page.getByRole("combobox").click();
await page.getByRole("option", { name: "Beta" }).click();
await page.getByRole("slider").focus();
await page.keyboard.press("ArrowRight");
await page.getByRole("button", { name: /^Due date/ }).click();
await page.click("[role=dialog] td:not([data-outside]) button:text-is('9')");
await page.waitForTimeout(200);
await page.click("button[type=submit]");
check("form: changed values are submitted", same(await log(), [[{ name: "changed", due: "2026-01-09", kind: "b", agree: "on", level: "y", amount: "21" }]]));
await page.focus("button[type=reset]");
await page.keyboard.press("Enter");
await page.waitForTimeout(250);
check("form: reset keeps the focus on the reset button", (await page.evaluate(() => document.activeElement?.textContent)) === "Reset");
await page.click("button[type=submit]");
check("form: reset returns every control to its default", same(await log(), [[{ name: "start", due: "2026-01-05", kind: "a", level: "x", amount: "20" }]]));

/* ---- 10. Date range ---- */
await render(`h('div', {style:{padding:20}}, h(A.DateRangePicker, {'aria-label':'Period', defaultValue:{from:new Date(2026,11,10), to:new Date(2026,11,14)}, onValueChange:(r)=>log(r && [r.from.getDate(), r.to.getDate()])}))`);
const trigger = () => page.$eval("#root button", (b) => b.innerText.split("\n")[0]);
await page.click("#root button");
await page.waitForTimeout(150);
const dayStyle = (n) => page.$eval(`[role=dialog] td button[aria-label^='${n} December 2026']`, (b) => [getComputedStyle(b).color, getComputedStyle(b).backgroundColor]);
const [midInk, midGround] = await dayStyle(12);
const [endInk, endGround] = await dayStyle(10);
check("date range: days between the ends are ink on the quiet band", midInk === "rgb(0, 0, 0)" && midGround !== endGround && midInk !== midGround, `${midInk} on ${midGround}`);
check("date range: the ends are the filled circle", endInk !== endGround && endGround === byLook("rgb(29, 95, 209)", "rgb(0, 0, 0)"), `${endInk} on ${endGround}`);
await page.click("[role=dialog] td button[aria-label^='20 December 2026']");
await page.waitForTimeout(150);
check("date range: stays open after the first end, and reports nothing yet", (await page.locator("[role=dialog]").isVisible()) && same(await log(), []) && (await trigger()) === "2026 / 12 / 20 – …", await trigger());
await page.click("[role=dialog] td button[aria-label^='17 December 2026']");
await page.waitForTimeout(250);
check("date range: the second press completes it in date order and closes", (await page.locator("[role=dialog]").count()) === 0 && same(await log(), [[[17, 20]]]) && (await trigger()) === "2026 / 12 / 17 – 2026 / 12 / 20", await trigger());
await page.click("#root button");
await page.click("[role=dialog] td button[aria-label^='3 December 2026']");
await page.keyboard.press("Escape");
await page.waitForTimeout(250);
check("date range: leaving halfway keeps the range it had", same(await log(), []) && (await trigger()) === "2026 / 12 / 17 – 2026 / 12 / 20", await trigger());
await page.click("#root button");
await page.getByRole("button", { name: "Clear" }).click();
await page.waitForTimeout(250);
check("date range: clear empties it", same(await log(), [[null]]) && (await trigger()) !== "2026 / 12 / 17 – 2026 / 12 / 20", await trigger());

/* ---- 11. Choosing: combobox, toggle group, tabs ---- */
await render(`h('div', null, h(A.Combobox, {items:['Sweden','Norway','Denmark'], onValueChange:(v)=>log(v)}, h(A.ComboboxInput, {'aria-label':'Country'}), h(A.ComboboxContent, null, (i)=>h(A.ComboboxItem,{key:i,value:i},i))))`);
await page.click("input");
await page.keyboard.type("nor");
await page.waitForTimeout(150);
await page.keyboard.press("Enter");
check("combobox: Enter picks the first match", same(await log(), [["Norway"]]));
await render(`h('div', null, h(A.Combobox, {items:['Sweden','Norway'], multiple:true, defaultValue:['Sweden','Norway'], onValueChange:(v)=>log(v)}, h(A.ComboboxChips, {'aria-label':'Countries'}), h(A.ComboboxContent, null, (i)=>h(A.ComboboxItem,{key:i,value:i},i))))`);
await page.click("input");
await page.keyboard.press("Backspace");
check("combobox: Backspace removes the last chip", same(await log(), [[["Sweden"]]]));
await render(`h(A.ToggleGroup, {defaultValue:['list'], onValueChange:(v)=>log(v)}, h(A.ToggleGroupItem, {value:'list'}, 'List'), h(A.ToggleGroupItem, {value:'grid'}, 'Grid'))`);
await page.click("button:text-is('List')");
check("toggle group: one choice cannot be pressed away", same(await log(), []) && (await page.$eval("button:text-is('List')", (b) => b.getAttribute("aria-pressed"))) === "true");
await page.click("button:text-is('Grid')");
check("toggle group: another choice replaces it", same(await log(), [[["grid"]]]));
await render(`h(A.ToggleGroup, {multiple:true, defaultValue:['a'], onValueChange:(v)=>log(v)}, h(A.ToggleGroupItem, {value:'a'}, 'A'), h(A.ToggleGroupItem, {value:'b'}, 'B'))`);
await page.click("button:text-is('A')");
check("toggle group: several choices can all be off", same(await log(), [[[]]]));
await render(`h(A.Tabs, {defaultValue:'one'}, h(A.TabsList, {'aria-label':'Sections'}, h(A.TabsTrigger, {value:'one'}, 'One'), h(A.TabsTrigger, {value:'two'}, 'Two')), h(A.TabsContent, {value:'one'}, 'First panel'), h(A.TabsContent, {value:'two'}, 'Second panel'))`);
await page.focus("[role=tab]");
await page.keyboard.press("ArrowRight");
await page.waitForTimeout(100);
check("tabs: the arrow keys show the tab they land on", (await page.locator("[role=tabpanel]:visible").innerText()) === "Second panel");

/* ---- 12. DataTable: search what is shown, name each row, sort the same way ---- */
const risk = `[{id:'a',name:'Acme',level:'high',n:2},{id:'b',name:'Borg',level:'low',n:3},{id:'c',name:'Cyan',level:'high',n:1}]`;
const riskCols = `[{accessorKey:'name',header:'Name'},{accessorKey:'level',header:'Level',cell:(c)=>c.getValue()==='high'?'High risk':'Low risk',meta:{searchText:(r)=>r.level==='high'?'High risk':'Low risk'}},{accessorKey:'n',header:'N',meta:{numeric:true}}]`;
await render(`h('div', {style:{width:800}}, h(A.DataTable, {columns:${riskCols}, data:${risk}, getRowId:(r)=>r.id, selectable:true, searchPlaceholder:'Search'}))`);
check("data table: each row checkbox names its row", same(await page.$$eval("tbody [role=checkbox]", (e) => e.map((b) => b.getAttribute("aria-label"))), ["Select row: Acme", "Select row: Borg", "Select row: Cyan"]));
await page.click("thead th:last-child button");
check("data table: numbers sort ascending first, like text", same(await texts("tbody tr td:nth-child(2)"), ["Cyan", "Acme", "Borg"]));
await page.fill("input[type=search]", "High risk");
await page.waitForTimeout(100);
check("data table: search matches the text the cell shows", same(await texts("tbody tr td:nth-child(2)"), ["Cyan", "Acme"]), (await texts("tbody tr td:nth-child(2)")).join(" "));

/* ---- 13. Small things: toast action, empty chart, inline command ---- */
await render(`h('div', null, h(A.Toaster, null), h(A.Chart, {type:'bar', data:[], xKey:'q', series:[{key:'v',label:'Value'}], summary:'Nothing yet'}), h(A.Command, {groups:[{label:'Go', items:[{value:'a', label:'Alpha', onClick(){}}]}]}))`);
check("chart: says when there is no data", (await page.locator("figure").innerText()).includes("No data."));
check("command: no Esc hint when it is not in a dialog", !(await page.locator("#root").innerText()).includes("Esc"));
await page.evaluate(() => window.Advisense.toast.add({ title: "Deleted", actionProps: { children: "Undo", onClick: () => window.__log.push(["undo"]) } }));
await page.waitForTimeout(200);
await page.click("[data-adv-toast] button:text-is('Undo')");
await page.waitForTimeout(400);
check("toast: taking its action runs it and closes the toast", same(await log(), [["undo"]]) && (await page.locator("[data-adv-toast]").count()) === 0);

/* ---- Charts on one page keep to themselves ---- */
const stack = (rows, more = "") => `h(A.Chart, {type:'bar', stacked:true, xKey:'d', series:[{key:'a',label:'A'},{key:'b',label:'B'}], summary:'S', data:${JSON.stringify(rows.map(([a, b], i) => ({ d: `D${i}`, a, b })))}${more}})`;
await render(`h('div', {style:{width:800}}, ${stack([[1, 1], [9, 1], [1, 1], [1, 1]])}, ${stack([[1, 1], [2, 3], [30, 20], [5, 5], [40, 10], [8, 8], [2, 2]])}, ${stack([[4, 4], [5, 5]], ", horizontal:true")})`);
const stacks = await page.evaluate(() => {
  const ids = [...document.querySelectorAll("figure svg [id]")].map((e) => e.id);
  // The rounded corners of a stack are a clip path: a bar outside the one it names is cut off or gone.
  const bars = [...document.querySelectorAll(".recharts-bar-rectangle path")].map((bar) => {
    const by = bar.closest("[clip-path*=stack]")?.getAttribute("clip-path");
    const b = bar.getBBox(), c = by && document.getElementById(by.slice(5, -1))?.firstElementChild.getBBox();
    return c && b.x >= c.x - 1 && b.y >= c.y - 1 && b.x + b.width <= c.x + c.width + 1 && b.y + b.height <= c.y + c.height + 1;
  });
  return { bars: bars.length, hidden: bars.filter((ok) => !ok).length, twice: ids.length - new Set(ids).size };
});
check("chart: stacked charts on one page don't hide each other's bars", byLook(same(stacks, { bars: 26, hidden: 0, twice: 0 }), stacks.twice === 0), JSON.stringify(stacks));

/* ---- A bar that leads somewhere, or filters ---- */
const ranking = (more, wide = 800) => `h(A.AdvisenseProvider, {link: React.forwardRef((p, ref) => h('a', {...p, ref, 'data-router': ''}))}, h('div', {style:{width:${wide}}}, h(A.Chart, {type:'bar', xKey:'rule', series:[{key:'n', label:'Alerts'}], summary:'Alerts by rule', data:[{rule:'Sign-in', n:42}, {rule:'Download', n:31}, {rule:'Role', n:0}], ${more}})))`;
await render(ranking("getRowHref:(row) => row.n ? '#/alerts/' + row.rule : undefined"));
const barLinks = await page.$$eval("figure a", (els) => els.map((e) => [e.getAttribute("href"), e.getAttribute("aria-label"), e.hasAttribute("data-router"), !!e.closest("[role=img]")]));
check("chart: a bar is a link with its name and value, through the app's router, outside the image", same(barLinks, [["#/alerts/Sign-in", "Sign-in, Alerts 42", true, false], ["#/alerts/Download", "Download, Alerts 31", true, false]]), JSON.stringify(barLinks));
const underBar = await page.evaluate(() => [...document.querySelectorAll(".recharts-bar-rectangle path")].map((bar) => { const b = bar.getBoundingClientRect(); return b.height > 0 && document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)?.getAttribute("href"); }));
check("chart: the link lies over its own bar", same(underBar.filter(Boolean), ["#/alerts/Sign-in", "#/alerts/Download"]), JSON.stringify(underBar));
await page.locator("figure a").first().hover();
await page.waitForTimeout(100);
check("chart: the tooltip still shows over a link", (await page.locator(".recharts-tooltip-wrapper").innerText()).includes("42"));
await render(ranking("onValueChange:log"));
await page.getByRole("button", { name: "Download, Alerts 31" }).focus();
await page.keyboard.press("Enter");
check("chart: a bar can be pressed from the keyboard and says so", same(await log(), [["Download"]]) && (await page.getByRole("button", { name: /^Download/ }).getAttribute("aria-pressed")) === "true");
await page.getByRole("button", { name: /^Download/ }).click();
check("chart: pressing it again lets go", same(await log(), [[null]]) && (await page.locator("figure [aria-pressed=true]").count()) === 0);
await render(ranking("onValueChange:log, value:'Role'"));
await page.getByRole("button", { name: /^Sign-in/ }).click();
check("chart: an app can decide which bar is pressed", same(await log(), [["Sign-in"]]) && (await page.locator("figure [aria-pressed=true]").getAttribute("aria-label")) === "Role, Alerts 0");
await render(ranking("type:'line', onValueChange:log"));
check("chart: without bars there is nothing to press", (await page.locator("figure button").count()) === 0);
await touch.render(ranking("onValueChange:log", 120));
const reach = await touch.page.$$eval("figure button", (els) => els.map((e) => { const b = e.getBoundingClientRect(); return Math.min(b.width, b.height); }));
check("chart: a finger has 48px for each bar", reach.length === 3 && reach.every((n) => n >= 48), reach.join());

/* ---- 14. Touch targets: small controls get a 44px hit area on touch screens ---- */
await touch.render(`h('div', {style:{padding:40, display:'flex', flexDirection:'column', gap:40, alignItems:'flex-start'}},
  h(A.Tag, {onRemove(){}}, 'Risk'), h(A.Toggle, null, 'Archived'),
  h(A.ToggleGroup, {defaultValue:['a']}, h(A.ToggleGroupItem, {value:'a'}, 'List'), h(A.ToggleGroupItem, {value:'b'}, 'Grid')),
  h(A.Breadcrumb, {items:[{label:'Home', href:'/'}, {label:'Here'}]}),
  h(A.Collapsible, null, h(A.CollapsibleTrigger, null, 'Details'), h(A.CollapsibleContent, null, 'More')),
  h(A.Menubar, null, h(A.DropdownMenu, null, h(A.MenubarTrigger, null, "File"))),
  h('div', {style:{width:300}}, h(A.Slider, {label:'Amount', defaultValue:20})))`);
const hit = await touch.page.evaluate(() => {
  const out = {};
  const targets = { "tag remove": "span > button[aria-label^=Remove]", toggle: "button[aria-pressed]:not([data-value])", segment: "[role=group] button", breadcrumb: "nav a", collapsible: "button[aria-expanded]:not([role=menuitem])", menubar: "[role=menubar] [role=menuitem]" };
  for (const [name, sel] of Object.entries(targets)) {
    const el = document.querySelector(sel);
    if (!el) { out[name] = "missing"; continue; }
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    // The hit area reaches 22px above and below the centre when both points still land on the control.
    out[name] = [document.elementFromPoint(x, y - 21), document.elementFromPoint(x, y + 21)].every((e) => e && (e === el || el.contains(e)));
  }
  const control = document.querySelector("div[class*='touch-none']");
  out.slider = control.getBoundingClientRect().height >= 44;
  return out;
});
for (const [name, ok] of Object.entries(hit)) check(`touch target: ${name}`, ok === true, String(ok));

/* ---- 15. The theme follows the device; an attribute pins it ---- */
const ink = (p, sel = "#probe") => p.$eval(sel, (e) => getComputedStyle(e).getPropertyValue("--adv-surface").trim());
const dark = await harness(browser, { colorScheme: "dark" });
await dark.render(`h('div', null, h('div', {id:'probe'}, h(A.Button, null, 'Save')), h('div', {id:'pinned', 'data-adv-theme':'light'}, 'x'), h(A.Footer, {links:[]}))`);
await render(`h('div', null, h('div', {id:'probe'}, h(A.Button, null, 'Save')), h('div', {id:'pinned', 'data-adv-theme':'dark'}, 'x'))`);
const [lightSurface, darkSurface] = [await ink(page), await ink(dark.page)];
check("theme: a dark device gets the dark tokens with no attribute set", lightSurface !== darkSurface && darkSurface === await ink(page, "#pinned"), `${lightSurface} / ${darkSurface}`);
check("theme: data-adv-theme=light pins light on a dark device", (await ink(dark.page, "#pinned")) === lightSurface);
check("theme: the browser's own parts follow the device", (await dark.page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)) === "light dark");

/* ---- 16. Scrollbars are ours wherever something scrolls ---- */
await render(`h(A.AppShell, {title:'App', navigation:${nav}}, h(A.SplitView, {list: h(A.List, null, h(A.ListItem, {title:'Row'})), detail: h(A.Textarea, {'aria-label':'Note'}), onBack:()=>{}}), h(A.Table, {columns:[{key:'a', header:'A'}], data:[{a:1}], getRowId:(r)=>String(r.a)}))`);
const bars = await page.evaluate(() => {
  const scrollers = [document.documentElement, ...document.querySelectorAll("[class*='adv:']")].filter((e) => e === document.documentElement || /auto|scroll/.test(getComputedStyle(e).overflowX + getComputedStyle(e).overflowY));
  const muted = getComputedStyle(document.documentElement).getPropertyValue("--adv-scrollbar").trim();
  const probe = document.body.appendChild(document.createElement("i")); probe.style.color = muted;
  const colour = getComputedStyle(probe).color; probe.remove();
  return { n: scrollers.length, bad: scrollers.filter((e) => { const c = getComputedStyle(e); return c.scrollbarWidth === "auto" || !c.scrollbarColor.startsWith(colour); }).map((e) => e.tagName + "." + String(e.className).slice(0, 60)) };
});
check("scrollbars: scrolling parts found", bars.n >= 4, String(bars.n));
check("scrollbars: none is left in the browser's default look", bars.bad.length === 0, bars.bad.join(" | "));
/* A scroller with a bar of its own has no second one from the browser. A strict security policy blocks style elements that
   scripts add, Base UI's for this bar among them, so nothing may rest on one. */
const visible = await launch([], { ignoreDefaultArgs: ["--hide-scrollbars"] });
for (const policy of ["", "style-src 'self' file:; script-src 'self' file: 'unsafe-eval'"]) {
  const { page, render } = await harness(visible);
  if (policy) {
    writePage("policy.html", readFileSync(`${root}/dist/test/behaviour.html`, "utf8").replace("<head>", `<head><meta http-equiv="Content-Security-Policy" content="${policy}">`).replace(' style="margin:0"', ""));
    await page.addInitScript(() => { window.__blocked = []; document.addEventListener("securitypolicyviolation", (e) => window.__blocked.push(`${e.violatedDirective} ${e.target?.textContent?.slice(0, 60) ?? ""}`)); });
    await page.goto(fileUrl("dist/test/policy.html"));
  }
  const under = policy ? " under a strict security policy" : "";
  await render(`h(A.Dialog, {open:true}, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'Log')), h(A.ScrollArea, {maxHeight:100, id:'long'}, h('div', {style:{height:400}}, 'x')), h(A.ScrollArea, {maxHeight:100, id:'short'}, 'x')))`);
  const strips = await page.evaluate(() => ["long", "short"].map((id) => { const v = document.querySelector(`#${id} > [class*="overscroll"]`); return [v.offsetWidth - v.clientWidth, v.offsetHeight - v.clientHeight]; }).flat().join());
  check(`scrollbars: a ScrollArea in a dialog shows none of the browser's${under}`, strips === "0,0,0,0", strips);
  if (!policy) continue;
  await render(`h('div', null, h(A.Chart, {type:'bar', summary:'S', data:[{x:'a', y:1}], xKey:'x', series:[{key:'y', label:'Y'}]}), h(A.Calendar), h(A.Slider, {'aria-label':'S', defaultValue:20}), h(A.Sparkline, {values:[1,2,3], summary:'S'}),
    h(A.Select, {items:[{value:'a', label:'A'}], defaultValue:'a'}, h(A.SelectTrigger, {'aria-label':'Pick'}, h(A.SelectValue)), h(A.SelectContent, null, h(A.SelectItem, {value:'a'}, 'A'))))`);
  await page.getByRole("combobox", { name: "Pick" }).click();
  await page.waitForTimeout(200);
  const blocked = [...new Set(await page.evaluate(() => window.__blocked))];
  check("security policy: a strict one blocks nothing but Base UI's rule for the scrollbar", blocked.length === 1 && blocked[0].includes("base-ui-disable-scrollbar"), blocked.join(" | "));
}
/* Wherever something scrolls, the bar is ours: 8px wide and without the arrows that Chromium adds on Windows and Linux. */
{
  const { page, render } = await harness(visible, { viewport: { width: 1000, height: 500 } });
  /** The room each scroller gives to its bars, beside its borders: 8 is ours, 0 is none. */
  const strips = () => page.evaluate(() => [document.documentElement, ...document.querySelectorAll("body *")].flatMap((e) => {
    const c = getComputedStyle(e), sides = [[c.overflowY, e === document.documentElement ? innerWidth - e.clientWidth : e.offsetWidth - e.clientWidth - parseFloat(c.borderLeftWidth) - parseFloat(c.borderRightWidth)], [c.overflowX, e === document.documentElement ? innerHeight - e.clientHeight : e.offsetHeight - e.clientHeight - parseFloat(c.borderTopWidth) - parseFloat(c.borderBottomWidth)]];
    return sides.filter(([flow, room]) => room > 0 && (e === document.documentElement || /auto|scroll/.test(flow))).map(([, room]) => ({ name: e.tagName.toLowerCase(), room: Math.round(room) }));
  }));
  const lines = "Array.from({length:30}, (_, i) => h(A.Text, {key:i}, 'Line'))", rows = "Array.from({length:30}, (_, i) => h(A.ListItem, {key:i, title:'Row ' + i}))";
  const items = "Array.from({length:40}, (_, i) => ({value:'v' + i, label:'Choice ' + i}))";
  for (const [name, code, open] of [
    ["the page", `h(A.Page, {title:'P'}, ${lines})`],
    ["both panes of a SplitView", `h(A.AppShell, {title:'App', navigation:${nav}}, h(A.SplitView, {listLabel:'L', list: h(A.List, {label:'L'}, ${rows}), detail: h(A.Page, null, ${lines}), onBack(){}}))`],
    ["a long dialog", `h(A.Dialog, {open:true}, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'T')), h(A.DialogBody, null, ${lines})))`],
    ["a sheet", `h(A.Sheet, {open:true}, h(A.SheetContent, null, h(A.DialogHeader, null, h(A.SheetTitle, null, 'T')), h(A.DialogBody, null, ${lines})))`],
    ["a wide table", `h(A.Page, null, h('div', {style:{width:600}}, h(A.Table, {variant:'data', getRowId:(r) => r.a, data:[{a:'x'}], columns:Array.from({length:19}, (_, i) => ({key:i ? 'c' + i : 'a', header:'Column ' + i}))})))`],
    ["a text area", `h(A.Page, null, h(A.Textarea, {'aria-label':'T', rows:2, defaultValue:'line\\n'.repeat(60)}))`],
    ["a menu", `h(A.Page, null, h(A.DropdownMenu, {defaultOpen:true}, h(A.DropdownMenuTrigger, null, 'Open'), h(A.DropdownMenuContent, null, Array.from({length:40}, (_, i) => h(A.DropdownMenuItem, {key:i}, 'Choice ' + i)))))`],
    ["a select", `h(A.Page, null, h(A.Select, {items:${items}}, h(A.SelectTrigger, {'aria-label':'Pick'}), h(A.SelectContent, null, ${items}.map((o) => h(A.SelectItem, {key:o.value, value:o.value}, o.label)))))`, "Pick"],
    ["what an app scrolls itself", `h(A.Page, null, h('div', {style:{height:50, overflow:'auto'}}, h('div', {style:{height:400}})))`],
  ]) {
    await render(code);
    if (open) await page.getByRole("combobox", { name: open }).click();
    await page.waitForTimeout(150);
    const found = await strips();
    check(`scrollbars: ${name} has ours, without arrows`, found.length > 0 && found.every((s) => s.room === 8), JSON.stringify(found));
  }
}
await visible.close();
/* The strip beside the page, as it is painted: in a white frame a page without a track shows white there. */
const classic = await launch(["--disable-features=OverlayScrollbar,FluentOverlayScrollbar"], { ignoreDefaultArgs: ["--hide-scrollbars"] });
for (const [device, pin, ground] of [["dark", null, "dark"], ["light", "dark", "dark"], ["dark", "light", "light"], ["light", null, "light"]]) {
  const host = await (await classic.newContext({ colorScheme: device, viewport: { width: 400, height: 400 } })).newPage();
  await host.goto(fileUrl("dist/test/behaviour.html"));
  await host.evaluate(async (theme) => {
    document.body.innerHTML = `<iframe src="behaviour.html" style="position:fixed;inset:0;width:400px;height:400px;border:0;background:#fff"></iframe>`;
    const frame = document.querySelector("iframe");
    await new Promise((r) => { frame.onload = r; });
    if (theme) frame.contentDocument.documentElement.setAttribute("data-adv-theme", theme);
    frame.contentDocument.body.innerHTML = `<div style="height:3000px"></div>`;
  }, pin);
  await host.waitForTimeout(200);
  const png = (await host.screenshot({ clip: { x: 390, y: 300, width: 10, height: 60 } })).toString("base64");
  const seen = await host.evaluate(async (src) => {
    const img = new Image(); img.src = "data:image/png;base64," + src; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    return [...new Set(Array.from({ length: c.width }, (_, x) => [...g.getImageData(x, 30, 1, 1).data].slice(0, 3).join()))];
  }, png);
  check(`scrollbars: the page's bar lies on the page's ground (${device} device, ${pin ?? "not pinned"})`, seen.length === 1 && seen[0] === byLook({ dark: "14,17,20", light: "241,244,248" }, { dark: "0,0,0", light: "255,255,255" })[ground], seen.join(" | "));
}
await classic.close();

/* ---- 17. A navigation drawer does not outlive the menu button ---- */
const phone = await harness(browser, { viewport: { width: 390, height: 800 } });
const many = `[{items:[1,2,3,4,5,6,7].map((n) => ({label:'Item '+n, href:'/'+n, icon:'dashboard', current:n===1}))}]`;
await phone.render(`h(A.AppShell, {title:'App', navigation:${many}}, h(A.Page, {title:'Here'}))`);
await phone.page.getByRole("button", { name: "More" }).click();
await phone.page.waitForTimeout(200);
check("drawer: opens from the bottom bar", (await phone.page.locator("[role=dialog]").count()) === 1);
await phone.page.setViewportSize({ width: 1366, height: 800 });
await phone.page.waitForTimeout(400);
check("drawer: closes when the window grows past the bar that opened it", (await phone.page.locator("[role=dialog]").count()) === 0);

/* ---- 18. Narrow screens: the calendar and the code input fit 320px ---- */
const narrow = await harness(browser, { hasTouch: true, viewport: { width: 320, height: 640 } });
await narrow.render(`h('div', {style:{padding:16}}, h(A.DatePicker, {defaultValue:new Date(2026,0,5)}), h(A.InputOTP, {length:6, 'aria-label':'Code'}))`);
await narrow.page.locator("button").first().click();
await narrow.page.waitForTimeout(250);
const fit = await narrow.page.evaluate(() => ({
  scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  popup: document.querySelector("[role=dialog]")?.getBoundingClientRect().right,
  otp: Math.max(...[...document.querySelectorAll("input")].map((i) => i.getBoundingClientRect().right)),
}));
check("narrow: no sideways scroll at 320px with the calendar open", fit.scroll <= 0, String(fit.scroll));
check("narrow: the calendar ends inside the screen", fit.popup <= 320, String(fit.popup));
check("narrow: the code input ends inside the screen", fit.otp <= 304, String(fit.otp));

/* ---- 19. A dialog without a body keeps its text off the buttons ---- */
await render(`h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'Delete'), h(A.DialogDescription, null, 'This cannot be undone.')), h(A.DialogFooter, null, h(A.Button, null, 'Delete'))))`);
const gap = await page.evaluate(() => {
  const d = document.querySelector("[role=dialog]");
  const text = [...d.querySelectorAll("*")].find((e) => e.textContent === "This cannot be undone." && e.children.length === 0);
  const action = [...d.querySelectorAll("button")].find((e) => e.textContent.trim() === "Delete");
  return action.getBoundingClientRect().top - text.getBoundingClientRect().bottom;
});
check("dialog: at least 16px between the description and the buttons", gap >= 16, String(gap));

/* ---- 20. Where the navigation sits ---- */
const sides = { "323x792": "bottom", "360x640": "bottom", "375x667": "bottom", "440x956": "bottom", "440x760": "bottom", "320x400": "bottom", "599x1100": "bottom",
  "466x678": "side", "450x650": "side", "480x700": "side", "678x466": "side", "626x890": "side", "669x951": "side", "890x626": "side", "951x669": "side" };
await phone.render(`h(A.AppShell, {title:'App', navigation:${many}, primaryAction:{label:'New', icon:'add', href:'/new'}}, h(A.Page, {title:'Here'}))`);
for (const [size, want] of Object.entries(sides)) {
  const [width, height] = size.split("x").map(Number);
  await phone.page.setViewportSize({ width, height });
  await phone.page.waitForTimeout(80);
  const got = await phone.page.evaluate(() => ({
    navs: [...document.querySelectorAll("nav")].filter((n) => n.getClientRects().length).map((n) => { const r = n.getBoundingClientRect(); return r.width < r.height ? "side" : "bottom"; }),
    actions: [...document.querySelectorAll("a[href='/new']")].filter((n) => n.getClientRects().length).length,
  }));
  check(`navigation at ${size}: one, at the ${want}, with one primary action`, same(got, { navs: [want], actions: 1 }), JSON.stringify(got));
}

/* ---- 21. Composition: parts used inside and around each other ---- */
const fields = `Array.from({length:14}, (_, i) => h(A.Field, {key:i, label:'Q'+i}, h(A.Input)))`;
const inView = (p, sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return r.height > 0 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
for (const [name, root, content, title] of [["dialog", "Dialog", "DialogContent", "DialogTitle"], ["alert dialog", "AlertDialog", "AlertDialogContent", "AlertDialogTitle"], ["sheet", "Sheet", "SheetContent", "SheetTitle"]]) {
  await render(`h(A.${root}, {defaultOpen:true}, h(A.${content}, null, h(A.Form, null, h(A.DialogHeader, null, h(A.${title}, null, 'Edit')), h(A.DialogBody, null, h(A.Stack, null, ${fields})), h(A.DialogFooter, null, h(A.Button, {type:'submit', id:'save'}, 'Save')))))`);
  check(`form around a ${name}: Save stays in view`, await inView(page, "#save"));
  check(`form around a ${name}: the body scrolls`, await page.$eval("[data-adv-dialog-body]", (b) => b.scrollHeight > b.clientHeight + 50));
}

const rich = `[{accessorKey:'name', header:'Name', cell:()=>h(React.Fragment, null, h(A.Avatar, {name:'Anna L', size:'sm'}), h('span', {id:'who'}, 'Anna'), h(A.Tag, null, 'Lead'))}, {id:'act', header:'Actions', enableSorting:false, meta:{actions:true}, cell:()=>h(A.Button, {size:'sm', id:'act'}, 'Open')}]`;
await render(`h('div', {style:{width:360}}, h(A.DataTable, {columns:${rich}, data:[{name:'a'}]}))`);
const cell = await page.evaluate(() => {
  const box = (s) => document.querySelector(s).getBoundingClientRect();
  const td = box("td"), who = box("#who"), tag = [...document.querySelectorAll("td span")].find((e) => e.textContent === "Lead").getBoundingClientRect(), act = box("#act");
  return { who: who.left - td.left > td.width * 0.35, tag: tag.width < 80 && tag.left > who.left, act: Math.abs(act.right - td.right) < 2, header: document.querySelector("th:last-child").textContent };
});
check("table stacked: everything in a cell stays in the value column", cell.who && cell.tag, JSON.stringify(cell));
check("table stacked: row actions end at the right, with a named header", cell.act && cell.header === "Actions", JSON.stringify(cell));

for (const beside of [false, true]) for (const phoneSize of [false, true]) {
  const h1 = phoneSize ? await harness(browser, { hasTouch: true, viewport: { width: 390, height: 844 } }) : await harness(browser);
  /* The docs ask apps for an isolated root: everything in it is then below what is at the end of <body>. */
  await h1.page.addStyleTag({ content: "#root { isolation: isolate }" });
  await h1.render(`h(React.Fragment, null, h(A.AppShell, {title:'App', navigation:${nav}}, h(A.Page, {title:'x'}, h(A.Dialog, null, h(A.DialogTrigger, {id:'open'}, 'Open'), h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'Edit')), h(A.DialogBody, null, h(A.Input, {'aria-label':'n'}))))), ${beside ? "null" : "h(A.Toaster)"}), ${beside ? "h(A.Toaster)" : "null"})`);
  await h1.page.evaluate(() => { window.Advisense.toast.add({ title: "Could not save", timeout: 0, actionProps: { children: "Retry", id: "retry", onClick: () => window.__log.push("retry") } }); });
  await h1.page.waitForTimeout(700);
  const where = `toaster ${beside ? "beside" : "in"} the shell, ${phoneSize ? "phone" : "desktop"}`;
  if (phoneSize) check(`${where}: clear of the bottom bar`, await h1.page.evaluate(() => {
    const bar = [...document.querySelectorAll("nav")].find((n) => getComputedStyle(n).position === "fixed").getBoundingClientRect();
    return document.querySelector("[data-adv-toast]").getBoundingClientRect().bottom <= bar.top;
  }));
  await h1.page.click("#open");
  await h1.page.waitForTimeout(400);
  check(`${where}: above an open dialog`, await inView(h1.page, "#retry"));
  await h1.page.click("#retry", { timeout: 2000 }).catch(() => {});
  check(`${where}: its action works over a dialog, which stays open`, same(await h1.log(), ["retry"]) && (await h1.page.$$("[role=dialog]:not([data-adv-toast])")).length === 1);
  await h1.page.context().close();
}

const ground = (sel) => page.$eval(sel, (e) => getComputedStyle(e).backgroundColor);
for (const pin of [`'data-adv-theme':'dark'`, `className:'adv-dark'`]) {
  await render(`h('div', {${pin}}, h(A.DropdownMenu, {defaultOpen:true}, h(A.DropdownMenuTrigger, null, 'Menu'), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, 'Item'))))`);
  check(`theme: a menu keeps the theme pinned with ${pin}`, (await ground("[role=menu]")) === darkFloat, await ground("[role=menu]"));
}
await page.emulateMedia({ colorScheme: "dark" });
await render(`h(A.InfoPanel, {title:'Green', ground:'green'}, h(A.Popover, {defaultOpen:true}, h(A.PopoverTrigger, null, 'More'), h(A.PopoverContent, null, 'Text')))`);
check("theme: a popup opened from an accent ground follows the page", (await ground("[role=dialog]")) === darkFloat, await ground("[role=dialog]"));
await page.emulateMedia({ colorScheme: "light" });

await render(`h(A.ButtonGroup, {label:'g'}, h(A.Button, null, 'A'), h(A.Popover, {defaultOpen:true}, h(A.PopoverTrigger, {render:h(A.Button, {id:'last'}, 'B')}), h(A.PopoverContent, null, h('b', null, 'x'), h(A.Button, {id:'inner'}, 'C'))))`);
check("button group: its shape stays out of a popover", (await px("#inner", "borderTopLeftRadius")) !== "0px" && (await px("#inner", "marginLeft")) === "0px");
check("button group: the last button keeps its round end", (await px("#last", "borderTopRightRadius")) !== "0px" && (await px("#last", "borderTopLeftRadius")) === "0px");

const triggers = { Button: ["null, 'T'", true], Link: ["{href:'#'}, 'T'"], Toggle: ["null, 'T'", true], Tag: ["null, 'T'"], Status: ["{level:'high'}"], Stat: ["{label:'L', value:'1'}"], Card: ["{title:'T'}"], Tile: ["{icon:'add', title:'T'}", true], ListItem: ["{title:'T'}", true], Avatar: ["{name:'Anna L'}"] };
for (const [name, [args, native]] of Object.entries(triggers)) {
  await render(`h('div', {style:{padding:'200px 0 0 300px', width:300}}, h(A.Popover, null, h(A.PopoverTrigger, {nativeButton:${!!native}, render:h(A.${name}, ${args})}), h(A.PopoverContent, {align:'start'}, h('span', {id:'pop'}, 'x'))))`);
  const t = page.locator("[aria-expanded]").first();
  if (!(await t.count())) { check(`${name} as a trigger: announced`, false); continue; }
  await t.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const near = await page.evaluate(() => {
    const p = document.querySelector("#pop")?.closest("[role=dialog]")?.getBoundingClientRect(), r = document.querySelector("[aria-expanded=true]")?.getBoundingClientRect();
    return p && r ? [Math.round(p.left - r.left), Math.round(p.top - r.bottom)] : null;
  });
  check(`${name} as a trigger: opens by keyboard, beside itself, and says so`, near && Math.abs(near[0]) <= 2 && Math.abs(near[1] - 8) <= 2, JSON.stringify(near));
}

await render(`h(A.Collapsible, null, h(A.CollapsibleTrigger, {render:h('button', {id:'mine', className:'mine', style:{color:'red'}})}, 'x'))`);
check("lock: a CollapsibleTrigger's render element carries no class or style", await page.$eval("#mine", (e) => !e.className && !e.getAttribute("style")));

/* ---- 22. Layout parts: Section, Toolbar, Columns, list rows with controls, SplitView in any place ---- */
const box = (p, sel) => p.$eval(sel, (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; });
await render(`h(A.Page, {title:'P'}, h(A.Section, {id:'s', title:'Members', actions:h(A.Button, {id:'invite', size:'sm'}, 'Invite')},
  h(A.List, null, h(A.ListItem, {title:'Plain'}), h(A.ListItem, {title:'Open me', onClick:()=>log('row'), actions:h(A.Button, {id:'remove', size:'sm', onClick:()=>log('remove')}, 'Remove')}), h(A.ListItem, {title:'Link', href:'#x'}))))`);
check("section: its title is a level 2 heading", (await page.getByRole("heading", { name: "Members", level: 2 }).count()) === 1);
check("section: its actions are at the end of the heading row", (await box(page, "#invite")).right > (await box(page, "#s")).right - 30);
const textX = await page.evaluate(() => ["Members", "Plain", "Open me", "Link"].map((t) => { const e = [...document.querySelectorAll("#s *")].find((n) => !n.children.length && n.textContent === t); return Math.round(e.getBoundingClientRect().x); }));
check("section: rows line up with the title", new Set(textX).size === 1, textX.join());
check("list: a row without a target is not a button", (await page.getByRole("button", { name: "Plain" }).count()) === 0);
await page.click("#remove");
check("list: a row's control is a target of its own", same(await log(), [["remove"]]));
await page.getByRole("button", { name: "Open me" }).click();
check("list: and the row still is one", same(await log(), [["row"]]));
check("list: no control inside a control", (await page.locator("a button, button button, button a").count()) === 0);
/* ---- 23. A part keeps its shape wherever it is put (architecture review of 0.14.0) ---- */
/** The left edge of the text of the elements that have exactly this text, one per name. */
const textLeft = (p, names) => p.evaluate((all) => all.map((t) => { const n = [...document.querySelectorAll("body *")].find((e) => !e.children.length && e.textContent === t); const r = document.createRange(); r.selectNodeContents(n); return Math.round(r.getBoundingClientRect().left); }), names);
const rowsCode = `h(A.List, null, h(A.ListItem, {title:'Row A', href:'#a'}), h(A.ListItem, {title:'Row B'}))`;
const places = {
  "a page": `h(A.Page, {title:'Title'}, ${rowsCode})`,
  "a stack": `h(A.Page, {title:'Title'}, h(A.Stack, null, ${rowsCode}))`,
  "a tab panel": `h(A.Page, {title:'Title'}, h(A.Tabs, {defaultValue:'a'}, h(A.TabsList, null, h(A.TabsTrigger, {value:'a'}, 'One')), h(A.TabsContent, {value:'a'}, ${rowsCode})))`,
  "a dialog": `h(A.Section, {title:'S'}, h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'Title')), h(A.DialogBody, null, ${rowsCode}))))`,
};
for (const width of [390, 1280]) {
  await page.setViewportSize({ width, height: 800 });
  for (const [name, code] of Object.entries(places)) {
    await render(code);
    const x = await textLeft(page, ["Title", "Row A", "Row B"]);
    check(`list: rows line up with the title in ${name} at ${width}px`, new Set(x).size === 1, x.join());
    check(`list: nothing scrolls sideways in ${name} at ${width}px`, await page.evaluate(() => [document.documentElement, ...document.querySelectorAll("[data-adv-dialog-body]")].every((e) => e.scrollWidth <= e.clientWidth)));
  }
}
await render(`h(A.Page, {title:'P'}, h(A.Section, {title:'Messages'}, h(A.SplitView, {listLabel:'Inbox', list:${rowsCode}, detail:h(A.Page, {title:'Detail', titleAs:'h2'}, 'Text'), onBack(){}})))`);
check("split view: in a section its rows stay inside the pane", await page.$eval("section[aria-label=Inbox]", (e) => e.scrollWidth <= e.clientWidth && e.querySelector("a").getBoundingClientRect().left >= e.getBoundingClientRect().left));

const small = { Button: "h(A.Button, {id:'x'}, 'Go')", Spinner: "h('span', {id:'x', style:{display:'contents'}}, h(A.Spinner))", Tag: "h(A.Tag, {id:'x'}, 'New')", Status: "h(A.Status, {id:'x', tone:'success'}, 'Done')", Toggle: "h(A.Toggle, {id:'x'}, 'Mine')", Link: "h(A.Link, {id:'x', variant:'arrow', href:'#'}, 'More')",
  Checkbox: "h('div', {id:'x', style:{display:'contents'}}, h(A.Checkbox, {label:'Agree'}))", CollapsibleTrigger: "h(A.Collapsible, {render:h('div')}, h(A.Stack, null, h(A.CollapsibleTrigger, {id:'x'}, 'More')))", InputOTP: "h('div', {id:'x', style:{display:'contents'}}, h(A.InputOTP, {length:6, 'aria-label':'Code'}))" };
for (const [name, code] of Object.entries(small)) {
  await render(`h(A.Stack, null, ${code})`);
  const w = await page.$eval("#x", (e) => { const t = getComputedStyle(e).display === "contents" ? e.firstElementChild : e; return t.offsetWidth; });
  check(`${name}: as wide as its content in a column`, w > 0 && w < 500, String(w));
}
await render(`h('div', {style:{width:300}}, h(A.Page, {title:'T'}, h(A.ActionBar, null, h(A.Button, {id:'x'}, 'Save'))))`);
check("action bar: its button still fills it in a narrow slot", (await box(page, "#x")).w > 250, String((await box(page, "#x")).w));

const wide = { Section: "h(A.Section, {title:'S'}, 'Text')", Toolbar: "h(A.Toolbar, {label:'T', search:h(A.Input, {'aria-label':'S'})})", Tile: "h(A.Tile, {icon:'home', title:'T', href:'#'})", Columns: "h(A.Columns, {side:'Side'}, 'Main')", Grid: "h(A.Grid, null, h(A.Card, {title:'C'}))",
  SplitView: "h(A.SplitView, {listLabel:'L', list:'List', placeholder:'None'})", Progress: "h(A.Progress, {label:'P', value:40})", Meter: "h(A.Meter, {label:'P', value:40})", DataTable: "h(A.DataTable, {columns:[{accessorKey:'a', header:'A'}], data:[{a:'1'}], getRowId:(r)=>r.a, searchPlaceholder:'Find'})" };
for (const [name, code] of Object.entries(wide)) {
  await render(`h('div', {style:{width:900}}, h(A.Stack, {direction:'row', id:'row'}, ${code}, h(A.Button, null, 'Next')))`);
  const w = await page.$eval("#row > *", (e) => Math.round(e.getBoundingClientRect().width));
  check(`${name}: has room in a row`, w >= 600 && w <= 900, String(w));
}

const two = `h(A.Section, {id:'one', title:'One'}, 'a'), h(A.Section, {id:'two', title:'Two'}, 'b')`;
for (const [name, code, gap] of [
  ["tab panel", `h(A.Page, {title:'P'}, h(A.Tabs, {defaultValue:'a'}, h(A.TabsList, null, h(A.TabsTrigger, {value:'a'}, 'One')), h(A.TabsContent, {value:'a'}, ${two})))`, byLook(24, 40)],
  ["accordion", `h(A.Accordion, {defaultValue:['a']}, h(A.AccordionItem, {value:'a'}, h(A.AccordionTrigger, null, 'T'), h(A.AccordionContent, null, ${two})))`, byLook(14, 20)],
  ["dialog", `h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'D')), h(A.DialogBody, null, h(React.Fragment, null, ${two}))))`, byLook(14, 20)],
]) {
  await render(code);
  const [a, b] = [await box(page, "#one"), await box(page, "#two")];
  check(`${name}: blocks are spaced`, Math.round(b.y - a.bottom) === gap, String(b.y - a.bottom));
}
await render(`h(A.Accordion, {defaultValue:['a']}, h(A.AccordionItem, {value:'a'}, h(A.AccordionTrigger, null, 'T'), h(A.AccordionContent, null, 'Read ', h(A.Link, {id:'x', variant:'inline', href:'#'}, 'this'), ' first.')))`);
check("accordion: running text with a link stays one paragraph", (await page.$eval("#x", (e) => getComputedStyle(e.parentElement).display)) === "block");

const people = `{columns:[{accessorKey:'n', header:'Name'}], data:[{n:'Ann'},{n:'Bo'}], getRowId:(r)=>r.n, caption:'People', searchPlaceholder:'Find', selectable:true, filters:h(A.Select, {items:{all:'All'}, defaultValue:'all'}, h(A.SelectTrigger, {'aria-label':'Role'})), actions:h(A.Button, {id:'export'}, 'Export'), selectionActions:(ids)=>h(A.Button, {id:'remove', onClick:()=>log(ids)}, 'Remove')}`;
await render(`h('div', {style:{width:1000}}, h(A.DataTable, ${people}))`);
check("data table: search, filters and actions share one toolbar", await page.evaluate(() => { const bar = document.querySelector("[role=group][aria-label=People]"); return !!bar && ["input[type=search]", "[aria-label=Role]", "#export"].every((s) => bar.querySelector(s)); }));
await page.getByRole("checkbox", { name: /Bo/ }).click();
await page.click("#remove");
check("data table: actions on the selection take over and get the ids", same(await log(), [[["Bo"]]]) && (await page.locator("#export").count()) === 0);

await render(`h(function Late(){ const [on, set] = React.useState(false); window.__on = () => set(true); return h(A.AppShell, {title:'App', navigation:${nav}, header:on ? h('div', {id:'head', style:{height:132}}, 'Header') : undefined}, 'Text'); })`);
await page.evaluate(() => window.__on()); await page.waitForTimeout(150);
check("shell: a header that appears later is measured", await page.evaluate(() => getComputedStyle(document.querySelector("[data-adv-shell]")).getPropertyValue("--adv-shell-top").includes("132")), await page.evaluate(() => getComputedStyle(document.querySelector("[data-adv-shell]")).getPropertyValue("--adv-shell-top")));
await render(`h('div', {style:{width:400}}, h(function Late(){ const [n, set] = React.useState(1); window.__on = () => set(20); return h(A.Tabs, {defaultValue:'0'}, h(A.TabsList, null, Array.from({length:n}, (_, i) => h(A.TabsTrigger, {key:i, value:String(i)}, 'Tab number ' + i)))); }))`);
await page.evaluate(() => window.__on()); await page.waitForTimeout(150);
check("tabs: a row that starts to overflow later gets its fade", (await page.$eval("[role=tablist]", (e) => getComputedStyle(e.parentElement).maskImage)) !== "none");

const plain = (sort) => `h('div', {style:{width:360}}, h(A.TableRoot, {variant:'data'}, h(A.TableHeader, null, h(A.TableRow, {header:true, id:'head'}, h(A.TableHead, null, ${sort ? "h(A.TableSortButton, {onClick(){}}, 'Name')" : "'Name'"}))), h(A.TableBody, null, h(A.TableRow, null, h(A.TableCell, {label:'Name'}, 'Ann')))))`;
await render(plain(false));
check("table: stacked, a header row with nothing to press is not shown", (await box(page, "#head")).h <= 1);
await render(plain(true));
check("table: stacked, sort buttons are", (await box(page, "#head")).h > 20);
await render(`h(A.Page, {title:'Report', breadcrumb:[{label:'Clients', href:'#c'}, {label:'Report'}]})`);
check("page: the breadcrumb is above the title", (await box(page, "nav[aria-label=Breadcrumb]")).bottom <= (await box(page, "h1")).y);
await render(`h(A.Popover, {defaultOpen:true}, h(A.PopoverTrigger, null, 'o'), h(A.PopoverContent, null, h(A.PopoverTitle, null, 'Pop'))) `);
check("popover: its title has the overlay title style", await page.getByRole("heading", { name: "Pop" }).evaluate((e) => getComputedStyle(e).fontWeight) === byLook("700", "400"));

const bar = (width) => render(`h('div', {style:{width:${width}}}, h(A.Toolbar, {label:'Filter', search:h(A.Input, {'aria-label':'Search'}), actions:h(A.Button, null, 'Export')},
  h(A.Input, {'aria-label':'One'}), h(A.Input, {'aria-label':'Two'})))`);
const tops = () => page.evaluate(() => [...document.querySelectorAll("#root input, #root button")].map((e) => Math.round(e.getBoundingClientRect().y)));
await bar(640);
check("toolbar: one line when there is room", new Set(await tops()).size === 1, (await tops()).join());
await bar(340);
{ const [s, a, b, e] = await tops(); check("toolbar: narrow, the search takes a line and the filters share one", s < a && a === b && b < e, [s, a, b, e].join()); }

const columnsAt = (width) => render(`h('div', {style:{width:${width}}}, h(A.Columns, {side:h('div', {id:'side'}, 'side')}, h('div', {id:'main'}, 'main')))`);
await columnsAt(900);
{ const [m, s] = [await box(page, "#main"), await box(page, "#side")]; check("columns: side by side, the side 320px", m.y === s.y && s.w === 320 && s.x > m.right, JSON.stringify([m, s])); }
await columnsAt(800);
{ const [m, s] = [await box(page, "#main"), await box(page, "#side")]; check("columns: the side goes below when there is no room", s.y >= m.bottom && s.w === 800, JSON.stringify([m, s])); }

const split = `h(A.SplitView, {listLabel:'Messages', onBack(){}, list:h(A.List, null, Array.from({length:40}, (_, i) => h(A.ListItem, {key:i, title:'Row '+i, href:'#'+i}))), detail:h(A.Page, {title:'Detail', titleAs:'h2'}, 'text')})`;
/* ---- 24. A side column that comes first, and Entry ---- */
const sided = (width) => `h('div', {style:{width:${width}}}, h(A.Form, {onFormSubmit:(v)=>log(v)}, h(A.Columns, {sidePosition:'start', sideLabel:'Filters', sideNote:'2 chosen', side:h(A.Field, {label:'Area', name:'area'}, h(A.Input, {id:'area', required:true}))}, h('p', {id:'main'}, 'Results'), h(A.Button, {id:'go', type:'submit'}, 'Go'))))`;
await render(sided(1000));
{ const [s, m] = [await box(page, "#area"), await box(page, "#main")]; check("columns: a side at the start stands before the main column", s.right < m.x && (await page.getByRole("button", { name: /Filters/ }).count()) === 0, JSON.stringify([s, m])); }
await page.fill("#area", "AML");
await page.$eval("#root > div", (e) => { e.style.width = "500px"; });
await page.waitForTimeout(100);
const filters = page.getByRole("button", { name: /Filters/ });
check("columns: when narrow it folds above the main column", !(await page.isVisible("#area")) && (await filters.getAttribute("aria-expanded")) === "false" && (await filters.boundingBox()).y < (await box(page, "#main")).y);
await filters.click();
check("columns: it unfolds in place and keeps what was typed", (await page.isVisible("#area")) && (await page.inputValue("#area")) === "AML" && (await box(page, "#area")).bottom < (await box(page, "#main")).y);
await render(sided(500));
await page.click("#go");
await page.waitForTimeout(250);
check("form: a failed submit unfolds the side column with the field at fault", (await page.isVisible("#area")) && (await page.evaluate(() => document.activeElement?.id)) === "area" && same(await log(), []));
await render(`h('div', {style:{width:300}}, h(A.Entry, {id:'e', leading:h(A.Avatar, {id:'a', name:'Anna Lindqvist'}), title:'Anna Lindqvist', meta:'15:02', actions:h(A.Button, {id:'m', size:'sm', variant:'ghost', icon:'more_vert', 'aria-label':'Actions'})}, h('span', {id:'t'}, 'Root cause is the certificate that expired on the gateway of the vendor.')))`);
check("entry: the text stays beside the picture when narrow", (await box(page, "#t")).x >= (await box(page, "#a")).right + 16 && (await box(page, "#e")).right <= 300);
check("entry: it is named by its title", (await page.getByRole("article", { name: "Anna Lindqvist" }).count()) === 1);

const scrolls = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const list = "section[aria-label=Messages]";
const listBottom = async () => Math.round((await box(page, list)).bottom);
await render(`h(A.AppShell, {title:'App', navigation:${nav}}, ${split})`);
check("split view: in the shell it fills the window", (await scrolls()) === 0 && (await listBottom()) === 800, `${await scrolls()} ${await listBottom()}`);
await render(`h(function Demo(){ const [on, set] = React.useState(true); return h(A.AppShell, {title:'App', navigation:${nav}}, on && h(A.Alert, {title:'Late', onDismiss:()=>set(false)}, 'Text'), ${split}); })`);
check("split view: under a banner only the panes scroll", (await scrolls()) === 0 && (await listBottom()) === 800, `${await scrolls()} ${await listBottom()}`);
await page.$eval(list, (e) => { e.scrollTop = 500; });
await page.getByRole("button", { name: "Dismiss" }).click();
await page.waitForTimeout(200);
check("split view: takes the room when the banner goes, and keeps its place", (await scrolls()) === 0 && (await listBottom()) === 800 && (await page.$eval(list, (e) => e.scrollTop)) === 500, `${await scrolls()} ${await listBottom()}`);
await render(`h(A.AppShell, {title:'App', navigation:${nav}}, h(A.Page, {title:'Inbox'}, h(A.Tabs, {defaultValue:'a'}, h(A.TabsList, {'aria-label':'Box'}, h(A.TabsTrigger, {value:'a'}, 'Open')), h(A.TabsContent, {value:'a'}, ${split}))))`);
check("split view: in a page, under tabs, only the panes scroll", (await scrolls()) === 0, String(await scrolls()));
check("split view: its rows line up with the page title", await page.evaluate(() => document.querySelector("h1").getBoundingClientRect().x === [...document.querySelectorAll("li span")].find((e) => e.textContent === "Row 0" && !e.children.length).getBoundingClientRect().x));
check("page: titleAs leaves one h1", (await page.locator("h1").count()) === 1);
await render(`h('div', {id:'panel', style:{height:400, overflow:'auto', width:900}}, h('p', {style:{margin:0, height:60}}, 'above'), ${split})`);
check("split view: in a scrolling panel it fills the panel", (await page.$eval("#panel", (e) => e.scrollHeight - e.clientHeight)) === 0 && Math.round((await box(page, list)).h) === 340, JSON.stringify(await box(page, list)));
await render(`h('div', {style:{width:700}}, ${split})`);
check("split view: one pane when its own place is narrow, in a wide window", !(await page.isVisible(list)) && (await page.isVisible("h2")));

await render(`h(A.TableRoot, {variant:'data'}, h(A.TableBody, null, h(A.TableRow, null, h(A.TableCell, null, h('span', {id:'cell'}, 'Text')), h(A.TableCell, {actions:true}, h(A.Button, {id:'menu', size:'sm', variant:'ghost', icon:'more_vert', 'aria-label':'Actions'})))))`);
{ const [c, m] = [await box(page, "#cell"), await box(page, "#menu")]; check("table: a row menu sits on the line of the row's text", Math.abs(c.y + c.h / 2 - (m.y + m.h / 2)) <= 1.5, JSON.stringify([c, m])); }

/* ---- Names: a Table reports its sort as a DataTable does, and Alert takes elements ---- */
{
  const table = (sort) => `h(A.Table, {variant:'data', columns:[{key:'a', header:'A', sortable:true}], data:[{a:'1'},{a:'2'}], getRowId:(r)=>r.a, selectedIds:['2'], sort:${sort}, onSortChange:(s)=>log(s)})`;
  const next = [];
  for (const sort of ["null", "{key:'a', direction:'ascending'}", "{key:'a', direction:'descending'}"]) {
    await render(table(sort));
    await page.click("th button");
    next.push(...(await log()));
  }
  check("table: a header asks for ascending, descending, then none", same(next, [[{ key: "a", direction: "ascending" }], [{ key: "a", direction: "descending" }], [null]]), JSON.stringify(next));
  check("table: selectedIds marks the row", same(await page.$$eval("tbody tr", (l) => l.map((r) => r.getAttribute("aria-selected"))), ["false", "true"]));
  await render(`h(A.Alert, {title:'Due', actions:h(A.Button, {size:'sm', variant:'secondary', href:'/review'}, 'Open')})`);
  check("alert: its action can be a link", (await page.getByRole("link", { name: "Open" }).getAttribute("href")) === "/review");
}

/* ---- The third architecture review (0.21.0) ---- */
/* The calendar takes the width of its place, by mouse and by touch, alone and with two months. */
const touchBench = await harness(browser, { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true });
for (const [how, bench] of [["mouse", { page, render }], ["touch", touchBench]]) {
  for (const width of [200, 240, 320, 500]) for (const mode of ["single", "range"]) {
    await bench.render(`h('div', {id:'place', style:{width:${width}}}, h(A.Calendar, {mode:'${mode}'${mode === "range" ? ", numberOfMonths:2" : ""}}))`);
    const r = await bench.page.evaluate(() => { const right = Math.max(...[...document.querySelectorAll("#place *")].map((e) => e.getBoundingClientRect().right)); const day = document.querySelector("#place td button").getBoundingClientRect(); return { past: right - document.querySelector("#place").getBoundingClientRect().right, w: day.width, h: day.height }; });
    check(`calendar (${how}, ${mode}): stays in a place of ${width}px`, r.past <= 0.5, String(r.past));
    check(`calendar (${how}, ${mode}): days are round at ${width}px`, Math.abs(r.w - r.h) < 1, `${r.w} x ${r.h}`);
    if (width === 500) check(`calendar (${how}, ${mode}): full-size days where there is room`, Math.abs(r.w - (how === "touch" ? 44 : 36)) < 0.5, String(r.w));
  }
}
await touchBench.page.context().close();

const between = (a, b, side) => page.evaluate(([a, b, side]) => { const [p, q] = [a, b].map((s) => document.querySelector(s).getBoundingClientRect()); return side === "x" ? q.left - p.right : q.top - p.bottom; }, [a, b, side]);
const fieldsOf = `h(A.Field, {label:'Name'}, h(A.Input, {id:'one'})), h(A.Field, {label:'Phone', id:'two'}, h(A.Input))`;
await render(`h(A.Section, {title:'S'}, h(A.Fieldset, {legend:'Contact'}, ${fieldsOf}))`);
check("fieldset: fields stand as far apart as in a Section", (await between("#one", "#two", "y")) === byLook(14, 20), String(await between("#one", "#two", "y")));
await render(`h(A.Fieldset, {legend:'Notify'}, h('div', {id:'one'}, 'a'), h('div', {id:'two'}, 'b'))`);
check("fieldset: options stay close", (await between("#one", "#two", "y")) === 8);

for (const row of ["", "href:'#x',"]) {
  await render(`h(A.List, null, h(A.ListItem, {title:'Review', ${row} trailing:h(A.Tag, {id:'one'}, 'Due'), actions:h(A.Button, {id:'two', size:'sm'}, 'Open')}))`);
  const gap = await between("#one", "#two", "x");
  check(`list row${row ? " with a link" : ""}: its status keeps clear of its button`, gap >= 12, String(gap));
}

/* The ring is 4px around the tab: it has to be inside everything that clips it, also where the tabs scroll. */
for (const width of [600, 90]) {
await render(`h('div', {style:{width:${width}, padding:20}}, h(A.Tabs, {defaultValue:'a'}, h(A.TabsList, null, h(A.TabsTrigger, {value:'a'}, 'One'), h(A.TabsTrigger, {value:'b'}, 'Two and more'))))`);
await page.waitForTimeout(60);
{ const room = await page.evaluate(() => { const tab = document.querySelector("[role=tab]"); const t = tab.getBoundingClientRect(); const out = []; for (let p = tab.parentElement; p; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible" && p !== document.documentElement) { const r = p.getBoundingClientRect(); out.push(t.left - r.left, t.top - r.top, r.bottom - t.bottom); } return { least: Math.min(...out), scrolls: [...document.querySelectorAll("#root *")].some((e) => e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).overflowY === "auto") }; });
  check(`tabs: the focus ring has room on every side at ${width}px`, room.least >= 4 && !room.scrolls, JSON.stringify(room)); }
}

const twoTexts = `h(A.Text, {id:'one'}, 'a'), h(A.Text, {id:'two'}, 'b')`;
const tabbed = (inner) => `h(A.Tabs, {defaultValue:'a'}, h(A.TabsList, null, h(A.TabsTrigger, {value:'a'}, 'One')), h(A.TabsContent, {value:'a'}, ${inner}))`;
await render(`h(A.Page, {title:'P'}, h(A.Section, {title:'S'}, ${tabbed(twoTexts)}))`);
check("spacing: tabs in a Section keep the Section's", (await between("#one", "#two", "y")) === byLook(14, 20), String(await between("#one", "#two", "y")));
await render(`h(A.Section, {title:'S'}, h(A.Page, {title:'P'}, ${twoTexts}))`);
check("spacing: a Page starts with its own again", (await between("#one", "#two", "y")) >= byLook(20, 24), String(await between("#one", "#two", "y")));

await render(`h('div', {style:{width:900}}, h(function Bar(){ const [long, set] = React.useState(false); window.__long = set; return h(A.NavBar, {items:[1,2,3].map((i) => ({label:'Service ' + i, href:'#same'})), actions:h(A.Button, null, long ? 'A label for this action that is far too long for the bar it is in, whichever typeface it is set in' : 'Go')}); }))`);
{ const folded = async (long) => { if (long !== undefined) await page.evaluate((l) => window.__long(l), long); await page.waitForTimeout(150); return page.evaluate(() => getComputedStyle(document.querySelector("nav")).display === "none"); };
  const seen = [await folded(), await folded(true), await folded(false)];
  check("navbar: unfolds when its actions get shorter again", same(seen, [false, true, false]), seen.join()); }

await render(`h(A.Stack, {direction:'row'}, h(A.Avatar, {name:'A B'}), h('div', {id:'one', style:{display:'contents'}}, h(A.Skeleton)))`);
check("skeleton: a line in a row shows", (await page.$eval("#one > span", (e) => e.offsetWidth)) > 100);

/* An app may give one word of a group, and nothing for another: the rest stay as they were, also from a provider further out. */
await render(`h(A.AdvisenseProvider, {strings:{status:{high:'Hög risk'}, state:undefined}}, h(A.AdvisenseProvider, {strings:{status:{low:'Låg risk'}}}, h('div', {id:'x'}, h(A.Status, {level:'high'}), h(A.Status, {level:'low'}), h(A.Status, {level:'medium'}), h(A.Timeline, null, h(A.TimelineItem, {title:'Step', state:'done'})))))`);
const xText = await page.$eval("#x", (e) => e.textContent);
check("provider: a group of strings can be given in part", ["Hög risk", "Låg risk", "Medium risk", "Step, Done"].every((word) => xText.includes(word)), xText);
await render(`h(A.AdvisenseProvider, {strings:{locale:'de-DE'}}, h(A.Meter, {label:'Used', value:1234.5, max:5000, format:{maximumFractionDigits:1}}), h(A.Progress, {label:'Done', value:1234.5, max:5000, format:{maximumFractionDigits:1}}))`);
check("meter and progress: numbers follow the provider's locale", (await page.$eval("#root", (e) => e.textContent)).split("1.234,5").length === 3, await page.$eval("#root", (e) => e.textContent));

await render(`h('div', {id:'one', style:{width:350}}, h(A.DataTable, {columns:[{accessorKey:'a', header:'Name'}], data:[]}))`);
check("data table: stacked, the empty message is centred", await page.evaluate(() => { const p = [...document.querySelectorAll("tbody p")][0].getBoundingClientRect(); const place = document.querySelector("#one").getBoundingClientRect(); return Math.abs((p.left + p.right) / 2 - (place.left + place.right) / 2) < 2; }));

/* ---- Every part that draws something takes an id and data- attributes ---- */
const day = `{columns:[{accessorKey:'a', header:'A'}], data:[{a:1}]`;
const chart = `{type:'bar', xKey:'x', series:[{key:'y', label:'Y'}], data:[{x:'a', y:1}], summary:'S'`;
const groups = `[{label:'G', items:[{value:'a', label:'A', onClick(){}}]}]`;
const marks = `id:'mark', 'data-test':'yes', className:'mine', style:{padding:99}`;
const inDialog = (part) => `h(A.AlertDialog, {defaultOpen:true}, h(A.AlertDialogContent, null, h(A.AlertDialogTitle, null, 'T'), ${part}))`;
const inTable = (part) => `h(A.TableRoot, null, ${part})`;
const marked = {
  AppShell: `h(A.AppShell, {title:'T', M})`, SplitView: `h(A.SplitView, {list:'l', onBack(){}, M})`, ActionBar: `h(A.ActionBar, {M}, h(A.Button, null, 'B'))`,
  MessageBar: `h(A.MessageBar, {label:'L', onSend(){}, M})`, List: `h(A.List, {M})`, SideNav: `h(A.SideNav, {sections:[], M})`, Breadcrumb: `h(A.Breadcrumb, {items:[{label:'A'}], M})`,
  Pagination: `h(A.Pagination, {page:1, pageCount:3, onPageChange(){}, M})`, Facts: `h(A.Facts, {items:[], M})`, Footer: `h(A.Footer, {links:[], M})`, ButtonGroup: `h(A.ButtonGroup, {label:'L', M})`,
  AvatarGroup: `h(A.AvatarGroup, {M})`, StatusDot: `h(A.StatusDot, {level:'high', M})`, Skeleton: `h(A.Skeleton, {M})`, Spinner: `h(A.Spinner, {M})`, Activity: `h(A.Activity, {label:'L', M})`, Kbd: `h(A.Kbd, {M}, 'K')`, Writing: `h(A.Writing, {M})`, Code: `h(A.Code, {M}, 'c')`, CodeBlock: `h(A.CodeBlock, {code:'c', M})`, CopyButton: `h(A.CopyButton, {value:'c', M})`, Citation: `h(A.Citation, {sources:[{number:1, title:'S'}], M})`, Markdown: `h(A.Markdown, {text:'c', M})`, NodeGraph: `h(A.NodeGraph, {summary:'S', nodes:[], links:[], M})`, Message: `h(A.Message, {title:'T', M})`, Question: `h(A.Question, {title:'T', M})`, Answers: `h(A.Answers, {title:'T', options:[], onAnswer(){}, M})`, Attachment: `h(A.Attachment, {name:'a.pdf', M})`, FoldedActivity: `h(A.Activity, {label:'L', M}, 'c')`, LabelledSeparator: `h(A.Separator, {label:'L', M})`, Empty: `h(A.Empty, {title:'T', M})`,
  Dictation: `h(A.Textarea, {actions:h(A.Dictation, {onStart(){}, onStop(){}, onDiscard(){}, M})})`,
  InputGroup: `h(A.InputGroup, {M}, h(A.InputGroupInput))`, InputGroupAddon: `h(A.InputGroup, null, h(A.InputGroupAddon, {M}, 'kg'), h(A.InputGroupInput))`,
  DatePicker: `h(A.DatePicker, {M})`, DateRangePicker: `h(A.DateRangePicker, {M})`, DataTable: `h(A.DataTable, ${day}, M})`, Chart: `h(A.Chart, ${chart}, M})`,
  TableCaption: inTable(`h(A.TableCaption, {M}, 'C')`), TableHeader: inTable(`h(A.TableHeader, {M})`), TableBody: inTable(`h(A.TableBody, {M})`), TableSortButton: `h(A.TableSortButton, {onClick(){}, M}, 'S')`,
  Command: `h(A.Command, {groups:${groups}, M})`, CommandDialog: `h(A.CommandDialog, {open:true, onOpenChange(){}, groups:${groups}, M})`, Toaster: `h(A.Toaster, {M})`,
  ComboboxContent: `h(A.Combobox, {items:['a'], defaultOpen:true}, h(A.ComboboxInput), h(A.ComboboxContent, {M}, (c) => h(A.ComboboxItem, {key:c, value:c}, c)))`,
  DialogHeader: inDialog(`h(A.DialogHeader, {M})`), DialogBody: inDialog(`h(A.DialogBody, {M})`), DialogFooter: inDialog(`h(A.DialogFooter, {M})`),
  AlertDialogCancel: inDialog(`h(A.AlertDialogCancel, {M})`), AlertDialogAction: inDialog(`h(A.AlertDialogAction, {M}, 'Go')`),
};
for (const [name, code] of Object.entries(marked)) {
  await render(code.replace("M}", `${marks}}`));
  const seen = await page.evaluate(() => [...document.querySelectorAll("[data-test=yes]")].map((e) => [e.id, e.classList.contains("mine"), e.style.padding].join()));
  check(`${name}: takes an id and data-, once, and no look`, same(seen, ["mark,false,"]), seen.join(" | "));
}
await render(`h(A.Field, {label:'Due'}, h(A.DatePicker, {id:'due'}))`);
check("date picker: its label follows an id of the app's", await page.evaluate(() => document.querySelector("label").htmlFor === "due" && document.querySelector("button#due") !== null));

/* ---- DataTable while rows load ---- */
const loadable = (props) => `h('div', {style:{width:800}}, h(A.DataTable, {columns:${cols}, getRowId:(r)=>r.id, selectable:true, pageSize:3, ${props}}))`;
const tall = (sel) => page.$eval(sel, (e) => e.getBoundingClientRect().height);
await render(loadable(`data:[], loading:true`));
check("data table: a first load shows rows to come, not an empty table", (await page.locator("tbody tr").count()) === 3 && !(await page.textContent("#root")).includes("No results") && (await page.getAttribute("table", "aria-busy")) === "true");
check("data table: a first load is announced, and its placeholders are not", (await page.textContent("[role=status]")) === "Loading" && (await page.locator("tbody tr:not([aria-hidden])").count()) === 0);
const before = await tall("table");
await render(loadable(`data:${rows}`));
check("data table: the table keeps its height when the first rows come", (await tall("table")) === before && (await page.textContent("[role=status]")) === "", `${before} ${await tall("table")}`);
await render(loadable(`data:${rows}, loading:true`));
check("data table: rows from before stay while new ones load", same(await texts("tbody tr td:nth-child(2)"), ["Beta", "Alpha", "Gamma"]) && (await px("tbody", "opacity")) === "0.6" && (await tall("table")) === before, `${await px("tbody", "opacity")} ${await tall("table")}`);

/* ---- AlertDialogAction: an answer that takes time ---- */
const ask = (props) => `h(A.AlertDialog, {defaultOpen:true, onOpenChange:(o)=>log(o)}, h(A.AlertDialogContent, null, h(A.DialogHeader, null, h(A.AlertDialogTitle, null, 'Delete?')), h(A.DialogFooter, null, h(A.AlertDialogCancel), h(A.AlertDialogAction, {${props}}, 'Delete'))))`;
const dialogs = () => page.locator("[role=alertdialog]").count();
const action = "[role=alertdialog] button:text-is('Delete')";
await render(ask(`onClick:()=>{ log('run'); return new Promise((yes, no) => { window.__yes = yes; window.__no = no; }); }, errorText:'It was not deleted'`));
await page.click(action);
await page.keyboard.press("Escape");
await page.click(action, { force: true });
await page.waitForTimeout(250);
check("alert dialog: stays open while the action is at work, and runs it once", (await dialogs()) === 1 && same(await log(), [["run"]]) && (await page.isDisabled("[role=alertdialog] button:text-is('Cancel')")));
await page.evaluate(() => window.__no(new Error()));
await page.waitForTimeout(100);
check("alert dialog: a failure is said, and the focus is still on the action", (await page.textContent("[role=alertdialog] [role=alert]")).includes("It was not deleted") && await page.evaluate(() => document.activeElement.textContent.includes("Delete")));
await page.click(action);
await page.waitForTimeout(50);
check("alert dialog: trying again takes the message away", (await page.locator("[role=alertdialog] [role=alert]").count()) === 0);
await page.evaluate(() => window.__yes());
await page.waitForTimeout(400);
check("alert dialog: closes when the work is done", (await dialogs()) === 0 && same(await log(), [["run"], [false]]));
await render(ask(`onClick:()=>log('run')`));
await page.click(action);
await page.waitForTimeout(400);
check("alert dialog: an action that is done at once closes it at once", (await dialogs()) === 0 && same(await log(), [["run"], [false]]));
await page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense; window.Owned = () => { const [open, set] = useState(true); window.__open = set; return h(A.AlertDialog, { open, onOpenChange: set }, h(A.AlertDialogContent, null, h(A.AlertDialogTitle, null, "T"), h(A.DialogFooter, null, h(A.AlertDialogCancel), h(A.AlertDialogAction, { onClick: () => new Promise((yes) => { window.__late = yes; }) }, "Delete")))); }; });
await render("h(window.Owned)");
await page.click(action);
await page.evaluate(() => window.__open(false));
await page.waitForTimeout(400);
await page.evaluate(() => window.__open(true));
await page.waitForTimeout(100);
await page.evaluate(() => window.__late());
await page.waitForTimeout(400);
check("alert dialog: an answer that comes late does not close the next question", (await dialogs()) === 1 && !(await page.isDisabled("[role=alertdialog] button:text-is('Cancel')")));

/* ---- FileDiff: every line of the text is read, or shown as it came ---- */
const showDiff = (text, props = "") => render(`h(A.FileDiff, {diff:${JSON.stringify(text)}, ${props}})`);
const diffRows = () => page.$$eval("tbody tr", (rows) => rows.map((r) => { const c = [...r.children]; const sign = c[2].querySelector("[aria-hidden]")?.textContent ?? ""; return `${c[0].textContent}|${c[1].querySelector("[aria-hidden]") ? "" : c[1].textContent}|${sign}|${c[3].textContent}`; }));
/* The header as it is seen: without the icon's name and the words for screen readers. */
const head = () => page.$eval("h3 button", (b) => { const c = b.cloneNode(true); c.firstElementChild.remove(); for (const e of c.querySelectorAll(".adv\\:sr-only")) e.remove(); return c.textContent; });
const patch = "@@ -1,4 +1,4 @@\n one\n-const a = 1;\n+const a = 2;\n two\n--- gone\n+++ came\n@@ -20,1 +20,2 @@ function late()\n x\n+y\n\\ No newline at end of file\n";
await showDiff(`diff --git a/src/a.ts b/src/a.ts\nindex 1..2 100644\n--- a/src/a.ts\n+++ b/src/a.ts\n${patch}`);
check("file diff: line numbers, signs and text", same(await diffRows(), ["1|1||one", "2||−|const a = 1;", "|2|+|const a = 2;", "3|3||two", "4||−|-- gone", "|4|+|++ came", "||⋯|function late()", "20|20||x", "|21|+|y", "|||No newline at end of file"]), JSON.stringify(await diffRows()));
check("file diff: name and counts in the header", (await head()).startsWith("src/a.ts") && (await page.$eval("h3 button", (b) => b.textContent)).includes("3 lines added") && (await page.$eval("h3 button", (b) => b.textContent)).includes("2 lines removed"), await page.$eval("h3 button", (b) => b.textContent));
check("file diff: marks only the words that changed", same(await page.$$eval("tbody td:last-child > span", (e) => e.map((s) => s.textContent)), ["1", "2"]), JSON.stringify(await page.$$eval("tbody td:last-child > span", (e) => e.map((s) => s.textContent))));
await page.click("h3 button");
await page.waitForTimeout(350);
check("file diff: the header folds the lines away", !(await page.isVisible("tbody tr")) && (await page.getAttribute("h3 button", "aria-expanded")) === "false");
await render(`h(A.FileDiff, {diff:'', name:'x', open:true, onOpenChange:(o)=>log(o), actions:h(A.Button, {size:'sm', onClick:()=>log('own')}, 'Own')})`);
await page.click("h3 button");
await page.click("button:text-is('Own')");
check("file diff: the app can hold the state, and its own controls do not fold the file", same(await log(), [[false], ["own"]]) && (await page.getAttribute("h3 button", "aria-expanded")) === "true");
await showDiff(patch, "name:'lib/b.ts'");
check("file diff: a patch without names takes the name from the app", (await head()).startsWith("lib/b.ts") && (await diffRows()).length === 10);
await showDiff("diff --git a/old name.ts b/new name.ts\nsimilarity index 100%\nrename from old name.ts\nrename to new name.ts\n");
check("file diff: a renamed file has both names", /old name\.ts → new name\.tsRenamed/.test(await head()), await head());
await showDiff("diff --git a/n.ts b/n.ts\nnew file mode 100644\n--- /dev/null\n+++ b/n.ts\n@@ -0,0 +1 @@\n+a\n");
check("file diff: a new file says so", /^n\.tsNew/.test(await head()), await head());
await showDiff("@@ -1,2 +0,0 @@\n-a\n-b\n", "name:'g.ts'");
check("file diff: a deleted file says so, without a file heading too", /^g\.tsDeleted/.test(await head()), await head());
await showDiff('diff --git "a/r\\303\\245d.ts" "b/r\\303\\245d.ts"\nBinary files "a/r\\303\\245d.ts" and "b/r\\303\\245d.ts" differ\n');
check("file diff: a quoted name is read, and a binary file has no lines", (await head()).startsWith("råd.ts") && (await page.$$("tbody tr")).length === 0, await head());
await showDiff("@@ -1,9 +1,9 @@\n a\n-b\n", "name:'c.ts'");
check("file diff: a text that was cut off says so", (await page.textContent("#root")).includes("ends too early"), await page.textContent("#root"));
await showDiff(`diff --git a/a b/a\n--- a/a\n+++ b/a\n@@ -1 +1 @@\n-a\n+b\ndiff --git a/hidden b/hidden\n+secret\n`);
check("file diff: a second file in the text is shown, never left out", (await page.textContent("tbody")).includes("+secret") && (await page.textContent("tbody")).includes("a/hidden"));
await showDiff("@@ -1 +1 @@\n-if (admin) {\n+if (admin\u202e\u2066) {\n", "name:'t.ts'");
check("file diff: characters that hide or turn text are written out", (await page.textContent("tbody")).includes("‹U+202E›‹U+2066›"));
await showDiff("@@ -0,0 +1,900 @@\n" + Array.from({ length: 900 }, (_, i) => `+line ${i + 1}`).join("\n") + "\n", "name:'long.ts'");
check("file diff: a long file starts with its first lines", (await page.$$("tbody tr")).length === 400);
await page.click("button:has-text('Show all')");
check("file diff: and shows the rest when asked", (await page.$$("tbody tr")).length === 900);

/* ---- Matrix: counts everything once, by any two properties, and a square is a filter ---- */
const scale = (names) => JSON.stringify(names.map((label, i) => ({ value: i + 1, label, short: String(i + 1) })));
const risks = `label:'Risks', rows:{key:'l',label:'Likelihood',items:${scale(["Rare", "Unlikely", "Possible", "Likely", "Frequent"])}.reverse()}, columns:{key:'i',label:'Impact',items:${scale(["Minor", "Limited", "Moderate", "Major", "Severe"])}}, getCount:(r)=>r.n??1, getLevel:(s)=>s.row*s.column>=15?'high':s.row*s.column>=8?'medium':'low'`;
const riskData = "data:[{l:4,i:5,id:'a'},{l:4,i:5,n:2},{l:1,i:2},{l:3},{l:6,i:1,n:3}]";
const squareAt = (r, c) => page.locator(`[data-adv-square="${r}-${c}"]`);
await render(`h(A.Matrix, {${risks}, ${riskData}, onValueChange:(s)=>log(s)})`);
check("matrix: counts by square, names it in full, and says how many have no place", (await squareAt(1, 4).getAttribute("aria-label")) === "3 High, Likelihood 4 Likely, Impact 5 Severe" && (await squareAt(4, 1).textContent()) === "1 Low" && (await page.textContent("#root")).includes("4 more have no row or column here"), await squareAt(1, 4).getAttribute("aria-label"));
await squareAt(1, 4).click();
await squareAt(4, 1).click();
check("matrix: one square is pressed at a time", (await page.locator("[aria-pressed=true]").count()) === 1);
await squareAt(4, 1).click();
await squareAt(0, 4).click({ force: true });
check("matrix: pressing again lets go, and an empty square does nothing", same(await log(), [[{ row: 4, column: 5 }], [{ row: 1, column: 2 }], [null]]) && (await page.locator("[aria-pressed=true]").count()) === 0);
await render(`h(A.Matrix, {${risks}, ${riskData}, onValueChange:(s)=>log(s)})`);
await page.keyboard.press("Tab");
const focused = () => page.evaluate(() => document.activeElement.dataset.advSquare);
const stops = [await focused()];
for (const k of ["ArrowUp", "ArrowUp", "ArrowLeft", "Home", "ArrowDown", "End"]) { await page.keyboard.press(k); stops.push(await focused()); }
check("matrix: one Tab stop, on the first square with something in it, and the arrows go from square to square", same(stops, ["1-4", "0-4", "0-4", "0-3", "0-0", "1-0", "1-4"]) && (await page.locator("[data-adv-square][tabindex='0']").count()) === 1, JSON.stringify(stops));
await page.keyboard.press("Enter");
check("matrix: Enter presses the square", same(await log(), [[{ row: 4, column: 5 }]]));
await render(`h(A.Matrix, {${risks}, data:[], value:{row:2,column:2}, onValueChange:(s)=>log(s)})`);
await squareAt(3, 1).click();
check("matrix: the app can hold the square, and a pressed one can be let go when it is empty", same(await log(), [[null]]) && (await squareAt(3, 1).getAttribute("aria-pressed")) === "true");
await render(`h(A.Matrix, {${risks}, ${riskData}})`);
check("matrix: without a handler it is a table to read", (await page.locator("#root button").count()) === 0 && (await page.locator("[role=table] [role=cell]").count()) === 25);
const teams = "label:'Tasks', data:[{team:'A',state:'open'},{team:'A',state:'open'},{team:'B',state:'done'}], rows:{key:'team',label:'Team',items:[{value:'A',label:'Nordics'},{value:'B',label:'Benelux'}]}, columns:{key:'state',label:'Status',items:[{value:'open',label:'Open'},{value:'waiting',label:'Waitingforapproval'},{value:'done',label:'Done'}]}";
await render(`h(A.Matrix, {${teams}, onValueChange:(s)=>log(s)})`);
const shade = (r, c) => squareAt(r, c).evaluate((el) => getComputedStyle(el).backgroundColor);
check("matrix: any size and any words; without ratings there are none, and the colour follows the count", (await squareAt(0, 0).getAttribute("aria-label")) === "2, Team Nordics, Status Open" && (await page.locator("[data-adv-square]").count()) === 6 && new Set([await shade(0, 0), await shade(1, 2), await shade(0, 1)]).size === 3 && !(await page.textContent("#root")).includes("High"));
await squareAt(1, 2).click();
check("matrix: a square is named by the app's own values", same(await log(), [[{ row: "B", column: "done" }]]));
await render(`h(A.Matrix, {${risks}, ${riskData}, levelLabels:{high:'Severe'}})`);
check("matrix: the app can name the ratings", (await page.locator("[role=cell]").nth(9).textContent()).includes("3 Severe"));
await render(`h(A.Matrix, {${risks.replace("s.row*s.column>=15", "s.row===1?undefined:s.row*s.column>=20?'critical':s.row*s.column>=15")}, ${riskData}, onValueChange:(s)=>log(s)})`);
const edge = (r, c) => squareAt(r, c).evaluate((el) => getComputedStyle(el).borderTopColor);
check("matrix: critical is above high, and an empty critical square is not taken for one without a rating", (await squareAt(1, 4).getAttribute("aria-label")) === "3 Critical, Likelihood 4 Likely, Impact 5 Severe" && (await edge(0, 4)) !== (await edge(4, 4)) && (await edge(0, 2)) === (await edge(4, 4)), [await edge(0, 4), await edge(4, 4)].join());
await render(`h('div', null, ...['critical','high','medium','low','info','none'].map((level) => h(A.Status, {key:level, level})))`);
check("status: critical has a name, a colour and a shape of its own", await page.evaluate(() => { const marks = [...document.querySelectorAll("#root [aria-hidden]")].map((e) => getComputedStyle(e)); return document.querySelector("#root").textContent.startsWith("Critical risk") && marks.filter((s) => s.rotate === "45deg").length === 1 && marks[0].rotate === "45deg" && new Set(marks.map((s) => s.backgroundColor)).size === 6; }));
const tight = () => page.evaluate(() => { const name = document.querySelector("[data-adv-name]"); return [getComputedStyle(name).position === "absolute", document.querySelector("#root").innerText.includes("2 Waitingforapproval")]; });
await render(`h('div',{id:'place',style:{width:600}},h(A.Matrix, {${teams}}))`);
const roomy = await tight();
await page.evaluate(() => { document.getElementById("place").style.width = "240px"; });
await page.waitForTimeout(100);
check("matrix: columns too narrow for their names get numbers, explained above them", same([roomy, await tight()], [[false, false], [true, true]]), JSON.stringify([roomy, await tight()]));

/* ---- App parts, 0.31.0 ---- */
await page.setViewportSize({ width: 1280, height: 800 });
{
  const ground = async (style) => { await page.evaluate((v) => (v === null ? document.documentElement.removeAttribute("data-adv-style") : document.documentElement.setAttribute("data-adv-style", v)), style); return page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--adv-shape-surface").trim()); };
  const seen = [await ground(null), await ground("glass"), await ground("app"), await ground("public")];
  check("style: the app look is the default, also under its old name; public asks for itself", seen[0] === seen[1] && seen[0] === seen[2] && seen[0] !== seen[3], seen.join());
  await ground(process.env.LOOK ?? null);
}

await render(`h(function Work(){ const [items, set] = React.useState([{id:'1', column:'a', title:'Register', href:'#1'}, {id:'2', column:'a', title:'Review'}]); return h(A.Board, {label:'Work', columns:[{id:'a', label:'To do'}, {id:'b', label:'Doing'}, {id:'c', label:'Done'}], items, onMove:(id, column) => { log(id, column); set(items.map((i) => i.id === id ? {...i, column} : i)); }}); })`);
await page.getByRole("button", { name: "More: Register" }).focus();
await page.keyboard.press("Enter");
await page.waitForTimeout(200);
check("board: the menu of a card names the other columns", same(await page.getByRole("menuitem").allInnerTexts(), ["Doing", "Done"]));
await page.getByRole("menuitem", { name: "Doing" }).click();
await page.waitForTimeout(300);
check("board: a card moves from its menu", same(await log(), [["1", "b"]]) && (await page.getByRole("region", { name: "Doing" }).getByText("Register").count()) === 1);
check("board: the focus goes along with the card", await page.evaluate(() => document.activeElement.getAttribute("aria-label") === "More: Register"));
check("board: the move is announced", (await page.locator("#root [role=status]").innerText()) === "Register: moved to Doing");
await page.getByText("Review", { exact: true }).dragTo(page.getByRole("region", { name: "Done" }));
await page.waitForTimeout(100);
check("board: a card moves by dragging", same(await log(), [["2", "c"]]));
await page.getByText("Review", { exact: true }).dragTo(page.getByRole("region", { name: "Done" }), { targetPosition: { x: 40, y: 100 } });
check("board: dropped where it was, nothing is reported", same(await log(), []));
await render(`h(A.Board, {label:'Work', columns:[{id:'a', label:'To do'}], items:[{id:'1', column:'a', title:'Register'}]})`);
check("board: without onMove there is nothing to press", (await page.locator("#root button").count()) === 0);

for (const width of [900, 320]) {
  await render(`h('div', {style:{width:${width}}}, h(A.Steps, {label:'New case', step:3, onStepChange:(n) => log(n), items:['Client', 'Scope', 'Team', 'Files'].map((label) => ({label}))}))`);
  check(`steps: only the steps that are done can be pressed at ${width}px`, same(await page.locator("#root button").evaluateAll((all) => all.map((b) => b.getAttribute("aria-label"))), ["Client", "Scope"]));
  check(`steps: says which one is open at ${width}px`, (await page.locator("[aria-current=step]").innerText()).trim() === "Team");
  await page.getByRole("button", { name: "Scope" }).press("Enter");
  check(`steps: leads back at ${width}px`, same(await log(), [[2]]));
}

/* ---- Work that is going on ---- */
await render(`h(A.Activity, {label:'Reading 14 documents', description:'a.pdf', since:new Date(Date.now() - 3725e3), actions:h(A.Button, {size:'sm', onClick:() => log('stop')}, 'Stop')})`);
{ const first = await page.textContent("#root");
  check("activity: says what is done and for how long", first.includes("Reading 14 documents") && first.includes("a.pdf") && /1:02:0\d/.test(first), first);
  await page.waitForTimeout(1300);
  check("activity: the time counts", (await page.textContent("#root")) !== first);
  check("activity: only the label is announced", (await page.locator("[role=status]").allInnerTexts()).join() === "Reading 14 documents");
  await page.getByRole("button", { name: "Stop" }).click();
  check("activity: its action can be pressed", same(await log(), [["stop"]])); }
await render(`h(A.Timeline, null, ['done', 'running', 'waiting', 'failed'].map((state) => h(A.TimelineItem, {key:state, state, title:state[0]})))`);
check("timeline: says in words how far each step is", same(await texts("#root li .adv\\:sr-only"), [", Done", ", In progress", ", Waiting", ", Failed"]), (await page.textContent("#root")));
check("timeline: one step is the current one, and only it turns", (await page.locator("#root [aria-current=step]").count()) === 1 && (await page.evaluate(() => document.querySelector("#root").getAnimations({ subtree: true }).length)) === 1);
await render(`h(A.Entry, {leading:null, title:'Assistant', busy:true}, 'Three of')`);
check("entry: a text that is being written says so", (await page.getByRole("status", { name: "Writing" }).count()) === 1 && (await page.getAttribute("article", "aria-busy")) === "true");
await render(`h(A.Entry, {leading:null, title:'Assistant'}, 'Three of four.')`);
check("entry: a finished text has no dots", (await page.locator("[role=status], [aria-busy]").count()) === 0);
await page.emulateMedia({ reducedMotion: "reduce" });
await render(`h('div', null, h(A.Spinner), h(A.Activity, {label:'Reading'}), h(A.Status, {level:'info', busy:true}, 'Running'), h(A.Entry, {leading:null, title:'A', busy:true}))`);
check("work going on: under reduced motion nothing turns or grows", same(await page.evaluate(() => [...new Set(document.querySelector("#root").getAnimations({ subtree: true }).map((a) => a.animationName))]), ["pulse"]), await page.evaluate(() => document.querySelector("#root").getAnimations({ subtree: true }).map((a) => a.animationName).join()));
await page.emulateMedia({ reducedMotion: null });

/* ---- Plan ---- */
{ const plan = (steps, more = "") => `h(A.Plan, {id:'plan', label:'Plan', ${more} steps:${JSON.stringify(steps)}})`;
  const line = () => page.$eval("#plan [role=status]", (e) => e.textContent);
  const steps = (...states) => states.map((state, i) => ({ title: `Step ${"abcd"[i]}`, state }));
  await render(plan([{ title: "Step a" }, { title: "Step b" }]));
  check("plan: steps without a state are suggested", (await line()) === "Plan, 2 steps suggested" && same(await texts("#plan li .adv\\:sr-only"), [", Suggested", ", Suggested"]), await line());
  const said = [];
  for (const states of [["waiting", "waiting"], ["done", "running", "waiting"], ["done", "waiting"], ["done", "asking", "waiting"], ["skipped", "failed", "waiting"], ["done", "stopped"], ["done", "skipped"], ["flagged", "done", "skipped"]]) { await render(plan(steps(...states))); said.push(await line()); }
  check("plan: how far it has come follows from the steps", same(said, ["Plan, 2 steps", "Plan, Step 2 of 3, Step b", "Plan, Step 2 of 2, Step b", "Plan, Step 2 of 3 · Needs an answer", "Plan, Failed at step 2 of 3", "Plan, Stopped at step 2 of 2", "Plan, 2 steps · 1 skipped", "Plan, 3 steps · 1 to check · 1 skipped"]), JSON.stringify(said));
  /* The same steps, from the suggestion to the end. */
  await page.evaluate(() => { const h = React.createElement, A = window.Advisense, states = [["suggested", "suggested"], ["running", "waiting"], ["done", "running"], ["done", "done"]];
    function Run() { const [at, setAt] = React.useState(0); window.__plan = setAt; return h(A.Plan, { id: "plan", label: "Plan", steps: states[at].map((state, i) => ({ title: `Step ${i}`, state })) }); }
    window.__Run = Run; });
  await render(`h(window.__Run)`);
  await page.evaluate(() => { window.__first = document.querySelector("#plan li"); });
  const to = async (n) => { await page.evaluate((at) => window.__plan(at), n); await page.waitForTimeout(60); };
  const turns = () => page.evaluate(() => document.querySelectorAll("#plan .adv\\:animate-spin").length);
  await to(1);
  check("plan: it starts in the same steps, and one thing turns", (await page.evaluate(() => window.__first === document.querySelector("#plan li") && window.__first.getAttribute("aria-current") === "step")) && (await turns()) === 1);
  await page.click("#plan button");
  check("plan: folded, the line turns and says what is done now", (await page.getAttribute("#plan button", "aria-expanded")) === "false" && (await page.textContent("#plan button")).includes("Step 1 of 2 · Step 0"), await page.textContent("#plan button"));
  await page.click("#plan button");
  await to(3);
  check("plan: it folds when all is done", (await page.getAttribute("#plan button", "aria-expanded")) === "false" && (await turns()) === 0);
}

/* ---- Conversations and agents ---- */
await render(`h(A.Activity, {label:'Read 14 documents', state:'done', seconds:67.4, actions:h(A.Button, {onClick:() => log('again')}, 'Again')}, h(A.Timeline, null, h(A.TimelineItem, {state:'done', icon:'search', title:'Searched', details:h(A.CodeBlock, {code:'exit'})}, '14 found')))`);
check("activity: work that is over says how long it took, and nothing turns", (await page.innerText("#root")).includes("1:07") && (await page.evaluate(() => document.querySelector("#root").getAnimations({ subtree: true }).length)) === 0);
check("activity: its steps are folded away at first", !(await page.getByText("14 found").isVisible()));
await page.getByRole("button", { name: "Read 14 documents" }).press("Enter");
await page.waitForTimeout(500);
check("activity: the line opens its steps, with their results in sight and their details folded", (await page.getByText("14 found").isVisible()) && !(await page.locator("pre").isVisible()));
await page.getByRole("button", { name: "Searched" }).click();
await page.waitForTimeout(500);
check("timeline: the title of a step opens its details", await page.locator("pre").isVisible());
await page.getByRole("button", { name: "Again" }).click();
check("activity: its action does not open or close it", same(await log(), [["again"]]) && (await page.getByText("14 found").isVisible()));

const md = (text, more = "") => render(`h(A.Markdown, {id:'md', text:${JSON.stringify(text)}${more}})`);
await md("## One\n\nA **bold** `x < 1` &amp; *it* [in](#a) [bad](javascript:alert(1)) [odd](java&#115;cript:alert(1)) <img src=x onerror=log(1)>\n\n#### Two\n\n<script>log(2)</script>\n\n3. three\n4. four\n   - [x] done\n\n![a chart](https://evil.example/p.png?q=secret)\n\n| a | b |\n|---|--:|\n| 1 | **2** |\n\n```json\n{}\n```", ", titleAs:'h3'");
check("markdown: headings follow titleAs", same(await page.locator("#md :is(h1,h2,h3,h4,h5,h6)").evaluateAll((all) => all.map((e) => e.tagName + e.textContent)), ["H3One", "H5Two"]));
check("markdown: draws words, code and entities", same(await page.evaluate(() => [document.querySelector("#md strong").textContent, document.querySelector("#md p code").textContent, document.querySelector("#md em").textContent, document.querySelector("#md p").textContent.includes("1 & it")]), ["bold", "x < 1", "it", true]));
check("markdown: HTML is text, and nothing is fetched or run", (await page.locator("#md img, #md script").count()) === 0 && (await page.innerText("#md")).includes("<script>log(2)</script>") && same(await log(), []));
check("markdown: only safe links are links", same(await page.locator("#md a").evaluateAll((all) => all.map((a) => a.getAttribute("href"))), ["#a", "https://evil.example/p.png?q=secret"]));
check("markdown: lists keep their numbers and their ticks", (await page.locator("#md ol").getAttribute("start")) === "3" && (await page.locator("#md ol ul li [role=img]").count()) === 1);
check("markdown: tables and code are the library's", (await page.locator("#md td").count()) === 2 && (await page.locator("#md pre").innerText()) === "{}" && (await page.getByRole("button", { name: "Copy: json" }).count()) === 1);
for (const [text, drawn] of [["Two **of the", "Two of the"], ["Set `max", "Set max"], ["See [the regi", "See the regi"], ["See [the register](https://a", "See the register"], ["A **bold *and", "A bold and"], ["2 * 3 is", "2 * 3 is"], ["One **", "One"], ["Ends. *", "Ends."], ["```js\nlet a = `b", "let a = `b"]]) {
  await md(text, ", busy:true");
  const got = await page.evaluate(() => (document.querySelector("#md pre") ?? document.querySelector("#md")).textContent.trim());
  check(`markdown: half written, ${JSON.stringify(text)} shows no loose signs`, got === drawn, got);
}

/* ---- Graphs in Markdown ---- */
const graph = (body, more) => md("Like this:\n\n```mermaid\n" + body + "\n```", more);
/** What was drawn: the words of the boxes, the links as screen readers get them, and how many arrowheads. */
const drawn = () => page.evaluate(() => ({ boxes: [...document.querySelectorAll("#md [data-adv-node]")].map((e) => e.innerText.replace(/^(alt_route|database)\s*/, "")), links: [...document.querySelectorAll("#md figure li")].map((e) => e.textContent), code: document.querySelector("#md pre")?.textContent }));
await graph("flowchart TD\n  A([Start]) --> B{Is it <b>critical</b>?}\n  B -->|Yes| C[\"Plan; then sign (twice)\"]\n  B -- No --> D[(Archive)]\n  C & D -.-> E:::big; %% a note\n  classDef big fill:#f00\n  click A \"javascript:log(1)\"");
{ const got = await drawn();
  check("graph: draws the boxes and lines of a flowchart", same(got.boxes, ["Start", "Is it critical?", "Plan; then sign (twice)", "Archive", "E"]) && same(got.links, ["Start to Is it critical?", "Is it critical? to Plan; then sign (twice): Yes", "Is it critical? to Archive: No", "Plan; then sign (twice) to E", "Archive to E"]), JSON.stringify(got));
  check("graph: has a name, and dashes for dotted lines", (await page.getByRole("img", { name: "Graph with 5 boxes" }).count()) === 1 && (await page.locator("#md path[stroke-dasharray]").count()) === 2); }
await graph("---\ntitle: How we sign\n---\ngraph LR\n  subgraph one [Front office]\n    A --> B\n  end\n  one --> C\n  C <--> D\n  D --- A");
check("graph: takes its title as its name, and draws groups and links to them", (await page.getByRole("img", { name: "How we sign" }).count()) === 1 && (await drawn()).links.includes("Front office to C") && (await page.locator("#md [data-adv-group]").innerText()) === "Front office");
check("graph: a line has the arrowheads it was given", (await page.locator("#md svg[aria-hidden] path").count()) === 4 + 1 + 1 + 2);
await graph("flowchart TD\n  A[<img src=x onerror=log(1)>] --> B[\"<script>log(2)</script>\"]");
check("graph: HTML in a box is text", (await page.locator("#md img, #md script").count()) === 0 && (await drawn()).boxes[0].includes("<img") && same(await log(), []));
for (const [what, body] of [["another kind of drawing", "sequenceDiagram\n  A->>B: Hi"], ["a fault", "flowchart TD\n  A[Start --> B{Really\n  B --> C"], ["a line that leads nowhere", "flowchart TD\n  A -->"], ["no boxes", "flowchart TD"], ["too many boxes", `flowchart TD\n${Array.from({ length: 61 }, (_, i) => `  n${i}`).join("\n")}`]]) {
  await graph(body);
  const got = await drawn();
  check(`graph: ${what} is shown as its text`, body.startsWith(got.code) && !got.boxes.length, JSON.stringify(got));
}
{ const whole = "So:\n\n```mermaid\nflowchart TD\n  A[One] --> B[Two]\n```\n\nDone.";
  const seen = [];
  for (let i = 1; i <= whole.length; i++) {
    await md(whole.slice(0, i), ", busy:true");
    const now = await page.evaluate(() => (document.querySelector("#md [data-adv-node]") ? "graph" : document.querySelector("#md pre") ? "code" : document.querySelector("#md").innerText.includes("Drawing a graph") ? "coming" : "words"));
    if (seen[seen.length - 1] !== now) seen.push(now);
  }
  check("graph: while it is written there is one line, then the graph", same(seen, ["words", "coming", "graph"]), seen.join()); }
await md("```mermaid\nflowchart TD\n  A[One] --> B[Two]");
check("graph: an answer that stopped just before the end is still drawn", (await drawn()).boxes.length === 2);

/* ---- Sources, in a text and in a graph ---- */
const three = ", sources:[{number:1, title:'Log', description:'41 sign-ins', href:'#/log'}, {number:2, title:'Rule'}, {number:3, title:'Bad', href:'javascript:log(1)'}]";
const cited = () => page.locator("#md button").allInnerTexts();
await md("One [1]. Two [^2][1], three [1, 2] and [1-3]; `x[1]` a[9] [1, 9] [2024].", three);
check("sources: numbers become marks, neighbours one mark, and what has no source stays", same(await cited(), ["1", "1, 2", "1, 2", "1–3"]) && /x\[1\] a\[9\] \[1, 9\] \[2024\]\.$/.test(await page.innerText("#md")), JSON.stringify([await cited(), await page.innerText("#md")]));
await md("One [1](https://a.example/x), two [[2]](https://b.example \"The rule\") and [2024](https://c.example).\n\nThree [3][4].\n\n[3]: https://d.example/y\n[4]: https://e.example 'Four'");
check("sources: a link that is only a number is a mark, and so is an address at the end", same(await cited(), ["1", "2", "3, 4"]) && (await page.locator("#md a").count()) === 1, JSON.stringify(await cited()));
await page.locator("#md button").last().click();
check("sources: a press opens them all, by title or address", same(await page.getByRole("dialog", { name: "Sources 3, 4" }).getByRole("link").allInnerTexts(), ["d.example/y", "Four"]));
await page.keyboard.press("Escape");
await md("Words [1", `${three}, busy:true`);
check("sources: half a mark is not shown", (await page.innerText("#md")).trim() === "Words");
await md("Some words that go on for a while and then for a while longer.\n\nSome words that go on [1][2] for a while and [3] a while.", three);
check("sources: a mark does not make its line taller", await page.evaluate(() => { const [a, b] = [...document.querySelectorAll("#md p")].map((p) => p.offsetHeight); return a === b; }));
await page.locator("#md button").last().click();
check("sources: an address that is not safe is no link", (await page.getByRole("dialog").getByRole("link").count()) === 0 && (await page.getByRole("dialog").innerText()).includes("Bad"));
await page.keyboard.press("Escape");
await graph("flowchart TD\n  A[\"Seen [1][2]\"] --> B[Next]\n  B --> C[Last]", `${three}, getNodeDetails:(n) => n.id === 'C' && 'More on C'`);
check("graph: a number in a box is its source, and only boxes with something to open can be pressed", same(await page.locator("#md [data-adv-node]").evaluateAll((all) => all.map((e) => e.tagName)), ["BUTTON", "DIV", "BUTTON"]) && (await page.locator("#md [role=group]").count()) === 1);
await page.locator("#md [data-adv-node=A]").focus();
await page.keyboard.press("Enter");
check("graph: Enter opens the sources of a box", (await page.getByRole("dialog", { name: "Seen" }).innerText()).includes("41 sign-ins"));
await page.locator("#md [data-adv-node=C]").click();
await page.getByRole("dialog", { name: "Last" }).waitFor();
await page.waitForTimeout(400);
check("graph: a press on another box closes the first and opens that one", (await page.getByRole("dialog").count()) === 1 && (await page.getByRole("dialog").innerText()).includes("More on C"));
await page.keyboard.press("Escape");
await page.getByRole("dialog").waitFor({ state: "detached" });
{ const at = await page.evaluate(() => document.activeElement.dataset.advNode ?? document.activeElement.outerHTML.slice(0, 200)); check("graph: Escape gives the focus back to the box", at === "C", at); }
await render("h(A.NodeGraph, {summary:'x', nodes:[{id:'a', label:'A'}, {id:'b', label:'B'}], links:[{from:'a', to:'b'}], onValueChange:log})");
for (const id of ["a", "b", "b"]) await page.locator(`[data-adv-node=${id}]`).click();
check("graph: says which box was pressed, and null when it is let go", same(await log(), [["a"], ["b"], [null]]), JSON.stringify(await log()));

await render(`h(A.Stack, null, h(A.Message, {own:true, title:'Anna\', meta:'10:04', id:'mine'}, 'One\\nTwo'), h(A.Message, {title:'Assistant', id:'theirs', actions:h(A.Button, null, 'B')}, h(A.Text, null, 'Answer')))`);
{ const [mine, theirs] = [await box(page, "#mine > div"), await box(page, "#theirs > div")];
  check("message: one's own stands at the end, as wide as its words; the answer has the whole width", mine.w < 200 && mine.x > 600 && theirs.x < 10 && theirs.w > 1200, JSON.stringify([mine, theirs]));
  check("message: typed line breaks are kept", mine.h > 55, `${mine.h}`);
  check("message: says who it is from", (await page.getByRole("article", { name: "Assistant" }).count()) === 1); }
await page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense;
  window.Reply = () => { const [busy, set] = useState(true); window.__whole = () => set(false); return h(A.Message, { title: "Assistant", busy, meta: "10:06" }, "Three"); };
  window.Ask = () => { const [answer, set] = useState(); return h(A.Question, { id: "q", title: "Send it?", answer, options: [{ value: "no", label: "Don’t send" }, { value: "yes", label: "Send", accent: true }], onAnswer: (a) => { window.__log.push(a); return new Promise((done, fail) => { window.__done = () => { set("Sent by Anna"); done(); }; window.__fail = () => fail(new Error()); }); } }, "The draft"); }; });
await render("h(window.Reply)");
check("message: while it is written it has dots and no time", (await page.getByRole("status", { name: "Writing" }).count()) === 1 && !(await page.innerText("#root")).includes("10:06"));
await page.evaluate(() => window.__whole());
await page.waitForTimeout(100);
check("message: says when it is whole", (await texts("[role=status]")).includes("The answer is complete") && (await page.innerText("#root")).includes("10:06"));
await render("h(window.Ask)");
await page.evaluate(() => { window.__log = []; });
const last = () => page.evaluate(() => JSON.stringify(window.__log));
await page.getByRole("button", { name: "Send", exact: true }).press("Enter");
await page.getByRole("button", { name: "Don’t send" }).click();
check("question: an option is the answer, and only one is sent", (await last()) === '[{"values":["yes"],"text":""}]', await last());
await page.evaluate(() => { window.__fail(); window.__log = []; });
await page.getByRole("button", { name: "In my own words" }).click();
await page.waitForTimeout(100);
check("question: one's own words get a box with the focus in it, and no Send beside it that means something else", (await page.evaluate(() => document.activeElement.tagName)) === "TEXTAREA" && (await page.getByRole("button", { name: "Send", exact: true }).count()) === 0);
await page.keyboard.press("Enter");
check("question: nothing written is no answer", (await last()) === "[]" && (await page.getByRole("button", { name: "Answer", exact: true }).isDisabled()));
await page.keyboard.type(" Ask Erik first ");
await page.keyboard.press("Enter");
check("question: what one writes is the answer", (await last()) === '[{"values":[],"text":"Ask Erik first"}]', await last());
await page.evaluate(() => window.__fail());
await page.waitForTimeout(100);
check("question: when it fails, the words are still there", (await page.locator("textarea").inputValue()) === " Ask Erik first " && (await page.getByRole("button", { name: "Answer", exact: true }).isEnabled()));
await page.getByRole("button", { name: "Back" }).press("Enter");
check("question: the way back leads to the options, and the focus stays", (await page.evaluate(() => document.activeElement.textContent)).includes("In my own words"));
await page.getByRole("button", { name: "Send", exact: true }).press("Enter");
await page.evaluate(() => window.__done());
// What it held fades out over the answer: until then it is there twice.
await page.waitForFunction(() => !document.querySelector("[data-adv-passing]"));
await page.waitForTimeout(100);
check("question: answered, it is one line, announced, and the focus stays with it", (await texts("[role=status]")).includes("Sent by Anna") && !(await page.getByText("The draft").isVisible()) && (await page.evaluate(() => document.activeElement.id)) === "q", await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80)));
await page.getByRole("button", { name: "Send it?" }).click();
await page.waitForTimeout(500);
check("question: what it was about can be opened", await page.getByText("The draft").isVisible());
await render("h(A.Question, {title:'Which way?', onAnswer:(a) => { window.__log.push(a); }, options:[{value:'a', label:'Bring in Sofia', description:'Free from Monday', accent:true}, {value:'b', label:'A new date'}]})");
await page.evaluate(() => { window.__log = []; });
check("question: options with a description are rows, and the suggested one says so", (await page.getByRole("listitem").count()) === 2 && (await page.getByText("Suggested").count()) === 1);
await page.getByRole("button", { name: /A new date/ }).click();
check("question: a row is an answer", (await last()) === '[{"values":["b"],"text":""}]', await last());
await page.setViewportSize({ width: 320, height: 700 });
await render("h(A.Question, {title:'Which way?', onAnswer:() => {}, options:[{value:'a', label:'Bring in Sofia', description:'Free from 2027 / 01 / 11. Both can be done on time, and the client does not have to be asked.', accent:true}]})");
check("question: what an option leads to is never cut off", await page.getByText("Free from").evaluate((e) => e.scrollHeight <= e.clientHeight + 1 && e.clientHeight > 50));
await page.setViewportSize({ width: 1280, height: 800 });
await render("h(A.Question, {title:'Which ones?', multiple:true, onAnswer:(a) => { window.__log.push(a); }, options:[{value:'a', label:'One'}, {value:'b', label:'Two'}, {value:'c', label:'Three'}]})");
await page.evaluate(() => { window.__log = []; });
await page.getByRole("checkbox", { name: "Three" }).click();
await page.getByRole("checkbox", { name: "One" }).click();
await page.getByRole("button", { name: "Answer", exact: true }).click();
check("question: several go together, in the order they stand", (await last()) === '[{"values":["a","c"],"text":""}]', await last());
await render("h(A.Question, {title:'What is it for?', onAnswer:() => {}})");
check("question: without options the box is there from the start", (await page.getByRole("textbox").count()) === 1);

await render("h(A.Question, {title:'Which way?', hideOwnWords:true, onAnswer:(a) => { window.__log.push(a); }, options:[{value:'a', label:'Bring in Sofia', description:'Free from Monday'}, {value:'b', label:'A new date'}]})");
check("question: without one's own words, only the options are there", (await page.getByRole("button").count()) === 2 && (await page.getByRole("textbox").count()) === 0);

/* The answers above the message box: one place to write, and no way to approve by mistake. */
await page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense;
  window.Bar = ({ lines = 0 }) => { const [open, set] = useState(true); return h(A.Page, { title: "Talk" }, Array.from({ length: lines }, (_, i) => h(A.Text, { key: i }, `Line ${i}`)), h(A.MessageBar, { label: "Ask", opensAtTop: true, onSend: (t) => { window.__log.push(t); },
    actionsAbove: open && h(A.Answers, { title: "Send it?", options: [{ value: "no", label: "Don’t send" }, { value: "yes", label: "Send it", accent: true }], onAnswer: (a) => { window.__log.push(a); return new Promise((done, fail) => { window.__done = () => { set(false); done(); }; window.__fail = () => fail(new Error()); }); } }) })); }; });
await render("h(window.Bar)");
await page.evaluate(() => { window.__log = []; });
const option = (name = "Send it") => page.getByRole("group", { name: "Send it?" }).getByRole("button", { name, exact: true });
const barTall = () => page.$eval("[data-adv-message-bar]", (e) => e.offsetHeight);
{ const before = await barTall();
  await page.fill("textarea", "Ask Erik first");
  check("answers: off while there is a message, and one hears how to get them back", (await option().isDisabled()) && (await page.getByRole("group", { name: "Send it?" }).evaluate((e) => document.getElementById(e.getAttribute("aria-describedby"))?.textContent.startsWith("Clear your message"))));
  check("answers: the bar keeps its height when one starts to write", (await barTall()) === before, `${before} → ${await barTall()}`); }
await page.press("textarea", "Enter");
check("answers: words go as a message and are not an answer", (await last()) === '["Ask Erik first"]', await last());
check("answers: a second press, right after the message is sent, is no answer", await option().isDisabled());
await page.waitForTimeout(1100);
check("answers: they are back a second after the message is sent", await option().isEnabled());
await page.evaluate(() => { window.__log = []; });
await option().press("Enter");
await option("Don’t send").click();
check("answers: one option is sent, in the form of a Question", (await last()) === '[{"values":["yes"],"text":""}]', await last());
await page.evaluate(() => window.__fail());
await page.waitForTimeout(50);
check("answers: when it fails, they can be chosen again", await option().isEnabled());
await option().press("Enter");
await page.evaluate(() => window.__done());
await page.waitForTimeout(100);
check("answers: once answered, the focus stays in the bar", await page.evaluate(() => !!document.activeElement.closest("[data-adv-message-bar]")), await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80)));
await render("h(window.Bar, {key:'long', lines:80})");
await page.waitForTimeout(200);
{ const at = () => page.evaluate(() => scrollY);
  check("message bar: opensAtTop starts at the top", (await at()) === 0, `${await at()}`);
  await page.fill("textarea", "More");
  await page.press("textarea", "Enter");
  await page.waitForTimeout(200);
  check("message bar: opensAtTop goes to the end with a message of one's own", (await at()) > 500, `${await at()}`); }

/* One box: the question, its answers, and the field under them. It is as wide as the page above it, and low.
   Four answers stand beside the question where they fit in the 704px of the column, and else on one line under it. */
const oneBox = (options) => `h(A.Page, {title:'Talk'}, h(A.Section, {title:'Facts', surface:'outline'}, 'x'), h(A.MessageBar, {label:'What has to change first?', onSend(){}, actionsAbove:h(A.Answers, {title:'Approve this change?', options:${options}, onAnswer(){}})}))`;
const yes = "[{value:'yes', label:'Approve', accent:true}]", four = "['Liquidity', 'Large exposures', 'Capital', 'All of them'].map((label, i) => ({value:label, label, accent:i === 3}))";
for (const [width, one, more] of [[1920, 125, 140], [1100, 125, 140], [626, 125, 190], [390, 125, 240]]) {
  await page.setViewportSize({ width, height: 900 });
  for (const [name, options, most] of [["one answer", yes, one], ["four answers", four, more]]) {
    await render(oneBox(options));
    const m = await page.$eval("[data-adv-message-bar]", (e) => { const at = (el) => el.getBoundingClientRect(), box = at(e.firstElementChild), field = at(e.querySelector("textarea")), answers = [...e.querySelectorAll("[data-adv-answers] button")].map(at), above = at(e.previousElementSibling), title = at(e.querySelector("[data-adv-answers] > span"));
      return { edges: Math.abs(field.left - above.left) + Math.abs(answers.at(-1).right - above.right), wide: box.width, under: answers.every((r) => r.bottom <= field.top), inside: answers.every((r) => r.right <= box.right && r.left >= box.left), line: title.top < answers[0].bottom && title.right <= answers[0].left, foot: innerHeight - at(e).bottom, tall: e.offsetHeight }; });
    check(`message bar: at ${width}px, ${name} and the field are one box with the edges of the page`, m.edges <= 32 && m.wide <= 1920 && m.under && m.inside && m.foot <= 8, JSON.stringify(m));
    check(`message bar: at ${width}px, the box with ${name} is low`, m.tall <= most && (options !== yes || m.line), JSON.stringify(m));
  }
}
/* What stands before Send keeps clear of it. */
for (const [name, on] of [["a mouse", { page, render }], ["touch", touch]]) {
  await on.render("h(A.Page, {title:'Talk'}, h(A.MessageBar, {label:'Ask', onSend(){}, onStop(){}, actionsAfter:h(A.Dictation, {onStart: async () => {}, onStop: async () => '', onDiscard(){}})}))");
  await on.page.fill("textarea", "Why?");
  const gaps = await on.page.$$eval("[data-adv-message-bar] button", (all) => all.map((b) => b.getBoundingClientRect()).map((r, i, rects) => (i ? r.left - rects[i - 1].right : 8)));
  check(`message bar: with ${name}, the microphone, Stop and Send have 8px between them`, gaps.length === 3 && gaps.every((gap) => Math.abs(gap - 8) < 0.1), JSON.stringify(gaps));
}
/* An answer and Send are never in one place, and nothing moves. */
for (const width of [1100, 390]) {
  await page.setViewportSize({ width, height: 800 });
  await render(oneBox(yes));
  const approve = page.getByRole("button", { name: "Approve", exact: true }), send = page.getByRole("button", { name: "Send", exact: true });
  const height = await barTall(), at = await approve.boundingBox();
  check(`message bar: at ${width}px, with nothing written there is only the answer to press`, (await send.count()) === 0);
  await page.fill("textarea", "Why?");
  const [a, b] = [await approve.boundingBox(), await send.boundingBox()];
  check(`message bar: at ${width}px, nothing moves when one starts to write, and Send is not where the answer is`, same(a, at) && a.y + a.height <= b.y && (await barTall()) === height && (await approve.isDisabled()), JSON.stringify([at, a, b]));
  await send.click();
  check(`message bar: at ${width}px, the focus is in the box once the message is sent`, (await page.evaluate(() => document.activeElement.tagName)) === "TEXTAREA");
}
await render("h(A.Page, {title:'Talk'}, h(A.MessageBar, {label:'Ask', onSend(){}, actionsAbove:h(A.ToggleGroup, {'aria-label':'To', defaultValue:['a']}, h(A.ToggleGroupItem, {value:'a'}, 'This question'), h(A.ToggleGroupItem, {value:'b'}, 'New task'))}))");
await page.fill("textarea", "Why?");
check("message bar: on a phone, the choice of whom a message is to stays while one writes", await page.getByRole("button", { name: "New task" }).isVisible());
await page.setViewportSize({ width: 1280, height: 800 });

/* The actions of the top bar: a filled one stands inside their ground, on touch screens too. */
for (const [name, on] of [["a mouse", { page, render }], ["touch", touch]]) {
  await on.render("h(A.AppShell, {title:'Tasks', actions:h(React.Fragment, null, h(A.Button, {size:'sm', variant:'secondary'}, 'Talk'), h(A.Button, {size:'sm', variant:'ghost'}, 'Other work'))}, h(A.Page, {title:'x'}))");
  const m = await on.page.$eval("[data-adv-actions]", (e) => { const r = e.getBoundingClientRect(), b = e.querySelector("button").getBoundingClientRect(), hit = (y) => e.querySelector("button").contains(document.elementFromPoint(b.left + b.width / 2, y));
    return { room: [b.left - r.left, b.top - r.top, r.bottom - b.bottom], height: r.height, reach: hit(r.top + 1) && hit(r.bottom - 1) }; });
  check(`top bar: with ${name}, a filled action has the same room on every side`, m.room.every((room) => Math.abs(room - byLook(4, 0)) < 0.6), JSON.stringify(m));
  if (byLook(true, false)) check(`top bar: with ${name}, the actions keep clear of the top of the screen`, (await on.page.$eval("[data-adv-actions]", (e) => e.getBoundingClientRect().top)) >= 7);
  await on.render("h(A.AppShell, {title:'Tasks', actions:h(React.Fragment, null, h('div', {role:'status'}, h(A.Text, null, 'Connecting to the voice service, please wait a little while longer until it has started')), h(A.Button, {size:'sm', variant:'secondary'}, 'Stop'), h(A.Button, {variant:'ghost'}, 'Other work'))}, h(A.Page, {title:'x'}))");
  check(`top bar: with ${name}, words beside the actions don't make the page wider`, await on.page.evaluate(() => { const last = [...document.querySelectorAll("[data-adv-actions] button")].pop().getBoundingClientRect(); return document.documentElement.scrollWidth <= document.documentElement.clientWidth && last.right <= innerWidth && last.height < 50; }));
  if (name === "touch") check("top bar: on touch screens an action is pressed over 48px", m.height === 48 && m.reach, JSON.stringify(m));
}

await render(`h(A.CodeBlock, {title:'Answer', lines:3, code:Array.from({length:9}, (_, i) => 'line ' + i).join('\\n')})`);
check("code block: shows the first lines", (await page.locator("pre").innerText()).split("\n").length === 3);
await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t) => { if (window.__refuse) throw new Error(); window.__log.push([t.split("\n").length]); } } }); });
await page.getByRole("button", { name: "Copy: Answer" }).click();
await page.waitForTimeout(100);
check("copy button: copies all of it, and says so", same(await log(), [[9]]) && (await texts("[role=status]")).includes("Copied"));
await page.evaluate(() => { window.__refuse = true; });
await page.getByRole("button", { name: "Copy: Answer" }).click();
await page.waitForTimeout(100);
check("copy button: says when the browser refused", (await texts("[role=status]")).includes("Could not copy"));
await page.getByRole("button", { name: "Show all 9 lines" }).click();
check("code block: the button shows the rest", (await page.locator("pre").innerText()).split("\n").length === 9);

await render("h('div', {style:{width:390}}, h(A.Page, {title:'Talk'}, h(A.MessageBar, {label:'Ask about this invoice, or say what should be changed before it is approved', onSend(){}})))");
{
  const field = await page.$eval("textarea", (e) => ({ wide: e.scrollWidth - e.clientWidth, x: getComputedStyle(e).overflowX, end: getComputedStyle(e).textOverflow, h: e.offsetHeight }));
  check("message bar: a label too long for the line ends in an ellipsis, with nothing to scroll sideways", field.wide === 0 && field.x === "hidden" && field.end === "ellipsis" && field.h < 60, JSON.stringify(field));
}

{
  const bar = (width, actions = "") => `h('div', {style:{width:${width}}}, h(A.Page, {title:'Talk'}, h(A.MessageBar, {label:'Ask', onSend(){}, ${actions} actionsAfter:h(A.Dictation, {onStart: async () => {}, onStop: async () => '', onDiscard(){}})})))`;
  const at = () => page.evaluate(() => { const box = (e) => e.getBoundingClientRect(), row = box(document.querySelector("[data-adv-write-row]")), field = box(document.querySelector("textarea")), send = box(document.querySelector("button[aria-label=Send]")); return { share: field.width / row.width, over: send.top >= field.bottom - 1, end: Math.round(row.right - send.right), focus: document.activeElement.tagName }; });
  for (const actions of ["", "actions:h(A.Button, {variant:'ghost', icon:'attach_file', 'aria-label':'Attach'}),"]) {
    await render(bar(390, actions));
    await page.fill("textarea", "Short");
    const short = await at();
    await page.locator("textarea").pressSequentially(" words that need more than the one line they have here");
    const long = await at();
    check("message bar: in a narrow place, more than a line of words has the whole width, over the buttons", !short.over && long.over && long.share > 0.98 && long.end === short.end && long.focus === "TEXTAREA", JSON.stringify([short, long]));
    await page.fill("textarea", "Short");
    const stays = await at();
    await page.fill("textarea", "");
    check("message bar: it goes back to one line when it is empty", stays.over && !(await at()).over);
  }
  await render(bar(900));
  await page.fill("textarea", "Words ".repeat(60));
  check("message bar: in a wide place the buttons stay beside the words", !(await at()).over);
}

await render(`h(A.Page, {title:'Talk'}, h(A.MessageBar, {label:'Ask', onSend:(t) => log(t), onStop:() => log('stop')}))`);
check("message bar: while someone answers, stop is in the place of send", (await page.getByRole("button", { name: "Stop" }).count()) === 1 && (await page.getByRole("button", { name: "Send" }).count()) === 0);
await page.fill("textarea", "More");
await page.getByRole("button", { name: "Send" }).click();
await page.getByRole("button", { name: "Stop" }).click();
check("message bar: one can still send, and stop", same(await log(), [["More"], ["stop"]]) && (await page.evaluate(() => document.activeElement.tagName)) === "TEXTAREA");
await render(`h(A.Page, {title:'Talk'}, h(A.MessageBar, {label:'Ask', onSend:(t) => log(t), attachments:h(A.Attachment, {name:'a.pdf', onRemove:() => log('off')})}))`);
await page.getByRole("button", { name: "Remove a.pdf" }).click();
await page.getByRole("button", { name: "Send" }).click();
check("message bar: a file can go without words", same(await log(), [["off"], [""]]));

await render(`h(A.FileUpload, {label:'Add documents', multiple:true, onFilesAdd:(f) => log(f.map((x) => x.name)), onRemove:(id) => log(id), files:[{id:'a', name:'a.pdf', progress:40}, {id:'b', name:'b.zip', error:'Add a PDF.'}]})`);
await page.setInputFiles("input[type=file]", [{ name: "x.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") }, { name: "y.pdf", mimeType: "application/pdf", buffer: Buffer.from("y") }]);
await page.waitForTimeout(100);
check("file upload: reports the chosen files", same(await log(), [[["x.pdf", "y.pdf"]]]));
check("file upload: the field is named by its label", (await page.getByLabel("Add documents").count()) === 1);
check("file upload: shows how far a file has come, and what went wrong", (await page.getByRole("progressbar", { name: "a.pdf" }).getAttribute("aria-valuenow")) === "40" && (await page.getByRole("alert").innerText()) === "Add a PDF.");
await page.getByRole("button", { name: "Remove b.zip" }).click();
check("file upload: removes by id", same(await log(), [["b"]]));
await page.evaluate(() => { const data = new DataTransfer(); data.items.add(new File(["z"], "z.pdf")); document.querySelector("#root label").dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: data })); });
check("file upload: takes dropped files", same(await log(), [[["z.pdf"]]]));

const cases = (width) => `h('div', {style:{width:${width}}}, h(A.DataTable, {selectable:true, getRowId:(r) => r.id, getRowHref:(r) => '#case-' + r.id, data:[{id:'1', t:'Readiness', c:'Nordic Bank', o:'Anna', s:'Late', h:4}, {id:'2', t:'Validation', c:'Fjord Invest', o:'Jonas', s:'On track', h:5}], columns:[{accessorKey:'c', header:'Client', meta:{stacked:'description'}}, {accessorKey:'t', header:'Case', meta:{stacked:'title'}}, {accessorKey:'o', header:'Lead', meta:{stacked:'description'}}, {accessorKey:'s', header:'State', meta:{stacked:'trailing'}}, {accessorKey:'h', header:'Hours', meta:{stacked:'hidden'}}, {id:'m', header:'Actions', enableSorting:false, meta:{actions:true}, cell:() => h(A.Button, {size:'sm', variant:'ghost', icon:'more_vert', 'aria-label':'Actions', onClick:() => log('menu')})}]}))`;
await render(cases(1000));
check("data table: the title of a row leads to its page", same(await page.locator("tbody a").evaluateAll((all) => all.map((a) => [a.textContent, a.getAttribute("href")])), [["Readiness", "#case-1"], ["Validation", "#case-2"]]));
await render(cases(360));
{
  const at = (text) => page.getByRole("cell", { name: text, exact: true }).locator("> *").first().evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { x: b.x, y: b.y, right: b.right, bottom: b.bottom }; });
  const [title, state, client, lead] = [await at("Readiness"), await at("Late"), await at("Nordic Bank"), await at("Anna")];
  check("data table: on a phone a row is a title with its state beside it, and one line under them", Math.abs(title.y - state.y) < 4 && title.right < state.x && client.y >= title.bottom && Math.abs(client.y - lead.y) < 2 && client.right < lead.x, JSON.stringify([title, state, client, lead]));
  check("data table: on a phone a hidden column is not there, nor is its header", (await page.getByText("Hours").filter({ visible: true }).count()) === 0 && !(await page.locator("tbody").innerText()).includes("4"));
  const row = await box(page, "tbody tr");
  await page.mouse.click(client.x + 4, client.bottom - 4);
  check("data table: on a phone the whole row leads to its page", (await page.evaluate(() => location.hash)) === "#case-1" && row.h < 80, `${row.h}`);
  await page.evaluate(() => { history.replaceState(null, "", location.pathname); });
  await page.getByRole("button", { name: "Actions" }).first().click();
  await page.getByRole("checkbox").nth(1).click();
  check("data table: its menu and checkbox stay targets of their own", same(await log(), [["menu"]]) && (await page.evaluate(() => location.hash)) === "" && (await page.locator("tbody tr[aria-selected=true]").count()) === 1);
}

await render(cases(360).replace("selectable:true,", "selectable:true, loading:true, pageSize:2,").replace(/data:\[.*?\], columns/, "data:[], columns"));
check("data table: on a phone a loading row is as high as a row", Math.abs((await box(page, "tbody tr")).h - await (async () => { await render(cases(360)); return (await box(page, "tbody tr")).h; })()) < 2);

/* Totals: of what matches, on every page, and named for it. */
await page.evaluate(() => {
  const h = React.createElement, A = window.Advisense, sum = (key) => (rows) => String(rows.reduce((all, r) => all + r[key], 0));
  const data = [["Fees", "Open", 10, 11], ["Travel", "Open", 20, 21], ["Licences", "Closed", 30, 31]].map(([n, s, b, a]) => ({ n, s, b, a }));
  window.Cost = ({ width = 900, budget = sum("b"), ...more }) => h("div", { style: { width } }, h(A.DataTable, { selectable: true, searchPlaceholder: "Search", getRowId: (r) => r.n, data, columns: [
    { accessorKey: "n", header: "Account", meta: { stacked: "title" } }, { accessorKey: "s", header: "Period", meta: { stacked: "description" } },
    { accessorKey: "b", header: "Budget", meta: { numeric: true, stacked: "hidden", total: budget } }, { accessorKey: "a", header: "Actual", meta: { numeric: true, stacked: "trailing", total: sum("a") } }], ...more }));
});
{
  const foot = () => page.evaluate(() => [...document.querySelectorAll("tfoot :is(th, td)")].map((c) => c.innerText.trim()).filter(Boolean));
  await render("h(Cost)");
  check("data table: a total row under the rows", same(await foot(), ["Total", "60", "63"]) && (await page.locator("tfoot th[scope=row]").count()) === 1, JSON.stringify(await foot()));
  const edges = await page.evaluate(() => { const right = (e) => { const r = document.createRange(); r.selectNodeContents(e.querySelector("div")); return r.getBoundingClientRect().right; }; const last = (part) => [...document.querySelectorAll(`${part} tr:first-child td`)].at(-1); return [right(last("tbody")), right(last("tfoot"))]; });
  check("data table: a total ends where its figures end", Math.abs(edges[0] - edges[1]) < 1, JSON.stringify(edges));
  await page.getByRole("checkbox").nth(1).click();
  check("data table: a selection leaves the total", same(await foot(), ["Total", "60", "63"]));
  await page.fill("input[type=search]", "open");
  check("data table: the total follows the search and says of how many rows it is", same(await foot(), ["Total of 2 rows", "30", "32"]), JSON.stringify(await foot()));
  await page.fill("input[type=search]", "nothing");
  check("data table: no rows, no total", (await foot()).length === 0);
  await render("h(Cost, {pageSize:2})");
  check("data table: the total is of every page", same(await foot(), ["Total of 3 rows", "60", "63"]), JSON.stringify(await foot()));
  await render("h(Cost, {rowCount:40, budget:'900'})");
  check("data table: with server data only a finished total is shown", same(await foot(), ["Total of 40 rows", "900"]), JSON.stringify(await foot()));
  await render("h(Cost, {loading:true, data:[]})");
  check("data table: while the first rows load, the total is not 0", same((await foot()).map((x) => x.replace(/\u200b/g, "")).filter(Boolean), ["Total"]), JSON.stringify(await foot()));
  await render("h(Cost, {width:360})");
  const at = (n) => page.locator("tfoot").locator("th, td").nth(n).evaluate((e) => { const b = e.getBoundingClientRect(); return { y: b.y, bottom: b.bottom, h: b.height, label: getComputedStyle(e, "::before").content }; });
  const [name, budget, actual] = [await at(1), await at(2), await at(3)];
  check("data table: on a phone every total has its label, also of a hidden column", budget.h > 0 && budget.y >= name.bottom && actual.y >= budget.bottom && budget.label.includes("Budget") && actual.label.includes("Actual"), JSON.stringify([name, budget, actual]));
  await render("h(Cost, {width:360, budget:null})");
  const [only, beside] = [await at(1), await at(2)];
  check("data table: on a phone one total stands beside its name", Math.abs(only.y - beside.y) < 2, JSON.stringify([only, beside]));
}
await render(`h(A.Table, {getRowId:(r) => r.a, data:[{a:'x', b:2}, {a:'y', b:3}], columns:[{key:'a', header:'A', total:'Net result'}, {key:'b', header:'B', numeric:true, total:(rows) => rows.length}]})`);
check("table: totals, and a name of its own for the row", same(await page.locator("tfoot :is(th, td)").allInnerTexts(), ["Net result", "2"]));

/* Columns that say nothing come first in the data here, so the order on screen is the table's own work. */
await render(`h('div', {style:{width:360}}, h(A.DataTable, {selectable:true, getRowId:(r) => r.n, data:[{a:'1,240', n:'Fees', v:'2.4%', s:'Open'}], columns:[{accessorKey:'a', header:'Amount', meta:{numeric:true}}, {id:'m', header:'Actions', enableSorting:false, meta:{actions:true}, cell:() => h(A.Button, {size:'sm'}, 'Review invoice')}, {accessorKey:'n', header:'Account', meta:{stacked:'title'}}, {accessorKey:'s', header:'State', meta:{stacked:'trailing'}}, {accessorKey:'v', header:'Change', meta:{numeric:true}}]}))`);
{
  const at = async (column) => { const b = await page.locator("tbody td").nth(column).boundingBox(); return { x: b.x, y: b.y, bottom: b.y + b.height }; };
  const [title, state, amount, change, action] = [await at(3), await at(4), await at(1), await at(5), await at(2)];
  check("data table: on a phone, columns without a place follow the title as label and value, and actions end the row", Math.abs(title.y - state.y) < 4 && amount.y >= title.bottom && change.y >= amount.bottom && amount.x === title.x && change.x === title.x && action.y >= change.bottom, JSON.stringify([title, state, amount, change, action]));
}

await render(`h(A.AppShell, {title:'Nordic Bank', titleMenu:h(A.DropdownMenuItem, {onClick:() => log('fjord')}, 'Fjord Invest'), navigation:${nav}}, h(A.Page, {title:'Sign in', position:'center', id:'mid'}, 'x'))`);
await page.getByRole("button", { name: "Nordic Bank" }).click();
await page.getByRole("menuitem", { name: "Fjord Invest" }).click();
check("shell: the title opens the menu under it", same(await log(), [["fjord"]]));
{ const head = await box(page, "#mid header"); check("page: in the middle of the screen", head.y > 250 && head.y < 500, String(head.y)); }

{
  const height = () => page.$eval("tbody tr", (e) => e.getBoundingClientRect().height);
  await render(cases(1000));
  const normal = await height();
  await page.evaluate(() => document.documentElement.setAttribute("data-adv-density", "compact"));
  const compact = await height();
  await page.evaluate(() => document.documentElement.removeAttribute("data-adv-density"));
  check("density: compact rows are lower", compact < normal - 4, `${normal} ${compact}`);
  await touch.render(cases(1000));
  const [before, after] = await touch.page.evaluate(() => { const h = () => document.querySelector("tbody tr").getBoundingClientRect().height; const a = h(); document.documentElement.setAttribute("data-adv-density", "compact"); const b = h(); document.documentElement.removeAttribute("data-adv-density"); return [a, b]; });
  check("density: a touch screen keeps its rows", before === after, `${before} ${after}`);
}

/* ---- What our own parts share with each other ---- */
{
  const box = (at) => page.$eval(at, (e) => { const r = e.getBoundingClientRect(); return { top: r.top, width: r.width, bottom: innerHeight - r.bottom, pad: getComputedStyle(e).paddingLeft }; });
  await render(`h(A.Popover, {defaultOpen:true}, h(A.PopoverTrigger, null, 'o'), h(A.PopoverContent, {size:'content'}, h('div', {style:{width:150, height:40}})))`);
  const wide = await box("[role=dialog]");
  check("popover: size content is as wide as what is in it", wide.width >= 150 && wide.width < 156 && wide.pad === "0px", JSON.stringify(wide));
  for (const [name, el] of [["dialog, placement top", "h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, {placement:'top'}, h(A.DialogTitle, null, 'Find')))"], ["command dialog", "h(A.CommandDialog, {open:true, onOpenChange(){}, groups:[]})"]]) {
    await render(el);
    await page.waitForTimeout(300);
    const top = await box("[role=dialog]");
    check(`${name}: near the top, 560px wide`, Math.abs(top.top - 96) < 2 && top.width === 560, JSON.stringify(top));
  }
}

/* ---- Agents first: a change in Facts, work given from the Command, a bar on a page without messages ---- */
await render(`h(A.Facts, {items:[{label:'Due', before:'March', value:'May'}, {label:'Owner', value:'Anna'}]})`);
check("facts: a change shows what was and what it becomes, also to a screen reader", same([await texts("del"), await texts("ins")], [["Before: March"], ["After: May"]]), JSON.stringify([await texts("del"), await texts("ins")]));
await render(`h(A.Command, {onAsk:(t) => log('ask', t), groups:[{label:'Go', items:[{value:'a', label:'Alpha', onClick(){ log('alpha'); }}]}]})`);
check("command: nothing to ask before something is written", (await page.locator("[role=option]").count()) === 1);
await page.fill("#root input", "alp");
await page.waitForTimeout(100);
await page.keyboard.press("Enter");
check("command: what was found comes before asking", same(await log(), [["alpha"]]) && (await page.locator("[role=option]").count()) === 2);
await page.fill("#root input", "  Write to Lars ");
await page.waitForTimeout(100);
await page.keyboard.press("Enter");
check("command: with nothing found, Enter gives the words to an agent", same(await log(), [["ask", "Write to Lars"]]));
const longPage = (first) => `h(A.Page, {title:'For you'}, ${first}, ...Array.from({length:30}, (_, i) => h(A.Section, {key:i, title:'Part ' + i}, 'Text')), h(A.MessageBar, {opensAtTop:true, label:'What do you need done?', onSend(){}}))`;
for (const [name, first, there] of [["without messages", "h(A.Text, null, 'Hi')", 0], ["with one", "h(A.Message, {title:'Agent'}, 'Hi')", 1]]) {
  await render(longPage(first));
  check(`message bar: the way to the newest message on a page ${name}`, (await page.locator("[aria-label='To the newest message']").count()) === there);
}

/* ---- An age stands where a time does, and a state can be said ---- */
await render(`h('div', {style:{width:400}}, h(A.List, null, h(A.ListItem, {title:'Row', meta:h(React.Fragment, null, 'Anna · ', h(A.Age, {date:Date.now() - 5 * 3600e3}))})), h(A.Entry, {title:'Anna', meta:h(A.Age, {date:Date.now()})}, 'Hi'), h(A.Announce, null, 'Listening'))`);
check("age: stands in meta, after a word and on its line", (await page.$eval("li time, [role=listitem] time", (e) => e.parentElement.innerText)) === "Anna · 5 h" && (await page.locator("time").count()) === 2);
check("announce: a status that takes no room", await page.getByRole("status").evaluate((e) => e.textContent === "Listening" && e.getBoundingClientRect().height <= 1));

/* ---- One frame for all apps: the end of the top bar ---- */
const framed = (extra = "") => `h(A.AppShell, {title:'Tasks', view:'Work', homeHref:'#home', navigation:${nav}, actions:h(A.Button, {variant:'ghost', icon:'mic', 'aria-label':'Talk'}), search:{groups:[{label:'Go', items:[{value:'a', label:'Alpha', onClick(){ log('alpha'); }}]}]}, apps:[{label:'Tasks', icon:'rate_review', href:'#tasks', current:true}, {label:'Risks', icon:'warning', href:'#risks'}], account:{name:'Anna Lindqvist', menu:h(A.DropdownMenuItem, null, 'Settings'), onSignOut(){ log('out'); }}}, h(A.Page, {title:'Work'}, h(A.Input, {'aria-label':'Free'}), ${extra || "null"}))`;
const barNames = () => page.$$eval("[data-adv-actions] > *", (els) => els.map((e) => (e.matches("[aria-label]") ? e : e.querySelector("[aria-label]"))?.getAttribute("aria-label")));
const items = () => page.$$eval("[role=menuitem]", (els) => els.map((e) => [e.querySelector("span:not([aria-hidden])")?.textContent.trim(), e.getAttribute("href"), e.getAttribute("aria-current")]));
await render(framed());
check("frame: the app's own first, then search, the apps and the person", same(await barNames(), ["Talk", "Search", "Your apps", "Anna Lindqvist"]), JSON.stringify(await barNames()));
check("frame: the browser's tab names what is open", (await page.title()) === "Work · Tasks", await page.title());
await page.click("[aria-label='Your apps']");
await page.waitForSelector("[role=menuitem]");
check("frame: Home first, then the apps, with the open one marked", same(await items(), [["Home", "#home", null], ["Tasks", "#tasks", "page"], ["Risks", "#risks", null]]), JSON.stringify(await items()));
await page.keyboard.press("Escape");
await page.waitForSelector("[role=menuitem]", { state: "detached" });
await page.click("[data-adv-actions] [aria-label='Anna Lindqvist']");
await page.waitForSelector("[role=menuitem]");
check("frame: the person's menu ends in Sign out", same((await items()).map(([label]) => label), ["Settings", "Sign out"]), JSON.stringify(await items()));
await page.click("[role=menuitem]:has-text('Sign out')");
check("frame: Sign out reaches the app", same(await log(), [["out"]]));
/* ---- The side column: the top bar is its head, and it can be collapsed ---- */
await page.setViewportSize({ width: 1440, height: 900 });
await render(framed().replace("search:{", "primaryAction:null, search:{"));
const where = (selector) => page.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom }; }, selector);
const settled = () => page.waitForFunction(() => !document.getAnimations().some((a) => a.timeline instanceof DocumentTimeline && a.playState === "running"));
const topEnd = await where("[data-adv-actions]"), sideColumn = await where("aside"), pageAt = await where("main");
check("column: the actions stand in it, over the destinations", topEnd.right < 240 && topEnd.bottom <= sideColumn.y && pageAt.x === 240 && pageAt.y === 0, JSON.stringify([topEnd, sideColumn, pageAt]));
check("column: without a main action there is no gap over the destinations", (await where("aside a")).y - topEnd.bottom <= 24, String((await where("aside a")).y - topEnd.bottom));
check("column: the search says its name", (await page.$eval("[data-adv-actions] [aria-label=Search]", (e) => getComputedStyle(e, "::before").content)).includes("Search"));
const foldAt = await where("[aria-label='Collapse sidebar']");
await page.click("[aria-label='Collapse sidebar']");
await settled();
check("column: collapsed, the rail takes its place and the page the room", !(await where("aside")) && (await where("nav a")).right <= 96 && (await where("main")).x === 96, JSON.stringify(await where("main")));
check("column: the button keeps the focus, and stays under the pointer", (await page.evaluate(() => document.activeElement.getAttribute("aria-label"))) === "Expand sidebar" && Math.abs((await where("[aria-label='Expand sidebar']")).x - foldAt.x) < 18 && (await where("[aria-label='Expand sidebar']")).y === foldAt.y);
await render(framed());
check("column: the choice is remembered", (await where("main")).x === 96);
await page.keyboard.press("Control+k");
await page.waitForSelector("[role=dialog]");
check("column: the shortcut opens one search", (await page.$$("[role=dialog]")).length === 1);
await page.keyboard.press("Escape");
await page.waitForSelector("[role=dialog]", { state: "detached" });
await page.click("[aria-label='Expand sidebar']");
await settled();
check("column: and comes back", (await where("main")).x === 240 && !!(await where("aside")) && !(await page.$eval("[data-adv-shell]", (e) => e.style.overflowX)));
await render(framed().replace(`navigation:${nav}, `, ""));
check("column: an app without destinations has its bar across the window", (await where("header")).right > 1400 && !(await where("[aria-label='Collapse sidebar']")));
await render(framed().replace(/label:'[^']*'/, "label:'Requirements'"));
await page.setViewportSize({ width: 900, height: 900 });
check("rail: a name of twelve letters is not cut off", await page.evaluate(() => [...document.querySelectorAll("nav a > span:last-child")].filter((e) => e.getClientRects().length).every((e) => e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight + 1)));
await page.setViewportSize({ width: 1280, height: 800 });
await render(framed().replace("homeHref:'#home'", "homeHref:'#tasks'"));
await page.click("[aria-label='Your apps']");
await page.waitForSelector("[role=menuitem]");
check("frame: an app at the address of Home stands there once", same((await items()).map(([label]) => label), ["Tasks", "Risks"]), JSON.stringify(await items()));
const me = "[data-adv-actions] > :last-child";
for (const [who, name] of [["with a name", "name:'Anna Lindqvist'"], ["without a name", ""]]) {
  await render(framed().replace("name:'Anna Lindqvist', ", name && `${name}, `));
  const label = name ? "Anna Lindqvist" : "Your account";
  check(`frame: the person's menu ${who} is a button to a screen reader`, (await page.getByRole("button", { name: label, exact: true }).count()) === 1);
  for (const key of ["Enter", "Space", "ArrowDown"]) {
    await page.focus(me);
    await page.keyboard.press(key);
    check(`frame: ${key} opens the person's menu ${who}`, await page.waitForSelector("[role=menuitem]", { timeout: 2000 }).then(() => true, () => false));
    await page.keyboard.press("Escape");
    await page.waitForSelector("[role=menuitem]", { state: "detached" });
  }
}
await page.waitForSelector("[role=menuitem]", { state: "detached" });
await page.focus("[aria-label='Free']");
await page.keyboard.press("Control+k");
await page.waitForSelector("[role=dialog]");
await page.keyboard.type("alp");
await page.waitForTimeout(100);
await page.keyboard.press("Enter");
await page.waitForSelector("[role=dialog]", { state: "detached" });
check("frame: Ctrl K opens the search from anywhere, and it closes after a choice", same(await log(), [["alpha"]]));
check("frame: the focus goes back to where it was after a search", (await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Free");
const soon = await page.evaluate(async () => {
  document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true }));
  /* What the browser does between two keys at the very least: the microtasks. No frame has been drawn. */
  await null; await null; await null;
  return document.activeElement?.closest("[role=dialog]") ? document.activeElement.tagName : "outside";
});
check("frame: the search takes what is typed right after Ctrl K", soon === "INPUT", soon);
await page.keyboard.press("Escape");
await page.waitForSelector("[role=dialog]", { state: "detached" });
await render(framed("h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogTitle, null, 'Delete?')))"));
await page.waitForSelector("[role=dialog]");
await page.keyboard.press("Control+k");
await page.waitForTimeout(300);
check("frame: Ctrl K opens nothing over a dialog", (await page.locator("[role=dialog]").count()) === 1);
await render("h(A.AppShell, {title:'Home', homeHref:'#home', apps:[]}, h(A.DeadEnd, {kind:'noAccess'}))");
check("dead end: one heading, and the way to Home", same([await texts("h1"), await page.$$eval("main a", (e) => e.map((a) => [a.textContent, a.getAttribute("href")]))], [["This app isn’t open to you"], [["To Home", "#home"]]]));
await page.click("[aria-label='Your apps']");
await page.waitForSelector("[role=menuitem]");
check("frame: with no apps there is still Home, and it is the open one", same(await items(), [["Home", "#home", "page"]]), JSON.stringify(await items()));

/* ---- What is read, in all its states ---- */
const joinedUp = "(all) => all.join(', ')";
await render(`h('div', null, h(A.Loaded, {data:undefined, error:undefined, empty:'Nothing waits'}, ${joinedUp}))`);
check("loaded: on its way is said, and is not empty", (await texts("#root [role=status]")).includes("Loading") && !(await texts("#root")).join().includes("Nothing waits"));
await render(`h('div', null, h(A.Loaded, {data:[], error:undefined, empty:'Nothing waits'}, ${joinedUp}))`);
check("loaded: nothing in it", same(await texts("#root"), ["Nothing waits"]));
await render(`h('div', null, h(A.Loaded, {data:undefined, error:new Error('x'), empty:'Nothing waits', explain:() => 'No access', onRetry:() => { log('again'); return new Promise(() => {}); }}, ${joinedUp}))`);
check("loaded: a failed read says so, and never that there is nothing", (await texts("[role=alert]")).join().includes("could not be loaded") && (await texts("[role=alert]")).join().includes("No access") && !(await texts("#root")).join().includes("Nothing waits"));
await page.click("[role=alert] button");
check("loaded: trying again reaches the app, and the button is busy", same(await log(), [["again"]]) && (await page.locator("[role=alert] button[aria-busy=true]").count()) === 1);
await render(`h('div', null, h(A.Loaded, {data:['a', 'b'], error:new Error('x')}, ${joinedUp}))`);
check("loaded: a later failure keeps what was there", (await texts("#root")).join().includes("a, b") && (await texts("[role=alert]")).join().includes("may be old"));

/* ---- An answer that does not come through ---- */
for (const [name, el] of [["question", "A.Question"], ["answers", "A.Answers"]]) {
  await render(`h(${el}, {title:'Send it?', options:[{value:'no', label:'No'}, {value:'yes', label:'Send'}], onAnswer:() => Promise.reject(new Error('503')), explain:() => 'The mail server didn’t answer.'})`);
  await page.click("button:text-is('Send')");
  await page.waitForSelector("[role=alert]");
  check(`${name}: says why at the buttons, and stays open`, (await texts("[role=alert]")).join().includes("The mail server didn’t answer.") && (await page.locator("button:text-is('Send')").count()) === 1);
}

/* ---- A section that folds, three figures, links out of a text ---- */
await render("h(A.Section, {title:'Done', folds:'closed'}, h(A.Input, {'aria-label':'Kept'}))");
check("section: starts folded, its heading holds the button", !(await page.locator("[aria-label=Kept]").isVisible()) && (await page.getAttribute("h2 button", "aria-expanded")) === "false");
await page.click("h2 button");
await page.waitForTimeout(400);
check("section: opens", await page.locator("[aria-label=Kept]").isVisible());
for (const [width, rows] of [[340, 2], [900, 1]]) {
  await render(`h('div', {id:'grid', style:{width:${width}}}, h(A.Grid, {tile:'sm', gap:'sm'}, ...['a','b','c'].map((k) => h(A.Stat, {key:k, label:k, value:'1'}))))`);
  const tiles = await page.$$eval("#grid > div > *", (els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.width)]; }));
  check(`grid: three figures at ${width}px leave no hole`, new Set(tiles.map(([top]) => top)).size === rows && (rows === 1 ? Math.abs(tiles[0][1] - tiles[2][1]) < 2 : tiles[2][1] === width), JSON.stringify(tiles));
}
await render("h(A.Markdown, {text:'[Out](https://example.com/a) and [in](#/work/1)'})");
check("markdown: another site gets a tab of its own, the app does not", same(await page.$$eval("#root a", (e) => e.map((a) => a.getAttribute("target"))), ["_blank", null]));

/* ---- The chosen one of a row that scrolls sideways ---- */
{
  const eight = (part) => `...Array.from({length:8}, (_, i) => h(${part}, {key:i, value:'t'+i}, 'Tab name '+i))`;
  const rowsOf = {
    "underline tabs": [`h(A.Tabs, {defaultValue:'t6'}, h(A.TabsList, {'aria-label':'x'}, ${eight("A.TabsTrigger")}))`, "[role=tab]", "[aria-selected=true]"],
    "segmented tabs": [`h(A.Tabs, {variant:'segmented', defaultValue:'t6'}, h(A.TabsList, {'aria-label':'x'}, ${eight("A.TabsTrigger")}))`, "[role=tab]", "[aria-selected=true]"],
    "a toggle group": [`h(A.ToggleGroup, {'aria-label':'x', defaultValue:['t6']}, ${eight("A.ToggleGroupItem")})`, "#narrow button", "[aria-pressed=true]"],
  };
  for (const [name, [row, item, on]] of Object.entries(rowsOf)) {
    await render(`h('div', {id:'narrow', style:{width:340}}, ${row})`);
    /** How far the chosen one is from the nearer end of its row, or a negative number when it is cut off. */
    const clear = () => page.$eval(`${item}${on}`, (e) => {
      let s = e.parentElement;
      while (s.scrollWidth <= s.clientWidth + 1) s = s.parentElement;
      const [a, b] = [e.getBoundingClientRect(), s.getBoundingClientRect()];
      return Math.round(Math.min(a.left - b.left, b.right - a.right));
    });
    await page.waitForTimeout(100);
    check(`${name}: the chosen one is in view from the start, past the fade`, (await clear()) >= 40, await clear());
    for (const n of [3, 0, 7]) {
      await page.evaluate(([sel, i]) => document.querySelectorAll(sel)[i].click(), [item, n]);
      await page.waitForTimeout(700);
      check(`${name}: number ${n + 1} is brought into view when it is chosen`, (await clear()) >= (n === 3 ? 40 : 0), await clear());
    }
  }
}

/* ---- A Toolbar among the actions, and long names in a row ---- */
{
  const before = page.viewportSize();
  const bar = "h(A.Toolbar, {label:'Filter', id:'bar'}, h(A.Select, {defaultValue:'a', items:[{value:'a', label:'All organisations'}]}, h(A.SelectTrigger, {'aria-label':'Organisation'}), h(A.SelectContent, null, h(A.SelectItem, {value:'a'}, 'All organisations'))))";
  const hosts = { Page: `h(A.Page, {title:'Overview', actions:${bar}}, 'x')`, Section: `h(A.Page, {title:'P'}, h(A.Section, {title:'Alerts', actions:${bar}}, 'x'))` };
  const long = "Anna_Lindqvist_with_a_name_that_is_much_longer_than_a_phone@bank.example";
  const fold = (inside) => `h(A.Page, {title:'P'}, h(A.Collapsible, null, h(A.CollapsibleTrigger, {variant:'row'}, ${inside}), h(A.CollapsibleContent, null, 'x')))`;
  const names = {
    "a fold title": fold(`'${long}'`), "a fold title with a part of ours": fold(`h(A.Text, null, '${long}')`), "a fold title with several": fold(`h(A.Status, {level:'high'}), h(A.Text, null, '${long}'), h(A.Tag, null, 'New')`),
    "a Stack in a row": `h(A.Page, {title:'P'}, h(A.Stack, {direction:'row'}, h(A.Text, null, '${long}'), h(A.Tag, null, 'New')))`,
  };
  for (const width of [390, 1100]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [name, host] of Object.entries(hosts)) {
      await render(host);
      const [room, right, wide] = await page.evaluate(() => { const r = document.querySelector("#bar [role=combobox]").getBoundingClientRect(); return [document.querySelector("#bar").getBoundingClientRect().width, r.right, document.documentElement.scrollWidth]; });
      check(`toolbar: among the actions of a ${name} at ${width}px it has its width and stays inside`, room >= 160 && right <= width && wide <= width, [room, right, wide].join());
    }
    if (width > 390) continue;
    for (const [name, row] of Object.entries(names)) {
      await render(row);
      check(`long names: ${name} is no wider than a phone`, (await page.evaluate(() => document.documentElement.scrollWidth)) <= width, String(await page.evaluate(() => document.documentElement.scrollWidth)));
    }
  }
  await page.setViewportSize(before);
}

/* ---- Numbered rows ---- */
await render("h(A.List, {numbered:true, label:'Sources'}, h(A.ListItem, {title:'First', href:'#a'}), h(A.ListItem, {title:'Second'}))");
check("list: numbered rows are an ordered list", (await page.locator("ol[aria-label=Sources] > li").count()) === 2);
check("list: a row shows its number", (await page.$$eval("ol > li", (els) => els.map((e) => [...e.querySelectorAll("span")].filter((s) => getComputedStyle(s, "::before").content.includes("counter")).length))).join() === "1,1");

/* ---- The page keeps the room of its scrollbar ---- */
{
  const wide = await launch([], { ignoreDefaultArgs: ["--hide-scrollbars"] });
  const { page, render } = await harness(wide);
  const width = () => page.evaluate(() => document.body.getBoundingClientRect().width);
  const holding = (tall) => `h(A.Page, {title:'P'}, h('div', {style:{height:${tall}}}), h(A.Dialog, null, h(A.DialogTrigger, {render:h(A.Button, null, 'Open')}), h(A.DialogContent, null, h(A.DialogTitle, null, 'T'))))`;
  await render(holding(3000));
  const long = await width();
  await render(holding(10));
  const short = await width();
  await page.click("button:text-is('Open')");
  await page.waitForSelector("[role=dialog]");
  await page.waitForTimeout(100);
  check("scrollbars: a short page, a long one and one behind a dialog are as wide", same([long, short, await width()], [long, long, long]) && long < page.viewportSize().width, [long, short, await width()].join());
  await wide.close();
}

await browser.close();
report.done(`${count} assertions`);
