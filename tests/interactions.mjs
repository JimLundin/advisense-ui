// Interaction check, against the built package: one press or key does one thing, and nothing a person typed is lost.
// These are combinations (a list in a dialog, a form in a tab, a search box in a bar that folds), where single parts pass.
// Run: npm run test:interactions
import { launch, reporter, harness, byLook } from "./lib.mjs";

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
/** Two frames have been drawn: on a busy machine they come later than any fixed wait. */
const drawn = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done)))));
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

/* ---- 9. A form in a dialog, and what a server answers ---- */
await render(`h(A.Form, {onSubmit:(e)=>{e.preventDefault(); log('page')}}, h(A.Field, {label:'Title'}, h(A.Input, {id:'title'})),
  h(A.Dialog, null, h(A.DialogTrigger, {id:'add'}, 'Add'), h(A.DialogContent, null, h(A.Form, {onSubmit:(e)=>{e.preventDefault(); log('dialog')}}, h(A.DialogBody, null, h(A.Field, {label:'Name'}, h(A.Input, {id:'name', required:true}))), h(A.DialogFooter, null, h(A.Button, {type:'reset'}, 'Clear'), h(A.Button, {type:'submit'}, 'Save')))))) `);
await page.fill("#title", "keep");
await page.click("#add");
await wait(200);
await page.click(`${modal} button[type=submit]`);
const refusedInner = await log();
await page.fill("#name", "Anna");
await page.click(`${modal} button[type=submit]`);
const saved = await log();
await page.click(`${modal} button[type=reset]`);
await wait(200);
check("form in a dialog: its submit and reset leave the page's form alone", same(refusedInner, []) && same(saved, [["dialog"]]) && (await page.locator(modal).count()) === 1 && (await page.inputValue("#title")) === "keep", JSON.stringify([refusedInner, saved]));

await page.evaluate(() => {
  const { createElement: h, useState } = React, A = window.Advisense;
  window.Answered = ({ on }) => { const [said, setSaid] = useState(false);
    return h(A.Form, { errors: said && on === "form" ? { n: "Taken" } : undefined, onSubmit: (e) => { e.preventDefault(); setTimeout(() => setSaid(true), 100); } },
      h(A.Tabs, { defaultValue: "a" }, h(A.TabsList, null, h(A.TabsTrigger, { value: "a" }, "One"), h(A.TabsTrigger, { value: "b" }, "Two")), h(A.TabsContent, { value: "a" }, "First"),
        h(A.TabsContent, { value: "b" }, h(A.Field, { label: "Name", name: "n", error: said && on === "field" ? "Taken" : undefined }, h(A.Input, { id: "t", defaultValue: "x" })))),
      h(A.Button, { type: "submit" }, "Save")); };
});
for (const on of ["form", "field"]) {
  await render(`h(window.Answered, {on:'${on}'})`);
  await page.click("button[type=submit]");
  await wait(400);
  check(`form: a server error on a ${on} opens the tab it is in`, (await page.isVisible("text=Taken")) && (await page.evaluate(() => document.activeElement?.id)) === "t");
}
await render(form(`h(A.Collapsible, null, h(A.CollapsibleTrigger, null, 'T'), h(A.CollapsibleContent, null, h(A.Field, {label:'Level', name:'l'}, h(A.RadioGroup, {required:true}, h(A.Radio, {value:'1', label:'Low'}), h(A.Radio, {value:'2', label:'High'})))))`));
await page.click("button[type=submit]");
await wait(300);
check("form: a radio group in a closed section takes the focus", (await page.evaluate(() => document.activeElement?.getAttribute("role"))) === "radio");

/* ---- 10. Dates and numbers are taken as they were meant ---- */
await render(`h(A.DatePicker, {'aria-label':'Due', defaultValue:new Date(2027,2,10), onValueChange:(d)=>log(d ? d.getDate() : null)})`);
await page.click("#root button");
await wait(200);
await page.keyboard.press("Enter");
await wait(200);
check("date picker: the chosen day again closes it and changes nothing", (await page.locator("[role=dialog]").count()) === 0 && same(await log(), []));
await render(`h(A.AdvisenseProvider, {strings:{locale:'sv-SE'}}, h(A.NumberField, {onValueChange:(v)=>log(v)}))`);
await page.click("input[inputmode]");
await page.keyboard.type("2,5");
await page.keyboard.press("Tab");
check("number field: reads and writes numbers in the provider's locale", (await log()).pop()?.[0] === 2.5 && (await page.inputValue("input[inputmode]")) === "2,5");
await render(form(`h(A.Field, {label:'Count', name:'c'}, h(A.NumberField, {min:0, max:5}))`));
await page.click("input[inputmode]");
await page.keyboard.type("99");
await page.keyboard.press("Enter");
await wait(100);
check("number field: Enter shows the number that is submitted", (await page.inputValue("input[inputmode]")) === "5" && same(await log(), [["submit"]]) && (await page.evaluate(() => document.activeElement?.tagName)) === "INPUT");

