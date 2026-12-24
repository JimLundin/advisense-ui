// Isolation and narrow-slot check, against the built package.
//  1. A class or style passed to a component at runtime must not reach the DOM: as a prop, on an element given as
//     `render`, or on a part re-exported from Base UI.
//  2. App stylesheets (element, class, id and variable overrides) must not change a component's look. Two things are
//     outside the lock on purpose and not tested (docs/engineering.md, "Where the lock ends"): size and position set by
//     a selector that targets a library element, and --adv-* variables redefined on an element inside the page.
//  3. Content components must fit the slot they are given, down to 240px.
//  4. With many links, NavBar must fold into its menu button instead of overflowing.
// Run: npm run test:isolation
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { launch, fileUrl, reporter, root } from "./lib.mjs";

const report = reporter("isolation");
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on("pageerror", (e) => report.fail(`page error: ${String(e).slice(0, 200)}`));
// The harness page is written next to the build so it can load the stylesheet and scripts from disk.
mkdirSync(resolve(root, "dist/test"), { recursive: true });
writeFileSync(resolve(root, "dist/test/harness.html"), `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="../advisense-ui.css"><style id="app"></style></head>
<body style="margin:0"><div id="root"></div>
<script src="../../node_modules/react/umd/react.production.min.js"></script>
<script src="../../node_modules/react-dom/umd/react-dom.production.min.js"></script>
<script src="../advisense-ui.iife.js"></script></body></html>`);
await page.goto(fileUrl("dist/test/harness.html"));

/** Renders `code` (an expression using A = the library, h = createElement). */
const render = (code) => page.evaluate(async (src) => {
  const el = new Function("A", "h", "React", "return " + src)(window.Advisense, React.createElement, React);
  const host = document.getElementById("root");
  ReactDOM.unmountComponentAtNode(host);
  ReactDOM.render(el, host);
  await new Promise((r) => setTimeout(r, 200));
}, code);
const appCss = (css) => page.evaluate((c) => { document.getElementById("app").textContent = c; }, css);
const PROPS = ["backgroundColor", "color", "borderRadius", "borderTopWidth", "fontFamily", "fontSize", "textTransform", "letterSpacing",
  "paddingLeft", "paddingTop", "marginTop", "marginLeft", "height", "boxShadow"];
const styles = (sel) => page.evaluate(([s, props]) => {
  const c = getComputedStyle(document.querySelector(s));
  return Object.fromEntries(props.map((p) => [p, c[p]]));
}, [sel, PROPS]);
const changed = (a, b) => PROPS.filter((p) => a[p] !== b[p]).map((p) => `${p} ${a[p]} → ${b[p]}`);

/* ---- 1. Runtime class and style ---- */
const subjects = {
  Button: (extra) => `h(A.Button, {id:'s', ${extra}}, 'Save')`,
  Card: (extra) => `h(A.Card, {id:'s', title:'Title', ${extra}})`,
  Input: (extra) => `h(A.Input, {id:'s', ${extra}})`,
  Heading: (extra) => `h(A.Heading, {id:'s', as:'h2', ${extra}}, 'Title')`,
  Tag: (extra) => `h(A.Tag, {id:'s', ${extra}}, 'AML')`,
  Page: (extra) => `h(A.Page, {id:'s', title:'Page', ${extra}})`,
  Alert: (extra) => `h(A.Alert, {id:'s', title:'Note', ${extra}})`,
};
for (const [name, make] of Object.entries(subjects)) {
  await render(make(""));
  const before = await styles("#s");
  await render(make("className:'mine', style:{background:'red', borderRadius:0, padding:40}"));
  const leaked = await page.evaluate(() => {
    const e = document.querySelector("#s");
    return [e.classList.contains("mine") && "class", e.getAttribute("style") && "style"].filter(Boolean);
  });
  if (leaked.length) report.fail(`${name}: ${leaked.join(" and ")} passed at runtime reached the DOM`);
  const diff = changed(before, await styles("#s"));
  if (diff.length) report.fail(`${name}: runtime class/style changed the look: ${diff.join("; ")}`);
}

