// Filling-in check, against the built package: a Form describes itself to the app's AI, takes its answer into every kind of control, and gives it back on Undo.
// Run: npm run test:filling
import { launch, reporter, harness } from "./lib.mjs";

const report = reporter("filling");
const browser = await launch();
const { page, render, log } = await harness(browser);
page.on("pageerror", (e) => report.fail(`page error: ${String(e).slice(0, 200)}`));
let count = 0;
const check = (name, ok, detail = "") => { count++; if (!ok) report.fail(`${name}${detail ? `: ${detail}` : ""}`); };
const eq = (name, got, wanted) => check(name, JSON.stringify(got) === JSON.stringify(wanted), `got ${JSON.stringify(got)}, wanted ${JSON.stringify(wanted)}`);
const settle = () => page.waitForTimeout(80);
const box = "[data-adv-form-fill] textarea";
const says = () => page.$eval("[data-adv-form-fill] > [role=status]", (e) => e.textContent);
const marks = () => page.$$eval("[data-adv-filled]", (all) => all.length);
/** Opens the box if it is closed, writes in it and presses Enter. */
const opener = "[data-adv-form-fill=closed] button";
const ask = async (text) => { if (await page.$(opener)) await page.click(opener); await page.fill(box, text); await page.press(box, "Enter"); await settle(); };
const state = () => page.$eval("[data-adv-form-fill]", (e) => e.getAttribute("data-adv-form-fill"));
const focused = () => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent.replace(/^auto_awesome/, ""));
const press = (name) => page.getByRole("button", { name, exact: true }).first().click();

/** The provider with an AI that answers with window.__answer (a value, or a promise), and notes what it was asked. */
const withAi = (content, props = "") => `h(A.AdvisenseProvider, {onFill: (r) => { window.__asked = {text: r.text, fields: r.fields, earlier: r.earlier}; window.__signal = r.signal; return window.__down ? Promise.reject(new Error("down")) : Promise.resolve(window.__answer); } ${props}}, ${content})`;
const answer = (value) => page.evaluate((v) => { window.__answer = v; }, value);
const asked = () => page.evaluate(() => window.__asked);
const field = (label, control, props = "") => `h(A.Field, {label:'${label}' ${props}}, ${control})`;
const form = (...kids) => `h(A.Form, {onSubmit:(e)=>{ e.preventDefault(); log('sent', Object.fromEntries(new FormData(e.target))); }}, ${kids.join(", ")}, h(A.Button, {type:'submit'}, 'Save'), h(A.Button, {type:'reset'}, 'Reset'))`;