/* ---- 11. A table forgets rows that are gone ---- */
await page.evaluate(() => {
  const { createElement: h, useState } = React, A = window.Advisense;
  window.Bulk = () => { const [rows, setRows] = useState(["a", "b", "c", "d"].map((id) => ({ id, name: id }))), [ids, setIds] = useState([]);
    const drop = (gone) => setRows((r) => r.filter((x) => !gone.includes(x.id)));
    return h("div", null, h("button", { id: "bulk", onClick: () => { window.__log.push(ids); drop(ids); } }, "Delete"),
      h(A.DataTable, { data: rows, getRowId: (r) => r.id, selectable: true, selectedIds: ids, onSelectionChange: setIds, columns: [{ accessorKey: "name", header: "Name" },
        { id: "x", header: "Actions", enableSorting: false, meta: { actions: true }, cell: ({ row }) => h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, { "aria-label": `Actions ${row.id}` }, "…"), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, { onClick: () => drop([row.id]) }, "Remove"))) }] })); };
});
await render("h(window.Bulk)");
await page.click("tbody [role=checkbox] >> nth=1");
await page.click("#bulk");
const forgot = (await page.evaluate(() => document.body.innerText)).includes("0 of 3 selected");
await log();
await page.click("tbody [role=checkbox] >> nth=0");
await page.click("#bulk");
check("data table: removed rows are not selected any more", forgot && same(await log(), [["a"]]));
await page.focus("[aria-label='Actions c']");
await page.keyboard.press("Enter");
await wait(150);
await page.keyboard.press("Enter");
await wait(300);
check("data table: the focus stays by the table when its row is removed", await page.evaluate(() => document.activeElement !== document.body && document.activeElement.closest("table") !== null), await page.evaluate(() => document.activeElement.tagName));

/* ---- 12. One layer at a time, and focus that is not lost ---- */
for (const [name, part] of Object.entries(inside).filter(([n]) => n !== "DropdownMenu")) {
  await render(`h(A.Popover, {onOpenChange:(o)=>log(o)}, h(A.PopoverTrigger, {id:'open'}, 'Filter'), h(A.PopoverContent, null, h(A.Input, {id:'typed'}), ${part}))`);
  await page.click("#open");
  await wait(200);
  await page.fill("#typed", "keep");
  await page.click(name === "DatePicker" ? "[role=dialog] button[aria-haspopup=dialog]" : name === "Combobox" ? "#box" : "#float");
  await wait(200);
  await log();
  await page.mouse.click(1000, 700);
  await wait(250);
  const kept = (await page.locator("#typed").count()) === 1 && same(await log(), []);
  await page.mouse.click(1000, 700);
  await wait(250);
  check(`${name} in a Popover: a press outside closes one layer`, kept && same(await log(), [[false]]), String(kept));
}
await page.setViewportSize({ width: 600, height: 800 });
await render(`h(A.NavBar, {items:[{label:'Home', href:'#'}], actions:h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, {id:'lang'}, 'Language'), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, 'Svenska')))})`);
await page.click("button[aria-label=Menu]");
await wait(300);
await page.click("#lang");
await wait(200);
await page.mouse.click(20, 400);
await wait(300);
check("nav bar: a press outside closes a menu in the folded bar, not the bar's sheet", (await page.locator("[role=menu]").count()) === 0 && (await page.locator(modal).count()) === 1);
await page.setViewportSize({ width: 740, height: 360 });
await render(`h('div', {style:{position:'fixed', top:0}}, h(A.NavigationMenu, null, h(A.NavigationMenuList, null, h(A.NavigationMenuItem, null, h(A.NavigationMenuTrigger, null, 'Services'), h(A.NavigationMenuContent, null, Array.from({length:12}, (_, i) => h(A.NavigationMenuLink, {key:i, href:'#s'+i, title:'Service '+i, description:'Advice'})))))))`);
await page.click("button:has-text('Services')");
await wait(300);
await page.mouse.move(200, 200);
await page.mouse.wheel(0, 2000);
await wait(300);
check("navigation menu: a panel taller than the screen scrolls to its last link", await page.$eval("a[href='#s11']", (e) => e.getBoundingClientRect().bottom <= innerHeight));
await page.setViewportSize({ width: 1280, height: 800 });

await page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense; window.Notice = () => { const [on, setOn] = useState(true); return h(A.Section, { title: "S", id: "place" }, on && h(A.Alert, { title: "Late", onDismiss: () => setOn(false) })); }; });
await render("h(window.Notice)");
await page.focus("button[aria-label=Dismiss]");
await page.keyboard.press("Enter");
await wait(100);
check("alert: the focus stays in its place when it is dismissed", await page.evaluate(() => document.activeElement.closest("#place") !== null));
await render(`h('div', null, h(A.Toaster), h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogBody, null, h(A.Input, {id:'t'})))))`);
await page.focus("#t");
await page.evaluate(() => window.Advisense.toast.add({ title: "Deleted", timeout: 0, actionProps: { children: "Undo" } }));
await wait(300);
await page.click("[data-adv-toast] button:has-text('Undo')");
await wait(300);
check("toast: its action gives the focus back to the dialog under it", (await page.evaluate(() => document.activeElement?.id)) === "t");