/* ---- 1b. The same lock on the other ways in: an element given as `render`, and parts re-exported from Base UI ---- */
const doors = {
  "DialogContent render": [`h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, {render: h('div', {id:'s', X})}, h(A.DialogTitle, null, 'T')))`, "#s"],
  "DialogTitle render": [`h(A.Dialog, {defaultOpen:true}, h(A.DialogContent, null, h(A.DialogTitle, {render: h('h2', {id:'s', X})}, 'T')))`, "#s"],
  "DialogTrigger": [`h(A.Dialog, null, h(A.DialogTrigger, {id:'s', X}, 'Open'))`, "#s"],
  "PopoverTrigger": [`h(A.Popover, null, h(A.PopoverTrigger, {id:'s', X}, 'Open'))`, "#s"],
  "DropdownMenuTrigger": [`h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, {id:'s', X}, 'Open'))`, "#s"],
  "Collapsible": [`h(A.Collapsible, {id:'s', X}, h(A.CollapsibleTrigger, null, 'More'))`, "#s"],
  "Button render function": [`h(A.Dialog, null, h(A.DialogTrigger, {id:'s', render: (p) => h('button', {...p, id:'s', X})}, 'Open'))`, "#s"],
};
for (const [name, [code, sel]] of Object.entries(doors)) {
  await render(code.replaceAll("X", "'data-x':1"));
  const before = await styles(sel);
  await render(code.replaceAll("X", "className:'mine', style:{background:'red', borderRadius:30, padding:40}"));
  const leaked = await page.evaluate((s) => {
    const e = document.querySelector(s);
    return [e.classList.contains("mine") && "class", /background|radius|padding/.test(e.getAttribute("style") ?? "") && "style"].filter(Boolean);
  }, sel);
  if (leaked.length) report.fail(`${name}: ${leaked.join(" and ")} reached the DOM`);
  const diff = changed(before, await styles(sel));
  if (diff.length) report.fail(`${name}: class/style changed the look: ${diff.join("; ")}`);
}

/* ---- 2. App stylesheets ---- */
const hostile = {
  "element selectors": "button,h2,input,a,span{background:red;color:red;border-radius:0;border-width:5px;text-transform:uppercase;letter-spacing:4px;padding:40px;margin:30px;font-family:serif;font-size:30px;box-shadow:0 0 9px red}",
  "class + element": ".app button,.app h2,.app input,.app span{background:red;color:red;border-radius:0;padding:40px;margin:30px;font-family:serif;font-size:30px}",
  "id selector": "#b,#hd,#in,#tg{background:red;color:red;border-radius:0;padding:40px;margin:30px;font-family:serif;font-size:30px}",
  "universal reset": "*{margin:0;padding:0;border-radius:0;font-family:serif;box-sizing:content-box}",
  // The design system's plain names anywhere, and the package's own names on the page root.
  "token variables": ".app{--ink:red;--surface:red;--radius-pill:0px;--control-md:80px;--font-mono:serif} :root,html{--adv-ink:red;--adv-surface:red;--adv-radius-pill:0px;--adv-control-md:80px;--adv-font-mono:serif}",
  "layered app css": "@layer app{button,h2,input{background:red;border-radius:0;padding:40px}}",
};
const scene = `h('div',{className:'app'}, h(A.Button,{id:'b'},'Save'), h(A.Heading,{id:'hd',as:'h2'},'Title'), h(A.Input,{id:'in'}), h(A.Tag,{id:'tg'},'AML'))`;
await render(scene);
const ids = ["#b", "#hd", "#in", "#tg"];
const base = {};
for (const id of ids) base[id] = await styles(id);
for (const [name, css] of Object.entries(hostile)) {
  await appCss(css);
  for (const id of ids) {
    const diff = changed(base[id], await styles(id));
    if (diff.length) report.fail(`app CSS (${name}) changed ${id}: ${diff.join("; ")}`);
  }
}
await appCss("");