/* ---- 1. Every kind of control: described, filled in, sent, undone ---- */
const select = (props) => `h(A.Select, {items:{a:'Anna', e:'Erik'} ${props}}, h(A.SelectTrigger, null), h(A.SelectContent, null, h(A.SelectItem, {value:'a'}, 'Anna'), h(A.SelectItem, {value:'e'}, 'Erik')))`;
const combo = (props, multiple) => `h(A.Combobox, {items:[{value:'se',label:'Sweden'},{value:'fi',label:'Finland'},{value:'no',label:'Norway'}] ${props}}, ${multiple ? "h(A.ComboboxChips, null)" : "h(A.ComboboxInput, null)"}, h(A.ComboboxContent, null, (i)=>h(A.ComboboxItem, {key:i.value, value:i}, i.label)))`;
const all = [
  field("Title", "h(A.Input, {required:true, maxLength:40})", ", name:'title', description:'Short'"),
  field("Mail", "h(A.Input, {icon:'mail', type:'email'})", ", name:'mail'"),
  field("Loss", "h(A.InputGroup, null, h(A.InputGroupInput, null), h(A.InputGroupAddon, {align:'end'}, 'SEK'))", ", name:'loss'"),
  field("Note", "h(A.Textarea, {defaultValue:'Old'})", ", name:'note'"),
  field("Hours", "h(A.NumberField, {min:0, max:100, defaultValue:5})", ", name:'hours'"),
  field("Lead", select(""), ", name:'lead'"),
  field("Team", select(", multiple:true"), ", name:'team'"),
  field("Country", combo(""), ", name:'country'"),
  field("Markets", combo(", multiple:true", true), ", name:'markets'"),
  field("Due", "h(A.DatePicker, null)", ", name:'due'"),
  field("Period", "h(A.DateRangePicker, null)", ", name:'period'"),
  "h(A.Fieldset, {legend:'Likelihood'}, h(A.RadioGroup, {name:'likely'}, h(A.Radio, {value:'low', label:'Low', description:'Once in ten years'}), h(A.Radio, {value:'high', label:'High'})))",
  "h(A.Fieldset, {legend:'Areas'}, h(A.CheckboxGroup, {defaultValue:['it']}, h(A.Checkbox, {value:'it', label:'IT'}), h(A.Checkbox, {value:'hr', label:'HR'}), h(A.Checkbox, {value:'law', label:'Legal'})))",
  "h(A.Checkbox, {label:'I agree', name:'agree'})",
  "h(A.Switch, {label:'Tell the owner', name:'tell', defaultChecked:true})",
  field("Weight", "h(A.Slider, {defaultValue:10})", ", name:'weight'"),
  field("Span", "h(A.Slider, {defaultValue:[10,20]})", ", name:'span'"),
  field("View", "h(A.ToggleGroup, {defaultValue:['day']}, h(A.ToggleGroupItem, {value:'day'}, 'Day'), h(A.ToggleGroupItem, {value:'week'}, 'Week'))", ", name:'view'"),
  field("Password", "h(A.Input, {type:'password'})"), field("Card", "h(A.Input, {autoComplete:'cc-number'})"), field("Code", "h(A.InputOTP, {length:6})"),
  field("Secret", "h(A.Input, {defaultValue:'hush'})", ", hideFill:true"), field("Fixed", "h(A.Input, {disabled:true, defaultValue:'x'})"),
];
await render(withAi(form(...all)));
const before = { title: null, mail: null, loss: null, note: "Old", hours: 5, lead: null, team: [], country: null, markets: [], due: null, period: null, likely: null, areas: ["it"], agree: false, tell: true, weight: 10, span: [10, 20], view: "day" };
const values = { title: "Outage", mail: "a@b.se", loss: 2000000, note: "New", hours: 40, lead: "e", team: ["a", "e"], country: "fi", markets: ["se", "Norway"], due: "2027-03-31", period: "2027-01-01/2027-06-30", likely: "high", areas: ["hr", "law"], agree: true, tell: false, weight: 70, span: [50, 60], view: "week" };
const after = { ...values, loss: "2000000", markets: ["se", "no"] };
await answer({ values });
await ask("Fill it all");
const first = await asked();
eq("each control says what it holds, and secrets are not among them", Object.fromEntries(first.fields.map((f) => [f.name, f.value])), before);
const by = Object.fromEntries(first.fields.map((f) => [f.name, f]));
eq("a text field", by.title, { name: "title", label: "Title", type: "text", value: null, required: true, maxLength: 40, description: "Short" });
eq("its format", [by.mail.format, by.note.format], ["email", "multiline"]);
eq("its unit", by.loss.unit, "SEK");
eq("options", [by.lead.options, by.country.options[1], by.likely.options[0]], [[{ value: "a", label: "Anna" }, { value: "e", label: "Erik" }], { value: "fi", label: "Finland" }, { value: "low", label: "Low", description: "Once in ten years" }]);
check("every filled field has its mark", (await marks()) === 18, `${await marks()} marks`);
check("it says how many", (await says()).startsWith("18 fields"), await says());
eq("nothing is sent by itself", await log(), []);
/* A second question sees the values of now. */
await answer({ message: "Which Anna?" });
await ask("And now?");
eq("each control holds what it was given", Object.fromEntries((await asked()).fields.map((f) => [f.name, f.value])), after);
eq("what was asked before goes along", (await asked()).earlier, [{ text: "Fill it all" }]);
eq("a question from the AI is shown", await says(), "Which Anna?");
check("the marks stay", (await marks()) === 18);
await press("Undo");
await settle();
await answer({});
eq("undo gives the words back", await page.inputValue(box), "Fill it all");
check("undo takes the marks away", (await marks()) === 0, `${await marks()} marks`);
await ask("Look");
eq("undo gives every value back", Object.fromEntries((await asked()).fields.map((f) => [f.name, f.value])), before);
eq("an answer with nothing in it is said", await says(), "Nothing in it matched a field.");
await answer({ values });
await ask("Again");
await press("Save");
const [[, sent]] = await log();
eq("the form sends what was filled in", [sent.title, sent.hours, sent.lead, sent.due, sent.likely, sent.weight], ["Outage", "40", "e", "2027-03-31", "high", "70"]);
check("sending ends it: no marks, no undo", (await marks()) === 0 && (await page.getByRole("button", { name: "Undo" }).count()) === 0);