/* ---- 13. Long names ---- */
await page.setViewportSize({ width: 390, height: 800 });
const long = "'kontrollrapport_2026_Q4_slutgiltig_version_nordic_bank_ab.pdf'";
for (const [name, code] of Object.entries({
  page: `h(A.Page, {title:${long}, description:${long}})`, section: `h(A.Section, {title:${long}}, ${long})`, alert: `h(A.Alert, {title:${long}, onDismiss:()=>{}}, ${long})`,
  "list row": `h(A.Section, {title:'S'}, h(A.List, null, h(A.ListItem, {title:${long}, description:${long}, actions:h(A.Button, null, 'Open')})))`,
  chips: `h(A.Combobox, {items:[${long}], multiple:true, defaultValue:[${long}]}, h(A.ComboboxChips, null))`, tag: `h(A.Tag, {onRemove:()=>{}}, ${long})`, empty: `h(A.Empty, {title:${long}, description:${long}})`,
  dialog: `h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, ${long}))))`, facts: `h(A.Facts, {items:[{label:'File', value:${long}}]})`, card: `h(A.Card, {title:${long}, description:${long}})`, tile: `h(A.Tile, {title:${long}, icon:'group', href:'#'})`,
})) {
  await render(`h('div', {style:{padding:16}}, ${code})`);
  const over = await page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll("[role=dialog]")].map((e) => e.scrollWidth - e.clientWidth)));
  check(`${name}: a long file name stays on a phone screen`, over <= 0, `${over}px over`);
}
await page.setViewportSize({ width: 1280, height: 800 });

/* ---- 14. The third interaction test ---- */
await render(`h('div', {style:{width:400}}, h(A.Field, {label:'Due', disabled:true}, h(A.DatePicker, null)), h(A.Field, {label:'Period', disabled:true}, h(A.DateRangePicker, null)))`);
check("date pickers: disabled with the field around them", same(await page.$$eval("#root button[aria-haspopup=dialog]", (b) => b.map((e) => e.disabled)), [true, true]));

for (const how of ["Dismiss", "Escape"]) {
  await render(`h('div', null, h(A.Toaster), h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogBody, null, h(A.Input, {id:'t'})))))`);
  await page.click("#t");
  await page.keyboard.type("A note");
  await page.evaluate(() => window.Advisense.toast.add({ title: "Copied", timeout: 0 }));
  await wait(300);
  if (how === "Dismiss") await page.click("[data-adv-toast] button[aria-label=Dismiss]");
  else { await page.focus("[data-adv-toast]"); await page.keyboard.press("Escape"); }
  await wait(400);
  check(`toast: ${how} closes the toast and leaves the dialog under it`, (await page.locator("[data-adv-toast]").count()) === 0 && (await page.locator(modal).count()) === 1 && (await page.inputValue("#t")) === "A note");
  check(`toast: after ${how} the focus is back in the dialog`, (await page.evaluate(() => document.activeElement?.id)) === "t", await page.evaluate(() => document.activeElement?.tagName));
}

await render(`h(A.Form, {onSubmit:(e)=>{ e.preventDefault(); log('sent'); }}, h(A.Field, {label:'Country', name:'c'}, h(A.Combobox, {items:['Finland','Sweden'], defaultValue:'Finland'}, h(A.ComboboxInput, null), h(A.ComboboxContent, null, (i) => h(A.ComboboxItem, {key:i, value:i}, i)))), h(A.Button, {type:'submit'}, 'Send'))`);
await page.click("input[role=combobox]");
await page.keyboard.press("Control+a");
await page.keyboard.type("Swedn");
await page.keyboard.press("Enter");
await wait(200);
const early = await log();
const settled = await page.inputValue("input[role=combobox]");
await page.keyboard.press("Enter");
await wait(100);
check("combobox: Enter on text that matches nothing puts the value back before the form can go", same(early, []) && settled === "Finland" && same(await log(), [["sent"]]), JSON.stringify([early, settled]));

await render(`h(A.Form, {onSubmit:(e)=>{ e.preventDefault(); e.currentTarget.reset(); }}, h(A.Field, {label:'Comment', name:'c'}, h(A.Textarea, null)), h(A.Button, {type:'button'}, 'Attach'), h(A.Button, {type:'submit'}, 'Send'))`);
await page.fill("textarea", "Hello");
await page.focus("button[type=submit]");
await page.keyboard.press("Enter");
await wait(200);
check("form: a form that clears itself after sending keeps the focus on its button", (await page.inputValue("textarea")) === "" && (await page.evaluate(() => document.activeElement?.textContent)) === "Send");

await render(`h('div', null, h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, {render:h(A.Button, {loading:true}, 'Export')}), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, 'PDF'))))`);
await page.click("#root button", { force: true });
await wait(200);
await page.focus("#root button");
for (const key of ["Enter", "Space", "ArrowDown"]) await page.keyboard.press(key);
await wait(200);
check("button: a menu does not open from a button that is loading", (await page.locator("[role=menu]").count()) === 0);