/* ---- 3. Content in narrow slots ---- */
const slot = (w) => `h('div',{id:'slot',style:{width:${w}}},
  h(A.Grid,null,h(A.Stat,{label:'Open risks',value:'1,284',delta:'+4 vs Q3'},h(A.Sparkline,{summary:'x',values:[1,4,2]})),h(A.Tile,{icon:'shield',title:'Control tests',description:'12 due this week'})),
  h(A.Pagination,{page:5,pageCount:20,onPageChange(){}}),
  h(A.Tabs,{defaultValue:'a'},h(A.TabsList,null,h(A.TabsTrigger,{value:'a'},'Details'),h(A.TabsTrigger,{value:'b'},'Controls and tests'),h(A.TabsTrigger,{value:'c'},'History'),h(A.TabsTrigger,{value:'d'},'Attachments'))),
  h(A.ButtonGroup,{label:'Quarter'},h(A.Button,{variant:'secondary'},'Previous quarter'),h(A.Button,{variant:'secondary'},'Next quarter')),
  h(A.Alert,{title:'Assessment overdue',tone:'error'},'The annual assessment for this risk was due three weeks ago.'),
  h(A.Field,{label:'Owner'},h(A.Input,null)),
  h(A.Stack,{direction:'row'},h(A.Button,null,'Save changes'),h(A.Button,{variant:'secondary'},'Discard')),
  h(A.Progress,{value:40,label:'Done'}),
  h(A.Calendar,{mode:'single'}),
  h(A.Matrix,{label:'Risks',data:[{l:4,i:5}],getCount:()=>12840,getLevel:()=>'medium',onValueChange(){},rows:{key:'l',label:'Likelihood',items:['Not expected','Rarely','Yearly','Several times a year','Monthly'].map((label,i)=>({value:i+1,label,short:String(i+1)}))},columns:{key:'i',label:'Impact',items:['Negligible','Minor','Moderate','Considerable','Catastrophic'].map((label,i)=>({value:i+1,label,short:String(i+1)}))}}),
  h(A.Matrix,{label:'Alerts',data:[{t:'a',m:3}],onValueChange(){},rows:{key:'t',label:'Team',items:[{value:'a',label:'Transaction monitoring'}]},columns:{key:'m',label:'Month',items:Array.from({length:12},(_,m)=>({value:m,label:'Month '+m}))}}),
  h(A.NodeGraph,{summary:'x',groups:[{id:'g',label:'Informationssicherheit'}],nodes:[{id:'a',label:'Informationssicherheitsbeauftragter',group:'g'},{id:'b',label:'All known?',kind:'decision'},{id:'c',label:'Report'}],links:[{from:'a',to:'b'},{from:'b',to:'c',label:'after the review'},{from:'b',to:'a'}]}),
  h(A.Board,{label:'Work',onMove(){},columns:[{id:'a',label:'To do'},{id:'b',label:'In progress'}],items:[{id:'1',column:'a',title:'Outsourcing register',description:'Skagen Pension',meta:'2027 / 03 / 05'}]}),
  h(A.Steps,{label:'New',step:2,onStepChange(){},items:['Client','Scope and approach','Team','Documents'].map((label)=>({label}))}),
  h(A.Timeline,null,h(A.TimelineItem,{title:'Anna Lindqvist approved the plan for phase 2',meta:'2026 / 12 / 21'},'With a comment.')),
  h(A.Timeline,null,...['done','running','waiting','failed'].map((state)=>h(A.TimelineItem,{key:state,state,title:'Compare the contracts with the requirements'}))),
  h(A.Activity,{label:'Comparing with the requirements',description:'Contract-cloud-hosting-2026-final-version.pdf',since:new Date(0),actions:h(A.Button,{size:'sm',icon:'stop'},'Stop')}),
  h(A.Activity,{label:'Compared the contracts with the requirements',state:'done',seconds:3725,defaultOpen:true,actions:h(A.Button,{size:'sm'},'Open')},h(A.Timeline,null,h(A.TimelineItem,{state:'done',icon:'search',title:'Searched the documents of the client',meta:'0:04',defaultOpen:true,details:h(A.CodeBlock,{title:'Contract-cloud-hosting-2026-final-version.json',code:'{"folder":"Nordic Bank/Outsourcing/2026/contracts-that-are-in-force"}'})}))),
  h(A.Message,{own:true,title:'Anna',meta:'10:04',attachments:h(A.Attachment,{name:'Outsourcing-register-2027-final-version.pdf',description:'48 kB',onRemove(){}})},'Which contracts in the outsourcing register have no exit plan?'),
  h(A.Message,{title:'Assistant',meta:'10:06',actions:h(A.CopyButton,{value:'a'})},h(A.Markdown,{text:'### Contracts\\n\\nSee https://example.com/a/very/long/address/that/does/not/end/soon-enough-for-a-phone\\n\\n1. One\\n   - \`a_very_long_name_of_a_function_in_code\`\\n\\n| Contract | Renewal |\\n|---|---|\\n| Cloud hosting | 2027 / 03 / 31 |'}),h(A.Question,{title:'Send the draft to Lars Holm at Nordic Bank?',description:'Nothing is sent until you press Send.',onAnswer(){},options:[{value:'no',label:'Don’t send'},{value:'yes',label:'Send to client',accent:true}]},h(A.Facts,{items:[{label:'To',value:'lars.holm@nordicbank.example'}]}))),
  h(A.Separator,{label:'Earlier messages are shortened'}),
  h(A.FileUpload,{label:'Add documents',description:'PDF or Word, up to 20 MB',onFilesAdd(){},onRemove(){},files:[{id:'a',name:'Outsourcing-register-2027-final-version.pdf',progress:40},{id:'b',name:'b.zip',error:'This type of file is not accepted.'}]}),
  h(A.Card,{title:'DORA one year in: what supervisors expect',description:'A short excerpt of the article.',tags:['Resilience','Regulation']}))`;