/* ---- 2. What a field can't hold is left out, and said ---- */
await render(withAi(form(...all)));
await answer({ values: { title: "x".repeat(41), hours: 101, lead: "zoe", team: ["a", "zoe"], country: "Atlantis", due: "2027-02-30", period: "2027-06-30/2027-01-01", likely: 5, agree: "perhaps", span: [60, 50], weight: "much", nobody: 1, note: { a: 1 }, mail: "ok@b.se" } });
await ask("Nonsense");
eq("left out", await says(), "1 field filled in. Check it before you save. Not filled in: Title, Note, Hours, Lead, Team, Country, Due, Period, Likelihood, I agree, Weight, Span.");
check("only one mark", (await marks()) === 1);

/* ---- 3. The app owns the values, all in one object ---- */
await render(withAi(`h(() => { const [v, set] = React.useState({name:'', lead:null, on:false, due:undefined}); window.__v = v;
  return h(A.Form, null, ${field("Name", "h(A.Input, {value:v.name, onChange:(e)=>set({...v, name:e.target.value})})")},
    ${field("Lead", select(", value:v.lead, onValueChange:(lead)=>set({...v, lead})"))},
    h(A.Switch, {label:'On', checked:v.on, onCheckedChange:(on)=>set({...v, on})}),
    ${field("Due", "h(A.DatePicker, {value:v.due, onValueChange:(due)=>set({...v, due})})")}); })`));
await answer({ values: { name: "Ann", lead: "Erik", on: true, due: "2027-01-02" } });
await ask("All of it");
eq("no change is lost in an object the app keeps", await page.evaluate(() => { const v = window.__v; return [v.name, v.lead, v.on, v.due?.getDate()]; }), ["Ann", "e", true, 2]);

/* ---- 4. What the person does counts for more ---- */
const two = [field("Name", "h(A.Input, {id:'name'})"), field("City", "h(A.Input, {id:'city'})")];
await render(withAi(form(...two)));
await page.evaluate(() => { window.__answer = new Promise((done) => { window.__done = done; }); });
await ask("Ann in Oslo");
check("while it works there is a way to stop", await page.getByRole("button", { name: "Stop" }).isVisible());
await page.fill("#name", "Mine");
await page.evaluate(() => window.__done({ values: { name: "Ann", city: "Oslo" } }));
await settle();
eq("what one changed meanwhile stays", [await page.inputValue("#name"), await page.inputValue("#city"), await marks()], ["Mine", "Oslo", 1]);
await page.fill("#city", "Bergen");
eq("a change takes the mark away", await marks(), 0);
await press("Undo");
eq("undo leaves what one changed", await page.inputValue("#city"), "Bergen");
await page.evaluate(() => { window.__answer = new Promise((done) => { window.__done = done; }); });
await ask("Stop this");
await press("Stop");
check("stop aborts", await page.evaluate(() => window.__signal.aborted));
await page.evaluate(() => window.__done({ values: { name: "Late" } }));
await settle();
eq("an answer after that changes nothing, and the words are still there", [await page.inputValue("#name"), await page.inputValue(box)], ["Mine", "Stop this"]);
await page.evaluate(() => { window.__down = true; });
await ask("Try");
eq("when it fails the words are kept", [await page.inputValue(box), (await says()).startsWith("That did not work")], ["Try", true]);
await page.evaluate(() => { window.__down = false; });