await page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense, all = Array.from({ length: 30 }, (_, i) => ({ id: `r${i}`, n: `Row ${i}` })); window.Filtered = () => { const [some, setSome] = useState(all); return h("div", { style: { width: 800 } }, h("button", { id: "some", onClick: () => setSome(all.slice(0, 14)) }), h("button", { id: "none", onClick: () => setSome([]) }), h("button", { id: "all", onClick: () => setSome(all) }), h(A.DataTable, { getRowId: (r) => r.id, columns: [{ accessorKey: "n", header: "Name" }], data: some })); }; });
await render("h(window.Filtered)");
const onPage = () => page.textContent("nav button[aria-current=page]");
await page.click("nav button:text-is('3')");
await page.click("#none", { force: true });
await page.click("#all", { force: true });
const waited = await onPage();
await page.click("#some", { force: true });
await page.click("#all", { force: true });
check("data table: rows that come back leave the page where it was shown", waited === "3" && (await onPage()) === "2", `${waited} ${await onPage()}`);

await page.setViewportSize({ width: 850, height: 390 });
await render(`h(A.AppShell, {title:'App', navigation:[{items:[{label:'Home', href:'#', icon:'home'}]}], actions:h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, {render:h(A.Button, {id:'me', icon:'person', 'aria-label':'Me'})}), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, 'Sign out')))}, h('div', {style:{height:3000}}))`);
const barTop = () => page.$eval("header", (e) => e.getBoundingClientRect().top);
await page.click("#me");
await wait(200);
await page.click("[role=menuitem]");
await wait(300);
await page.evaluate(() => scrollTo(0, 600));
await wait(100);
const gone = await barTop();
await page.keyboard.press("Shift+Tab");
await page.keyboard.press("Tab");
await wait(100);
check("app shell: on a short screen the top bar leaves after a press in it, and comes back for the keyboard", gone < 0 && (await barTop()) === 0, `${gone} ${await barTop()}`);
await page.setViewportSize({ width: 1280, height: 800 });

/* ---- 15. MessageBar: nothing written is lost, and the conversation stays where the person is ---- */
await page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense; window.Talk = ({ start, send }) => { const [all, set] = useState(Array.from({ length: start }, (_, i) => `Message ${i}`)); window.__add = (t) => set((a) => [...a, t]); return h(A.AppShell, { title: "App", navigation: [{ items: [{ label: "Home", href: "#", icon: "home" }] }] }, h(A.Page, { title: "Talk" }, all.map((t, i) => h(A.Entry, { key: i, title: "Anna" }, t)), h(A.MessageBar, { label: "Reply", onSend: (t) => { window.__log.push([t]); return send ? send(t) : window.__add(t); } }))); }; });
const talk = async (width, height, props = "{start:30}") => { await page.setViewportSize({ width, height }); await render(`h(window.Talk, ${props})`); };
const reply = "textarea[aria-label=Reply]";
const foot = () => page.evaluate(() => { const bar = document.querySelector("[data-adv-message-bar]").getBoundingClientRect(), last = [...document.querySelectorAll("article")].pop()?.getBoundingClientRect(); const nav = [...document.querySelectorAll("nav")].find((n) => getComputedStyle(n).position === "fixed" && n.offsetHeight); return { under: Math.round((nav ? nav.getBoundingClientRect().top : innerHeight) - bar.bottom), clear: last ? Math.round(bar.top - last.bottom) : 0, y: scrollY }; });
/* In the app style the bar floats a little above what is under it. */
const stands = byLook(8, 0);
for (const [width, height] of [[390, 844], [844, 390], [1280, 800]]) {
  await talk(width, height);
  let f = await foot();
  check(`message bar at ${width}px: opens at the newest message, above the navigation`, f.under === stands && f.clear >= 0 && f.y > 0, JSON.stringify(f));
  await page.fill(reply, "One\nTwo\nThree\nFour");
  await wait(150);
  f = await foot();
  check(`message bar at ${width}px: grows without covering the newest message`, f.under === stands && f.clear >= 0 && (await page.$eval(reply, (e) => e.offsetHeight)) > 60, JSON.stringify(f));
  await talk(width, height, "{start:1}");
  /* On a short screen the top bar always scrolls away; otherwise there is nothing to scroll. */
  const spare = height < 480 ? await page.$eval("header", (e) => e.offsetHeight) : 0;
  check(`message bar at ${width}px: at the foot with one message too, and nothing scrolls`, same(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), spare) && (await foot()).under === stands, JSON.stringify(await foot()));
}
await talk(1280, 800);
const newest = page.getByRole("button", { name: "To the newest message" });
check("message bar: no button to the newest message for who is there", (await newest.count()) === 0);
await page.evaluate(() => window.scrollTo(0, 100));
await wait(150);
await newest.click();
await wait(150);
{ const f = await foot(); check("message bar: the button leads to the newest message and goes away", f.clear >= 0 && f.clear < 80 && (await newest.count()) === 0, JSON.stringify(f)); }
await page.click(reply);
await page.keyboard.type("Hello");
await page.keyboard.press("Shift+Enter");
await page.keyboard.type("there ");
await page.keyboard.press("Enter");
await wait(150);
await drawn();
check("message bar: Enter sends once, Shift+Enter is a new line, and the box is ready for the next", same(await log(), [["Hello\nthere"]]) && (await page.inputValue(reply)) === "" && (await foot()).clear >= 0 && await page.evaluate(() => document.activeElement.tagName === "TEXTAREA"));
await page.keyboard.press("Enter");
check("message bar: nothing written, nothing sent", same(await log(), []) && (await page.inputValue(reply)) === "");
await page.evaluate(() => scrollTo(0, 200));
await wait(100);
await page.evaluate(() => window.__add("New"));
await wait(150);
check("message bar: someone who reads further up stays there", (await page.evaluate(() => scrollY)) === 200, String(await page.evaluate(() => scrollY)));
await talk(1280, 800);
await page.evaluate(() => { scrollTo(0, 200); window.__add("New"); });
await wait(150);
await drawn();
check("message bar: a message that comes just as someone scrolls up does not pull them down", (await page.evaluate(() => scrollY)) === 200, String(await page.evaluate(() => scrollY)));
await talk(1280, 800, "{start:3, send:() => new Promise((yes, no) => { window.__no = no; })}");
await page.fill(reply, "Keep me");
await page.click("button[aria-label=Send]");
await page.keyboard.press("Enter");
await page.evaluate(() => window.__no(new Error()));
await wait(100);
check("message bar: a message that could not be sent is still in the box", (await page.inputValue(reply)) === "Keep me" && same(await log(), [["Keep me"]]) && !(await page.$eval(reply, (e) => e.readOnly)));
const supports = await page.evaluateHandle(() => CSS.supports);
await page.evaluate(() => { CSS.supports = () => false; });
await talk(1280, 800);
const line = await page.$eval(reply, (e) => parseFloat(e.style.height));
await page.fill(reply, "One\nTwo\nThree");
const lines = await page.$eval(reply, (e) => parseFloat(e.style.height));
await page.evaluate((was) => { CSS.supports = was; }, supports);
check("message bar: a browser that can't size it to its text gets the height measured", line >= 35 && line <= 41 && lines > line + 30, `${line} ${lines}`);

