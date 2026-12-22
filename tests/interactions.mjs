// Interaction check, against the built package: one press or key does one thing, and nothing a person typed is lost.
// These are combinations (a list in a dialog, a form in a tab, a search box in a bar that folds), where single parts pass.
// Run: npm run test:interactions
import { launch, reporter, harness } from "./lib.mjs";

const report = reporter("interactions");
const browser = await launch();
const { page, render, log } = await harness(browser);
page.on("pageerror", (e) => report.fail(`page error: ${String(e).slice(0, 200)}`));
let count = 0;
const check = (name, ok, detail = "") => { count++; if (!ok) report.fail(`${name}${detail ? `: ${detail}` : ""}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const texts = (sel) => page.$$eval(sel, (els) => els.map((e) => e.textContent.trim()));
const firstCol = () => texts("tbody tr td:first-child");
const form = (fields) => `h(A.Form, {onSubmit:(e)=>{e.preventDefault(); log('submit')}}, ${fields}, h(A.Button, {type:'submit'}, 'Save'))`;

const wait = (ms) => page.waitForTimeout(ms);
const modal = "[role=dialog]:not([data-adv-toast])";
/* ---- 1. Escape closes a list and never clears a choice ---- */
const combo = (multiple) => `h(A.Combobox, {items:['Sweden','Norway','Finland'], ${multiple ? "multiple:true, defaultValue:['Sweden','Norway']" : "defaultValue:'Sweden'"}, onValueChange:(v)=>log('value', v)}, h(A.${multiple ? "ComboboxChips" : "ComboboxInput"}, {id:'box'}), h(A.ComboboxContent, null, (c) => h(A.ComboboxItem, {key:c, value:c}, c)))`;
for (const multiple of [false, true]) {
  const what = multiple ? "combobox chips" : "combobox";
  await render(combo(multiple));
  await page.focus("#box");
  await page.keyboard.press("ArrowDown");
  await wait(100);
  const opened = await page.locator("[role=listbox]").count();
  await page.keyboard.press("Escape");
  await wait(200);
  const closed = await page.locator("[role=listbox]").count();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  check(`${what}: Escape closes the list and never clears`, opened === 1 && closed === 0 && same(await log(), []), `${opened} ${closed}`);
}

/* ---- 2. A press outside closes one layer at a time ---- */
const inside = {
  Select: `h(A.Select, {items:{a:'Alpha'}}, h(A.SelectTrigger, {id:'float'}), h(A.SelectContent, null, h(A.SelectItem, {value:'a'}, 'Alpha')))`,
  DatePicker: `h(A.Field, {label:'Due'}, h(A.DatePicker, null))`,
  DropdownMenu: `h(A.DropdownMenu, {modal:false}, h(A.DropdownMenuTrigger, {id:'float'}, 'Menu'), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, 'Item')))`,
  Combobox: combo(false),
};
for (const [root, content] of [["Dialog", "DialogContent"], ["Sheet", "SheetContent"]]) for (const [name, part] of Object.entries(inside)) {
  await render(`h(A.${root}, {defaultOpen:true, onOpenChange:(o)=>log('open', o)}, h(A.${content}, null, h(A.DialogBody, null, h(A.Input, {id:'typed'}), ${part})))`);
  await page.fill("#typed", "keep");
  await page.click(name === "DatePicker" ? `${modal} button[aria-haspopup=dialog]` : name === "Combobox" ? "#box" : "#float");
  await wait(200);
  const popups = () => page.evaluate(() => [...document.querySelectorAll("[role=listbox], [role=menu], [role=dialog] table")].filter((e) => e.getClientRects().length).length);
  const before = await popups();
  await page.mouse.click(20, 20, { delay: 250 });
  await wait(250);
  check(`${name} in a ${root}: a press outside closes only the ${name}`, before === 1 && (await popups()) === 0 && (await page.inputValue("#typed").catch(() => "")) === "keep" && same((await log()).filter(([w]) => w === "open"), []), String(before));
  await page.mouse.click(20, 20);
  await wait(250);
  check(`${name} in a ${root}: the next press closes the ${root}`, (await page.locator(modal).count()) === 0 && same((await log()).filter(([w]) => w === "open"), [["open", false]]));
}

/* ---- 3. Popups fit a short screen ---- */
await page.setViewportSize({ width: 844, height: 250 });
const items = `Array.from({length:14}, (_, i) => h(A.DropdownMenuItem, {key:i}, 'Item ' + i))`;
for (const [name, code, sel] of [
  ["date picker", `h('div', {style:{padding:'100px 0 0 300px', width:200}}, h(A.DatePicker, {'aria-label':'Due'}))`, "[role=dialog]"],
  ["menu", `h('div', {style:{padding:'100px 0 0 300px'}}, h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, null, 'Menu'), h(A.DropdownMenuContent, null, ${items})))`, "[role=menu]"],
  ["popover", `h('div', {style:{padding:'100px 0 0 300px'}}, h(A.Popover, null, h(A.PopoverTrigger, null, 'More'), h(A.PopoverContent, null, h('div', {style:{height:600}}, 'x'))))`, "[role=dialog]"],
]) {
  await render(code);
  await page.click("#root button");
  await wait(200);
  const r = await page.$eval(sel, (e) => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, scrolls: e.scrollHeight > e.clientHeight && getComputedStyle(e).overflowY === "auto" }; });
  check(`${name}: stays on a short screen and scrolls`, r.top >= 0 && r.bottom <= 250 && r.scrolls, JSON.stringify(r));
}
await page.setViewportSize({ width: 1280, height: 800 });

/* ---- 4. On a phone: a slider in a sheet, a list and its detail ---- */
const phone = await harness(browser, { hasTouch: true, viewport: { width: 390, height: 800 } });
await phone.render(`h(A.Sheet, {defaultOpen:true, onOpenChange:(o)=>log('open', o)}, h(A.SheetContent, null, h(A.DialogBody, null, h(A.Slider, {label:'Level', defaultValue:20}))))`);
await phone.page.waitForTimeout(400);
{
  const b = await phone.page.$eval("input[type=range]", (e) => { const r = e.closest("[data-base-ui-swipe-ignore]").getBoundingClientRect(); return { x: r.x, y: r.y + r.height / 2, w: r.width }; });
  const cdp = await phone.page.context().newCDPSession(phone.page);
  const at = (f) => [{ x: b.x + b.w * f, y: b.y }];
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(0.2) });
  for (let f = 0.25; f <= 0.8; f += 0.05) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(f) });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await phone.page.waitForTimeout(400);
  const value = Number(await phone.page.inputValue("input[type=range]").catch(() => 0));
  check("slider in a sheet: a sideways drag moves the slider, not the sheet", value > 70 && same(await phone.log(), []), String(value));
}

/* A list and its detail take turns in one scroller on a phone. */
await phone.page.evaluate(() => {
  const { createElement: h, useState } = React, A = window.Advisense;
  window.Register = () => { const [at, setAt] = useState(null); return h(A.AppShell, { title: "App" }, h(A.SplitView, { onBack: () => setAt(null),
    list: h(A.List, { label: "Items" }, Array.from({ length: 40 }, (_, i) => h(A.ListItem, { key: i, title: `Item ${i}`, onClick: () => setAt(i) }))),
    detail: at !== null && h(A.Page, { key: at, title: `Detail ${at}` }, h("div", { style: { height: 2000 } }, "x")) })); };
});
await phone.render("h(window.Register)");
await phone.page.evaluate(() => scrollTo(0, 900));
await phone.page.waitForTimeout(100);
await phone.page.getByRole("button", { name: "Item 20" }).click();
await phone.page.waitForTimeout(100);
const from = await phone.page.evaluate(() => scrollY);
const title = await phone.page.$eval("h1", (e) => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; });
await phone.page.evaluate(() => scrollTo(0, 700));
await phone.page.getByRole("button", { name: "Back" }).click();
await phone.page.waitForTimeout(100);
const back = await phone.page.evaluate(() => scrollY);
check("split view: a detail opens at its top", from === 0 && title, String(from));
check("split view: Back returns to the same place in the list", await phone.page.getByRole("button", { name: "Item 20" }).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), String(back));

/* ---- 5. DataTable: the page, the sort and the count agree ---- */
const many = (n) => `Array.from({length:${n}}, (_, i) => ({id:String(i), name:'Row ' + String(i).padStart(2, '0')}))`;
await page.evaluate(() => {
  const { createElement: h, useState } = React, A = window.Advisense;
  window.Shrinking = () => { const [n, setN] = useState(25); return h("div", { style: { width: 800 } }, h("button", { id: "shrink", onClick: () => setN(12) }, "Shrink"),
    h(A.DataTable, { columns: [{ accessorKey: "name", header: "Name" }], getRowId: (r) => r.id, data: Array.from({ length: n }, (_, i) => ({ id: String(i), name: `Row ${String(i).padStart(2, "0")}` })) })); };
});
await render("h(window.Shrinking)");
const current = () => page.$eval("nav [aria-current=page]:is(button)", (e) => e.textContent);
await page.click("nav button:text-is('3')");
await page.click("#shrink");
await wait(100);
check("data table: shows the last page there is when rows are removed", same(await firstCol(), ["Row 10", "Row 11"]) && (await current()) === "2", JSON.stringify(await firstCol()));
await page.click("nav button[aria-label='Previous page']");
check("data table: pages on from there", (await firstCol())[0] === "Row 00");
await page.click("nav button:text-is('2')");
await page.click("thead button:has-text('Name')");
check("data table: sorting returns to the first page", (await current()) === "1" && (await firstCol())[0] === "Row 00");
await render(`h('div', {style:{width:800}}, h(A.DataTable, {columns:[{accessorKey:'name', header:'Name'}], data:${many(5)}, getRowId:(r)=>r.id, selectable:true, selectedIds:['1','2'], searchPlaceholder:'Search'}))`);
await page.fill("input[type=search]", "Row 01");
check("data table: the count is of all rows, also while searching", (await page.evaluate(() => document.body.innerText)).includes("2 of 5 selected"));

/* ---- 6. Closed panels keep what is in them ---- */
await render(`h(A.Tabs, {defaultValue:'a'}, h(A.TabsList, null, h(A.TabsTrigger, {value:'a'}, 'One'), h(A.TabsTrigger, {value:'b'}, 'Two')), h(A.TabsContent, {value:'a'}, h(A.Input, {id:'t'})), h(A.TabsContent, {value:'b'}, 'Second'))`);
await page.fill("#t", "keep");
await page.click("[role=tab]:has-text('Two')");
await wait(100);
check("tabs: a hidden panel takes no room", !(await page.isVisible("#t")));
await page.click("[role=tab]:has-text('One')");
check("tabs: what was typed in a panel is kept", (await page.inputValue("#t")) === "keep");
for (const [name, code] of [
  ["accordion", `h(A.Accordion, null, h(A.AccordionItem, {value:'a'}, h(A.AccordionTrigger, null, 'Toggle'), h(A.AccordionContent, null, h(A.Input, {id:'t'}))))`],
  ["collapsible", `h(A.Collapsible, null, h(A.CollapsibleTrigger, null, 'Toggle'), h(A.CollapsibleContent, null, h(A.Input, {id:'t'})))`],
]) {
  await render(code);
  const toggle = async () => { await page.click("button:has-text('Toggle')"); await wait(100); };
  await toggle();
  await page.fill("#t", "keep");
  await toggle();
  const gone = !(await page.isVisible("#t"));
  await toggle();
  check(`${name}: what was typed is kept when it closes`, gone && (await page.inputValue("#t")) === "keep");
}
const required = `h(A.Field, {label:'Name', name:'n'}, h(A.Input, {id:'t', required:true}))`;
for (const [name, code] of [
  ["tab", `h(A.Tabs, {defaultValue:'a'}, h(A.TabsList, null, h(A.TabsTrigger, {value:'a'}, 'One'), h(A.TabsTrigger, {value:'b'}, 'Two')), h(A.TabsContent, {value:'a'}, 'First'), h(A.TabsContent, {value:'b'}, ${required}))`],
  ["accordion section", `h(A.Accordion, null, h(A.AccordionItem, {value:'a'}, h(A.AccordionTrigger, null, 'T'), h(A.AccordionContent, null, ${required})))`],
  ["collapsible", `h(A.Collapsible, null, h(A.CollapsibleTrigger, null, 'T'), h(A.CollapsibleContent, null, ${required}))`],
]) {
  await render(form(code));
  await page.click("button[type=submit]");
  await wait(250);
  check(`form: a failed submit opens the closed ${name} with the field at fault`, (await page.isVisible("#t")) && (await page.evaluate(() => document.activeElement?.id)) === "t" && same(await log(), []));
}

/* ---- 7. Menus ---- */
await render(`h(A.NavigationMenu, {'aria-label':'Site'}, h(A.NavigationMenuList, null, h(A.NavigationMenuItem, null, h(A.NavigationMenuTrigger, null, 'Services'), h(A.NavigationMenuContent, null, h(A.NavigationMenuLink, {href:'#risk', title:'Risk'})))))`);
await page.click("button:has-text('Services')");
await wait(200);
await page.click("a:has-text('Risk')");
await wait(300);
check("navigation menu: choosing a link closes the panel", (await page.locator("a:has-text('Risk')").count()) === 0);

await render(`h(A.Menubar, null, ['File','Edit'].map((m) => h(A.DropdownMenu, {key:m}, h(A.MenubarTrigger, null, m), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, m + ' item')))))`);
await page.click("[role=menuitem]:text-is('File')");
await wait(150);
await page.keyboard.press("ArrowRight");
await wait(250);
check("menubar: the arrow keys move from one open menu to the next", same(await texts("[role=menu] [role=menuitem]"), ["Edit item"]), JSON.stringify(await texts("[role=menu]")));

/* ---- 8. Date range, input group, nav bar ---- */
await render(`h(A.DateRangePicker, {'aria-label':'Period', defaultValue:{from:new Date(2027,2,1), to:new Date(2027,2,2)}, disabledDays:[new Date(2027,2,10)], onValueChange:(r)=>log(r.from.getDate(), r.to.getDate())})`);
await page.click("#root button");
const day = (n) => page.click(`[role=dialog] table >> nth=0 >> button:text-is('${n}')`);
await day(8);
await day(12);
const refused = (await page.locator("[role=dialog]").count()) === 1 && same(await log(), []);
await day(15);
check("date range: a range never runs across a day that can't be picked", refused && same(await log(), [[12, 15]]));

await render(`h('div', {tabIndex:-1}, h(A.InputGroup, null, h(A.InputGroupInput, {id:'t'}), h(A.InputGroupAddon, {align:'end'}, h('span', {id:'unit'}, 'SEK'), h(A.Button, {id:'calc', size:'sm', variant:'ghost', onClick:()=>log('calc')}, 'Calculate'))))`);
await page.click("#unit");
const onInput = await page.evaluate(() => document.activeElement?.id);
await page.click("#calc");
check("input group: a press on a unit goes to the input, on a button to the button", onInput === "t" && same(await log(), [["calc"]]) && (await page.evaluate(() => document.activeElement?.id)) === "calc", onInput);

await render(`h(A.NavBar, {items:[{label:'Home', href:'#'}], actions:h(A.Input, {'aria-label':'Find', id:'find'})})`);
await page.fill("#find", "keep");
await page.setViewportSize({ width: 600, height: 800 });
await wait(150);
await page.click("button[aria-label=Menu]");
await wait(300);
check("nav bar: a search box in the actions keeps its text in the menu", (await page.isVisible(`${modal} #find`)) && (await page.inputValue("#find")) === "keep" && (await page.locator("#find").count()) === 1);
await page.keyboard.press("Escape");
await wait(300);
await page.setViewportSize({ width: 1280, height: 800 });
await wait(150);
check("nav bar: and back in the bar", (await page.isVisible("header #find")) && (await page.inputValue("#find")) === "keep");

await browser.close();
report.done(`${count} assertions`);