for (const w of [240, 320, 400, 600]) {
  await render(slot(w));
  const over = await page.evaluate((width) => {
    const box = document.getElementById("slot");
    const left = box.getBoundingClientRect().left;
    const scrolls = (e) => { for (let a = e.parentElement; a && a !== box; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") return true; return false; };
    const out = [];
    for (const child of box.children) {
      let max = 0;
      for (const e of [child, ...child.querySelectorAll("*")]) {
        const r = e.getBoundingClientRect();
        if (r.width && !scrolls(e)) max = Math.max(max, r.right - left);
      }
      if (max > width + 1) out.push(`${child.getAttribute("role") || child.tagName.toLowerCase()} "${child.textContent.trim().slice(0, 24)}" is ${Math.round(max)}px wide`);
    }
    return out;
  }, w);
  for (const o of over) report.fail(`in a ${w}px slot: ${o}`);
}
// A scrolling tab row must show that there is more.
await render(slot(320));
const fade = await page.evaluate(() => getComputedStyle(document.querySelector("[role=tablist]").parentElement).maskImage);
if (!fade || fade === "none") report.fail("Tabs: a row that overflows shows no fade at the hidden end");

/* ---- 4. NavBar with more links than fit ---- */
const many = `h(A.NavBar,{items:['Services','Insights and research','Industries','About Advisense','Careers','Sustainability','Contact us'].map((l,i)=>({label:l,href:'#'+i})),actions:h(A.Button,null,'Talk to an expert')})`;
for (const w of [800, 1000, 1200, 1400, 1700]) {
  await page.setViewportSize({ width: w, height: 800 });
  await render(many);
  const r = await page.evaluate(() => ({
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    links: [...document.querySelectorAll("header nav")].some((n) => n.getBoundingClientRect().width > 0),
    menu: !!document.querySelector("header button[aria-label=Menu]")?.getBoundingClientRect().width,
  }));
  if (r.over > 0) report.fail(`NavBar with 7 links at ${w}px overflows by ${r.over}px`);
  if (r.links === r.menu) report.fail(`NavBar with 7 links at ${w}px shows ${r.links ? "both the links and the menu button" : "neither the links nor the menu button"}`);
  if (w === 1700 && !r.links) report.fail("NavBar with 7 links at 1700px should show its links inline");
}

await browser.close();
report.done("runtime props, app CSS, narrow slots, NavBar fit");