/* A conversation beside its list: the pane scrolls when both show, the page when one does. */
await page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense; window.Mail = () => { const [all, set] = useState(Array.from({ length: 30 }, (_, i) => `Message ${i}`)); window.__add = (t) => set((a) => [...a, t]); return h(A.AppShell, { title: "App", navigation: [{ items: [{ label: "Home", href: "#", icon: "home" }] }] }, h(A.Toaster), h(A.SplitView, { onBack() {}, list: h(A.List, null, h(A.ListItem, { title: "Talk", href: "#" })), detail: h(A.Page, { title: "Talk" }, all.map((t, i) => h(A.Entry, { key: i, title: "Anna" }, t)), h(A.MessageBar, { label: "Reply", onSend: (t) => window.__add(t) })) })); }; });
const resize = async (width, height) => { await page.setViewportSize({ width, height }); await wait(200); };
/** How far the message is above the bar. */
const above = (text) => page.evaluate((t) => Math.round(document.querySelector("[data-adv-message-bar]").getBoundingClientRect().top - [...document.querySelectorAll("article")].find((e) => e.textContent.endsWith(t)).getBoundingClientRect().bottom), text);
const wheel = async (by) => { await page.mouse.move(600, 300); await page.mouse.wheel(0, by); await wait(200); };
await page.setViewportSize({ width: 1280, height: 800 });
await render("h(window.Mail)");
for (const [width, height, how] of [[600, 850, "folded"], [1280, 800, "opened again"]]) {
  await resize(width, height);
  const kept = (await foot()).clear;
  await page.evaluate((t) => window.__add(t), how);
  await wait(150);
  const next = (await foot()).clear;
  check(`message bar, ${how}: still at the newest message, and follows the next`, kept >= 0 && kept < 80 && next >= 0 && next < 80, `${kept} ${next}`);
}
await wheel(-700);
const middle = await page.evaluate(() => { const top = document.querySelector("[data-adv-message-bar]").getBoundingClientRect().top; return [...document.querySelectorAll("article")].filter((e) => e.getBoundingClientRect().bottom <= top).pop().textContent.match(/Message \d+/)[0]; });
await resize(600, 850);
const folded = await above(middle);
await resize(1280, 800);
const opened = await above(middle);
check("message bar: someone who reads further up keeps their place when the screen folds and opens", [folded, opened].every((gap) => gap > -60 && gap < 120), `${middle}: ${folded} ${opened}`);
await page.fill(reply, "Mine");
await page.keyboard.press("Enter");
await wait(200);
check("message bar: your own message comes into view, also from further up", (await foot()).clear >= 0 && (await foot()).clear < 80, JSON.stringify(await foot()));