/* ---- 5. Speaking ---- */
await render(withAi(form(...two), ", createRecorder: () => ({onStart: async () => {}, onStop: async () => 'Ann in Oslo', onDiscard(){}})"));
await answer({ values: { name: "Ann", city: "Oslo" } });
await press("Talk to fill in the form");
await settle();
check("it listens from the first press", (await page.$("[data-adv-dictation=listening]")) !== null);
await press("Discard recording");
await settle();
eq("a recording thrown away closes the box again", [await state(), await focused()], ["closed", "Talk to fill in the form"]);
await press("Talk to fill in the form");
await settle();
await press("Done");
await page.waitForTimeout(200);
eq("what is said fills in the form at once", [(await asked()).text, await page.inputValue("#name"), await page.inputValue("#city")], ["Ann in Oslo", "Ann", "Oslo"]);
eq("and the form has its place back", [await state(), await focused(), await says()], ["closed", "Change with AI", "2 fields filled in. Check them before you save."]);
await render(withAi(form(...two), ", createRecorder: () => ({onStart: () => Promise.reject(Object.assign(new Error(), {name:'NotAllowedError'})), onStop: async () => '', onDiscard(){}})"));
await press("Talk to fill in the form");
await settle();
check("a microphone that is blocked is said", (await page.$("[data-adv-dictation=problem]")) !== null);
await press("Dismiss");
await settle();
eq("and put aside", await state(), "closed");

/* ---- 5b. The button and the box it opens ---- */
await render(withAi(form(...two)));
eq("at rest there is one button and no box", [await page.$$eval("[data-adv-form-fill] button", (all) => all.map((e) => e.textContent.replace(/^auto_awesome/, ""))), (await page.$(box)) === null], [["Fill in for me"], true]);
await press("Fill in for me");
check("it opens the box, with the focus in it", await page.$eval(box, (e) => e === document.activeElement));
await page.fill(box, "Half a thought");
await page.press(box, "Escape");
await settle();
eq("Escape closes it, and the focus is back", [await state(), await focused()], ["closed", "Fill in for me"]);
await press("Fill in for me");
eq("what was written is still there", await page.inputValue(box), "Half a thought");
await press("Close");
eq("so does its Close", await state(), "closed");
await press("Fill in for me");
await page.focus("#city");
await settle();
eq("and going on to a field, which keeps the focus", [await state(), await page.evaluate(() => document.activeElement.id)], ["closed", "city"]);
await press("Fill in for me");
eq("with the words still there", await page.inputValue(box), "Half a thought");
await page.fill(box, "");
await press("Close");
await answer({ values: { name: "Ann" } });
await ask("Ann");
eq("done, it is a button again", [await page.$$eval("[data-adv-form-fill] button", (all) => all.map((e) => e.textContent.replace(/^auto_awesome/, ""))), await focused()], [["1 field filled in", "Undo"], "Change with AI"]);
await press("Undo");
await settle();
eq("undo works from there", [await page.inputValue("#name"), await state(), await focused()], ["", "closed", "Fill in for me"]);