/* ---- 15b. The browser's own bar goes away and comes back under a finger that moves the page ---- */
{ const touch = await harness(browser, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 620 } });
  await touch.page.evaluate(() => { document.head.append(Object.assign(document.createElement("meta"), { name: "viewport", content: "width=device-width, initial-scale=1" })); });
  await touch.page.evaluate(() => { const { createElement: h } = React, A = window.Advisense; window.Start = ({ talk }) => h(A.AppShell, { title: "App", navigation: [{ items: [{ label: "Home", href: "#", icon: "home" }] }] }, h(A.Page, { title: "For you" }, Array.from({ length: 30 }, (_, i) => h(A.Entry, { key: i, title: "Anna" }, `Message ${i}`)), h(A.MessageBar, { label: "Ask", opensAtTop: !talk, onSend() {} }))); });
  const y = () => touch.page.evaluate(() => scrollY), left = () => touch.page.evaluate(() => Math.round(document.documentElement.scrollHeight - innerHeight - scrollY));
  const size = async (height) => { await touch.page.setViewportSize({ width: 390, height }); await touch.page.waitForTimeout(50); };
  const go = async (to) => { await touch.page.evaluate((top) => scrollTo(0, top), to); await touch.page.waitForTimeout(100); };
  for (const talk of [false, true]) {
    const where = talk ? "in a conversation" : "on a start page";
    await size(620);
    await touch.render(`h(window.Start, {talk:${talk}})`);
    await go(300);
    const places = [];
    for (const height of [634, 648, 662, 676, 648, 620]) { await size(height); places.push(await y()); }
    check(`message bar, ${where}: the page stays under the finger while the browser's bar goes and comes`, places.every((place) => place === 300), places.join(" "));
    /* A keyboard that makes the window smaller takes the same words up with the bar. */
    await size(340);
    check(`message bar, ${where}: a keyboard still takes along what was read`, (await y()) > 400, String(await y()));
  }
  await size(676);
  await go(99999);
  await touch.page.evaluate(() => scrollBy(0, -30));
  await touch.page.waitForTimeout(100);
  const near = await y();
  await size(620);
  check("message bar: someone who leaves the end is not pulled back when the browser's bar comes", (await y()) === near, `${near} ${await y()}`);
  await go(99999);
  await size(676);
  await size(620);
  check("message bar: at the end, the end stays in view when the browser's bar comes and goes", (await left()) <= 1, String(await left()));
  await touch.page.context().close(); }

/* ---- 16. Toasts leave the bar at the foot of the screen free ---- */
const overBar = (sel) => page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top - document.querySelector("[data-adv-toast]").getBoundingClientRect().bottom), sel);
for (const [width, height] of [[390, 844], [844, 390], [1280, 800]]) {
  await page.setViewportSize({ width, height });
  await render("h(window.Mail)");
  await page.evaluate(() => window.Advisense.toast.add({ title: "Not sent", description: "Try again.", timeout: 0 }));
  await wait(500);
  const gap = await overBar("[data-adv-message-bar]");
  check(`toast at ${width}px: above the message bar`, gap >= 8 && gap < 40, String(gap));
  await page.fill(reply, "One\nTwo\nThree\nFour");
  await wait(400);
  const grown = await overBar("[data-adv-message-bar]");
  check(`toast at ${width}px: goes up with a message bar that grows`, grown >= 8 && grown < 40, String(grown));
  await page.click("[data-adv-toast] button[aria-label=Dismiss]");
  await wait(300);
}
await page.setViewportSize({ width: 390, height: 844 });
await render("h(A.AppShell, {title:'App', navigation:[{items:[{label:'Home', href:'#', icon:'home'}]}]}, h(A.Toaster), h(A.Page, {title:'New'}, h('div', {style:{height:1500}}), h(A.ActionBar, null, h(A.Button, null, 'Save'))))");
await page.evaluate(() => window.Advisense.toast.add({ title: "Saved", timeout: 0 }));
await wait(500);
{ const gap = await overBar("[data-adv-action-bar]"); check("toast: above an action bar that stays at the foot of a phone", gap >= 8 && gap < 40, String(gap)); }
await page.click("[data-adv-toast] button[aria-label=Dismiss]");
await page.setViewportSize({ width: 1280, height: 800 });

/* ---- 17. What is open or being typed in a table outlives a render of the app ---- */
await page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense; window.Rows = () => { const [rows, set] = useState(["a", "b", "c"].map((id) => ({ id }))); const [n, tick] = useState(0); window.__tick = () => tick((x) => x + 1); window.__drop = (id) => set((all) => all.filter((r) => r.id !== id));
  /* Written in the component, as in the guide: new functions on every render. */
  const columns = [{ accessorKey: "id", header: () => h("b", null, `ID ${n}`) }, { id: "note", header: "Note", cell: ({ row }) => h(A.Input, { id: `note-${row.id}`, "aria-label": "Note", onChange: () => window.__tick() }) },
    { id: "menu", header: "", meta: { actions: true }, cell: ({ row }) => h(A.AlertDialog, null, h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, { render: h(A.Button, { id: `menu-${row.id}`, variant: "ghost", icon: "more_vert", "aria-label": "Actions" }) }), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, "Open"))), h(A.AlertDialogTrigger, { render: h(A.Button, { id: `ask-${row.id}` }, "Delete") }), h(A.AlertDialogContent, null, h(A.AlertDialogTitle, null, `Delete ${row.id}?`), h(A.DialogFooter, null, h(A.AlertDialogCancel, null, "Cancel"), h(A.AlertDialogAction, { onClick() {} }, "Delete")))) }];
  return h("div", null, h(A.DataTable, { getRowId: (r) => r.id, columns, data: rows }), h(A.List, null, rows.map((r) => h(A.ListItem, { key: r.id, title: r.id, actions: h(A.Button, { id: `item-${r.id}` }, "Remove") })))); }; });
await render("h(window.Rows)");
await page.click("#note-a");
await page.keyboard.type("Hello");
check("data table: a field in a cell keeps the focus while the app follows the typing", (await page.inputValue("#note-a")) === "Hello" && (await page.textContent("thead b")) === "ID 5", await page.inputValue("#note-a"));
await page.click("#menu-a");
await wait(200);
await page.evaluate(() => window.__tick());
await wait(200);
check("data table: an open row menu stays open when the app renders", (await page.locator("[role=menu]").count()) === 1);
await page.keyboard.press("Escape");
await wait(200);
await page.click("#ask-a");
await wait(200);
await page.evaluate(() => window.__tick());
await wait(200);
check("data table: a question asked in a row stays open when the app renders", (await page.locator("[role=alertdialog]").count()) === 1);
await page.locator("[role=alertdialog]").getByRole("button", { name: "Delete" }).click();
await wait(400);
const asked = await page.evaluate(() => document.activeElement?.id);
await page.evaluate(() => window.__drop("a"));
await wait(150);
check("data table: a row that goes after its question closed leaves the focus in the table", asked === "ask-a" && await page.evaluate(() => !!document.activeElement.closest("table") || !!document.activeElement.querySelector(":scope table")), `${asked} ${await page.evaluate(() => document.activeElement.tagName)}`);
await page.focus("#item-b");
await page.evaluate(() => window.__drop("b"));
await wait(150);
check("list: a row that goes leaves the focus in the list", await page.evaluate(() => document.activeElement !== document.body && !!document.activeElement.querySelector("#item-c")), await page.evaluate(() => document.activeElement.tagName));

/* ---- Dictation: what is said joins what is written, and nothing is lost or sent ---- */
await page.setViewportSize({ width: 1280, height: 800 });
const speak = (props = "") => `h(A.Dictation, {onStart:()=>{ log('start'); return new Promise((yes, no) => { window.__begin = yes; window.__refuse = (name) => no(Object.assign(new Error(), {name})); }); }, onStop:()=>{ log('stop'); return new Promise((yes, no) => { window.__said = yes; window.__lost = no; }); }, onDiscard:()=>log('discard'), getLevel:()=>0.5, ${props}})`;
const area = (props = "", more = "") => `h(A.Field, {label:'Note'}, h(A.Textarea, {id:'note', ${more} actions:${speak(props)}}))`;
const bar = `h(A.Page, {title:'T'}, h(A.MessageBar, {label:'Ask', onSend:(t)=>log('send', t), actions:h(A.Button, {icon:'attach_file', 'aria-label':'Attach'}), actionsAfter:${speak()}}))`;
const tell = async (fn, value) => { await page.evaluate(([f, v]) => window[f](v), [fn, value]); await wait(60); };
const names = () => log().then((l) => l.map(([w]) => w).join());
const mic = "button[aria-label=Dictate]", stopIt = "button:text-is('Done')", retry = "button:text-is('Try again')", dropIt = "button[aria-label='Discard recording']";
const dictate = async (words) => { await page.click(mic); await tell("__begin"); await page.click(stopIt); await tell("__said", words); };

await render(area("", "defaultValue:'One three.', onChange:(e)=>log('change', e.target.value),"));
await dictate("Four.");
check("dictation: a box nobody has been in gets the text at its end, with a space", (await page.inputValue("#note")) === "One three. Four." && (await log()).some(([w, v]) => w === "change" && v === "One three. Four."), await page.inputValue("#note"));
await page.evaluate(() => { const e = document.querySelector("#note"); e.focus(); e.setSelectionRange(0, 3); });
await dictate("two");
check("dictation: text goes in after the cursor and replaces no selection", (await page.inputValue("#note")) === "One two three. Four." && await page.evaluate(() => document.activeElement.id === "note" && document.activeElement.selectionStart === 7), await page.inputValue("#note"));
await page.keyboard.press("Control+z");
check("dictation: Undo takes it away again", (await page.inputValue("#note")) === "One three. Four.", await page.inputValue("#note"));

await render(area());
await page.focus(mic);
await page.keyboard.press("Enter");
await tell("__begin");
const kept = await page.evaluate(() => document.activeElement.textContent);
await page.click(dropIt);
check("dictation: started and stopped with one button, which keeps the focus", kept.endsWith("Done") && await page.evaluate(() => document.activeElement.getAttribute("aria-label") === "Dictate") && (await names()) === "start,discard", kept);
await page.click(mic); await tell("__begin"); await page.click(stopIt); await page.click(dropIt); await tell("__said", "Late");
check("dictation: an answer to a recording that was thrown away is ignored", (await page.inputValue("#note")) === "" && (await names()) === "start,stop,discard");
await page.click(mic); await tell("__begin"); await page.click(stopIt); await tell("__lost");
const failed = await page.textContent("[role=alert]");
await page.click(retry); await tell("__said", "Saved");
check("dictation: what could not be turned into text is tried again, not spoken again", failed.includes("recording is kept") && (await page.inputValue("#note")) === "Saved" && (await names()) === "start,stop,stop", failed);
for (const [name, words] of [["NotAllowedError", "blocked"], ["NotFoundError", "No microphone"], ["AbortError", "didn’t start"]]) {
  await page.click(mic); await tell("__refuse", name);
  check(`dictation: ${name} is explained`, (await page.textContent("[role=alert]")).includes(words));
  await page.click("button[aria-label=Dismiss]");
}
await names();
await page.click(mic); await tell("__begin"); await page.click(stopIt); await tell("__said", " ");
check("dictation: silence is said, and adds nothing", (await page.textContent("[role=alert]")).includes("No words") && (await page.inputValue("#note")) === "Saved");
await render(area("maxSeconds:1"));
await page.click(mic); await tell("__begin"); await wait(1250);
check("dictation: the longest recording stops by itself, once", (await names()) === "start,stop");
await tell("__said", "Enough");
check("dictation: and its text is kept", (await page.inputValue("#note")) === "Enough");
await page.click(mic);
await render("h(A.Text, null, 'Gone')");
check("dictation: leaving the page while it starts lets go of the microphone", same(await page.evaluate(() => document.querySelectorAll("[data-adv-dictation]").length), 0));
await render(`h(function Leaves(){ const [on, set] = React.useState(true); window.__leave = () => set(false); return on ? ${area()} : null; })`);
await page.click(mic); await tell("__begin"); await tell("__leave");
check("dictation: leaving the page while it listens throws the recording away", (await names()) === "start,discard");
await render(`h(A.Field, {label:'Note', disabled:true}, h(A.Textarea, {actions:${speak()}}))`);
check("dictation: off in a field that is off", await page.isDisabled(mic));