/* ---- 6. Where the box is ---- */
const shown = () => page.$$eval("[data-adv-form-fill]", (e) => e.length);
await render(form(...two)); eq("no AI, no box", await shown(), 0);
await render(withAi(form(two[0]))); eq("not over one field", await shown(), 0);
await render(withAi(`h(A.Form, {hideFill:true}, ${two.join(", ")})`)); eq("not where it is hidden", await shown(), 0);
await render(withAi(`h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.Form, null, h(A.DialogHeader, null, h(A.DialogTitle, null, 'Edit')), h(A.DialogBody, null, ${two.join(", ")}), h(A.DialogFooter, null, h(A.Button, null, 'Save')))))`));
const byName = (name) => page.getByRole("button", { name, exact: true }).first().evaluate((e) => { const r = e.getBoundingClientRect(); return { right: r.right, middle: Math.round(r.top + r.height / 2) }; });
const [ours, save] = [await byName("Fill in for me"), await byName("Save")];
check("in a dialog it stands at the right, above its buttons", ours.middle < save.middle - 20 && Math.abs(ours.right - save.right) < 60, JSON.stringify([ours, save]));
eq("the focus starts in the first field", await page.evaluate(() => document.activeElement?.id), "name");
await press("Fill in for me");
await page.press(box, "Escape");
await settle();
await press("Fill in for me");
check("the box is one line high, and the buttons stay in sight", await page.$eval("[data-adv-form-fill] [role=group]", (e) => e.offsetHeight < 60) && await page.getByRole("button", { name: "Save" }).isVisible());
await page.fill(box, "One thing after another, and then some more of it, so that the words no longer fit beside the buttons of the box and need lines of their own.");
await settle();
check("it grows with the words", await page.$eval("[data-adv-form-fill] [role=group]", (e) => e.offsetHeight > 75));
await page.fill(box, "");
await page.press(box, "Escape");
await settle();
check("Escape in the box leaves the dialog open", (await page.$("[role=dialog]")) !== null && (await state()) === "closed");
await answer({ values: { name: "Ann" } });
await ask("Ann");
eq("and works there", await page.inputValue("#name"), "Ann");
/* In a dialog no field is under it, wherever one has scrolled to: in a low window too, without a footer, and with the form in the body alone. */
const many = Array.from({ length: 12 }, (_, n) => field(`F${n}`, "h(A.Input, null)"));
const footer = "h(A.DialogFooter, null, h(A.Button, null, 'Save'))", header = "h(A.DialogHeader, null, h(A.DialogTitle, null, 'Edit'))";
for (const [name, height, inside] of [
  ["a dialog", 700, `h(A.Form, null, ${header}, h(A.DialogBody, null, ${many.join(", ")}), ${footer})`],
  ["a low one", 330, `h(A.Form, null, ${header}, h(A.DialogBody, null, ${many.join(", ")}), ${footer})`],
  ["one without a footer", 700, `h(A.Form, null, ${header}, h(A.DialogBody, null, ${many.join(", ")}))`],
  ["one with the form in its body", 700, `${header}, h(A.DialogBody, null, h(A.Form, null, ${many.join(", ")})), ${footer}`],
]) {
  await page.setViewportSize({ width: 700, height });
  await render(withAi(`h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, ${inside}))`));
  const covered = await page.$eval("[data-adv-dialog-body]", (body) => {
    const pill = document.querySelector("[data-adv-form-fill] [role=group]").getBoundingClientRect(), out = [];
    for (const at of [0, 90, body.scrollHeight]) {
      body.scrollTop = at;
      const end = body.getBoundingClientRect().bottom;
      out.push([...body.querySelectorAll("input")].some((i) => { const r = i.getBoundingClientRect(); return Math.min(r.bottom, end) > pill.top && r.top < Math.min(pill.bottom, end); }));
    }
    return out;
  });
  eq(`no field is under it in ${name}`, covered, [false, false, false]);
  await answer({ values: { f0: "Ann" } });
  await ask("Ann");
  eq(`and it works in ${name}`, await page.$eval("[data-adv-dialog-body] input", (e) => e.value), "Ann");
}
await page.setViewportSize({ width: 1280, height: 800 });
/* A phone's keyboard comes over the page without a change of its size: what is written in stays above it. */
const keyboard = (px) => page.evaluate((k) => { const seen = window.visualViewport; Object.defineProperty(seen, "height", { value: innerHeight - k, configurable: true }); seen.dispatchEvent(new Event("resize")); }, px);
for (const [name, width, height, up, inside] of [
  ["a dialog", 390, 780, 336, `h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.Form, null, ${header}, h(A.DialogBody, null, ${many.join(", ")}), ${footer})))`],
  ["a dialog on a phone held sideways", 844, 390, 200, `h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.Form, null, ${header}, h(A.DialogBody, null, ${many.join(", ")}), ${footer})))`],
  ["a sheet from below", 390, 780, 336, `h(A.Sheet, {defaultOpen:true, side:'bottom'}, h(A.SheetContent, null, h(A.Form, null, h(A.DialogHeader, null, h(A.SheetTitle, null, 'Edit')), h(A.DialogBody, null, ${many.join(", ")}), ${footer})))`],
  ["a page", 390, 780, 336, `h(A.Page, null, h(A.Form, null, ${many.join(", ")}, h(A.ActionBar, null, h(A.Button, null, 'Save'))))`],
]) {
  await page.setViewportSize({ width, height });
  await keyboard(0);
  await render(withAi(inside));
  const place = () => page.$eval("[data-adv-form-fill] [role=group]", (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; });
  const rest = await place();
  await press("Fill in for me");
  await keyboard(up);
  await page.fill(box, "One thing after another, and then some more of it, so that the words no longer fit beside the buttons.");
  await settle();
  const [top, bottom] = await place();
  /* The last field can be brought in sight, whole, over the box. */
  const last = await page.evaluate(() => { const all = document.querySelectorAll("form input"), el = all[all.length - 1]; const body = el.closest("[data-adv-dialog-body]") ?? document.scrollingElement; body.scrollTop = body.scrollHeight; return el.getBoundingClientRect().bottom; });
  /* (On a page a phone lets one move what is seen up over the keyboard as well.) */
  check(`the last field can be reached with the box open in ${name}`, last <= (await place())[0] + (name === "a page" ? up : 0), `${last}, ${await place()}`);
  check(`the box is above the keyboard in ${name}`, top >= 0 && bottom <= height - up, JSON.stringify([top, bottom]));
  await page.evaluate(() => { document.scrollingElement.scrollTop = 0; });
  await page.fill(box, "");
  await press("Close");
  await keyboard(0);
  await settle();
  eq(`and back in its place after it in ${name}`, await place(), rest);
}
await page.evaluate(() => { delete window.visualViewport.height; });
await page.setViewportSize({ width: 1280, height: 800 });
/* What must stay with the person: one box, one switch, or all in a Fieldset. */
await render(withAi(form(...two, "h(A.Checkbox, {label:'Mine', hideFill:true})", "h(A.Switch, {label:'Quiet', hideFill:true})", "h(A.Checkbox, {label:'Shown'})",
  `h(A.Fieldset, {legend:'Private', hideFill:true}, h(A.Checkbox, {label:'One'}), h(A.CheckboxGroup, null, h(A.Checkbox, {value:'x', label:'X'})), ${field("Deep", "h(A.Input, null)")})`)));