await render(bar);
await page.click(mic);
await page.fill("textarea", "Typed");
await tell("__begin");
check("dictation in a message bar: text typed while the browser asks stays in sight", await page.isVisible("textarea") && !(await page.isVisible("button[aria-label=Send]")));
await page.focus("textarea");
await page.keyboard.press("Enter");
await page.keyboard.type(" on");
await page.click(stopIt); await tell("__said", "and said.");
check("dictation in a message bar: it joins the text, and nothing is sent", (await page.inputValue("textarea")) === "Typed on and said." && (await names()) === "start,stop", await page.inputValue("textarea"));
await page.keyboard.press("Enter");
check("dictation in a message bar: the person sends it", same(await log(), [["send", "Typed on and said."]]));
const barHeight = () => page.$eval("[data-adv-message-bar]", (e) => e.offsetHeight);
const rest = await barHeight();
await page.click(mic); await tell("__begin");
check("dictation in a message bar: an empty box gives its place, and the bar keeps its height", !(await page.isVisible("textarea")) && (await barHeight()) === rest, `${rest} ${await barHeight()}`);
await page.click(stopIt); await tell("__said", "Hello");
check("dictation in a message bar: the box is back with the text and the focus", (await page.inputValue("textarea")) === "Hello" && await page.evaluate(() => document.activeElement.tagName === "TEXTAREA"));
await page.fill("textarea", "");
await page.click(mic); await tell("__refuse", "NotAllowedError");
check("dictation in a message bar: a problem takes the place of an empty box", !(await page.isVisible("textarea")) && (await page.isVisible("[role=alert]")));
await page.click("button[aria-label=Dismiss]");
check("dictation in a message bar: and the box is back", await page.isVisible("textarea"));

/* What goes wrong is said in the height the box already has, at every width. */
for (const width of [320, 393, 700, 1000]) for (const [what, code] of [["box", area()], ["bar", bar]]) {
  await render(`h('div', {id:'slot', style:{width:${width}}}, ${code})`);
  const height = () => page.$eval("#slot textarea", (e) => (e.closest("[data-adv-message-bar]") ?? e.parentElement).offsetHeight);
  const before = await height(), heights = [];
  for (const name of ["NotAllowedError", "NotFoundError", "AbortError"]) { await page.click(mic); await tell("__refuse", name); heights.push(await height()); await page.click("button[aria-label=Dismiss]"); }
  await page.click(mic); await tell("__begin"); await page.click(stopIt); await tell("__lost"); heights.push(await height());
  check(`dictation in a ${width}px ${what}: a problem makes nothing taller`, heights.every((h) => h === before), `${before} ${heights}`);
}

/* Every step fits a narrow place. */
for (const width of [240, 320]) for (const [what, code] of [["box", area("maxSeconds:120")], ["bar", bar]]) {
  await render(`h('div', {id:'slot', style:{width:${width}}}, ${code})`);
  const spill = async (step) => { const over = await page.evaluate(() => { const right = document.querySelector("#slot").getBoundingClientRect().right; return [...document.querySelectorAll("#slot button, #slot [role=timer], #slot [role=alert]")].filter((e) => e.getBoundingClientRect().right > right + 0.5).length; }); check(`dictation in a ${width}px ${what}: ${step} fits`, over === 0); };
  await page.click(mic); await tell("__begin"); await spill("listening");
  await page.click(stopIt); await spill("turning into text");
  await tell("__lost"); await spill("a message");
}
{ const touch = await harness(browser, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await touch.render(`h(A.Textarea, {id:'note', actions:h(A.Dictation, {onStart:async()=>{}, onStop:async()=>'Hello', onDiscard(){}})})`);
  await touch.page.tap(mic); await touch.page.tap(stopIt); await touch.page.waitForTimeout(100);
  check("dictation on a touch screen: the text comes without opening the keyboard", (await touch.page.inputValue("#note")) === "Hello" && await touch.page.evaluate(() => document.activeElement.tagName !== "TEXTAREA"));
  await touch.page.context().close(); }

await browser.close();
report.done(`${count} assertions`);