await answer({ values: { name: "Ann", mine: true, one: true, deep: "no" } });
await ask("All");
eq("hideFill on a Checkbox, a Switch and a Fieldset", [(await asked()).fields.map((f) => f.name), await page.$$eval("[role=checkbox][aria-checked=true]", (all) => all.length)], [["name", "city", "shown"], 0]);
await render(withAi(form(...two, `h(A.Popover, {defaultOpen:true}, h(A.PopoverTrigger, {render:h(A.Button, {type:'button'}, 'More')}), h(A.PopoverContent, null, ${field("Filter", "h(A.Input, null)")}))`)));
/* Someone at the end of a form stays there when the box opens, and the fields go up by as much. */
for (const [name, inside] of [["a dialog", `h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.Form, null, ${header}, h(A.DialogBody, null, ${many.join(", ")}), ${footer})))`], ["a page", `h(A.Page, null, h(A.Form, null, ${many.join(", ")}, h(A.ActionBar, null, h(A.Button, null, 'Save'))))`]]) {
  await page.setViewportSize({ width: 700, height: 600 });
  await render(withAi(inside));
  const end = (go) => page.evaluate((to) => { const all = document.querySelectorAll("form input"), el = all[all.length - 1], body = el.closest("[data-adv-dialog-body]") ?? document.scrollingElement; if (to) body.scrollTop = body.scrollHeight; return [Math.round(document.querySelector("[data-adv-form-fill] [role=group]").getBoundingClientRect().top - el.getBoundingClientRect().bottom), body.scrollHeight - body.clientHeight - body.scrollTop < 2]; }, go);
  await end(true); await settle();
  const [gap] = await end();
  await press("Fill in for me"); await settle();
  await page.fill(box, Array(8).fill("One thing after another, and then some more of it.").join(" ")); await settle();
  const [now, atEnd] = await end();
  check(`the box pushes up the end of ${name}`, atEnd && now >= 0 && Math.abs(now - gap) < 24, JSON.stringify([gap, now, atEnd]));
}
await page.setViewportSize({ width: 1280, height: 800 });
await render(withAi(form(...two, `h(A.Popover, {defaultOpen:true}, h(A.PopoverTrigger, {render:h(A.Button, {type:'button'}, 'More')}), h(A.PopoverContent, null, ${field("Filter", "h(A.Input, null)")}))`)));
await answer({});
await ask("What is there?");
eq("a popup in a form is not the form", (await asked()).fields.map((f) => f.name), ["name", "city"]);

await browser.close();
report.done(`${count} checks`);
