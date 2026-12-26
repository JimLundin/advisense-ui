// Check of an open Question and the field of a MessageBar that become one box, against the built package: that they meet by
// scrolling, by a press and by a key, that each answer goes to its own question and only once, and that nothing written is lost.
// Run: npm run test:joining
import { launch, reporter, harness, byLook } from "./lib.mjs";

const report = reporter("joining");
const browser = await launch();
let count = 0;
const check = (name, ok, detail = "") => { count++; if (!ok) report.fail(`${name}${detail === "" ? "" : `: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`}`); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** A conversation with four questions and text between them. `with` shapes the page. */
const talk = () => {
  const { createElement: h, useState, Fragment } = React, A = window.Advisense;
  const o = (...all) => all.map((label) => ({ value: label.toLowerCase(), label }));
  const all = [
    { id: "period", title: "Which reports first?", description: "Two are late.", options: [...o("Liquidity", "Capital"), { value: "all", label: "All of them", accent: true, description: "Takes a day longer." }] },
    { id: "send", title: "Send this to Lars Holm?", options: o("Send", "Don’t send") },
    { id: "why", title: "What is it for?" },
    { id: "approve", title: "Approve the rule?", options: o("Approve"), children: h(A.Facts, { items: [{ label: "Tests", value: "All pass" }] }) },
  ];
  window.Talk = ({ only, lines = 14, inside, box, set: extra, bar }) => {
    const [answers, set] = useState({}), [said, say] = useState([]);
    const text = (id) => Array.from({ length: lines }, (_, i) => h(A.Text, { key: `${id}${i}` }, `Line ${i} before ${id}. ${"It says a little more. ".repeat(4)}`));
    const ask = (q) => h(A.Question, { key: q.id, "data-q": q.id, ...q, id: undefined, ...extra, answer: answers[q.id], onAnswer: async (a) => {
      window.__log.push([q.id, a]);
      await new Promise((done) => setTimeout(done, 30));
      if (window.__refuse) throw new Error();
      set((was) => ({ ...was, [q.id]: a.text || a.values.join() }));
    } });
    const list = (only ? all.filter((q) => only.includes(q.id)) : all).map((q) => h(Fragment, { key: q.id }, text(q.id), inside ? h(A.Message, { title: "Assistant" }, "Look at this.", ask(q)) : ask(q)));
    return h(A.AppShell, { title: "Tasks" }, h(A.Page, { title: "Talk" }, box ? h(A.Section, { title: "Box", surface: "outline" }, list) : list, said.map((t, i) => h(A.Message, { key: i, own: true, title: "Anna" }, t)),
      h(A.MessageBar, { label: "Ask the assistant", onSend: (t) => { window.__log.push(t); say([...said, t]); }, ...bar })));
  };
};

/** One kind of screen, with what a person does on it. */
async function screen(options) {
  const { page, render } = await harness(browser, { reducedMotion: "no-preference", ...options });
  page.on("pageerror", (e) => report.fail(`page error: ${String(e).slice(0, 200)}`));
  await page.evaluate(() => { const meta = document.createElement("meta"); meta.name = "viewport"; meta.content = "width=device-width, initial-scale=1"; document.head.append(meta); });
  await page.evaluate(talk);
  const at = {
    page,
    render,
    open: async (props = "") => { await page.evaluate(() => { window.__log = []; window.__refuse = false; }); await render(`h(React.StrictMode, null, h(window.Talk, {key:${Math.random()}, ${props}}))`); await page.waitForTimeout(150); },
    log: () => page.evaluate(() => window.__log.splice(0)),
    q: (id) => page.locator(`[data-q=${id}]`),
    /** How far the question is from the field. 0: they are one box. */
    gap: (id) => page.evaluate((id) => Math.round((document.querySelector("[data-adv-message-bar]").getBoundingClientRect().top - document.querySelector(`[data-q=${id}]`).getBoundingClientRect().bottom) * 10) / 10, id),
    y: () => page.evaluate(() => scrollY),
    label: () => page.$eval("textarea", (e) => e.placeholder),
    button: (name) => page.locator("[data-adv-message-bar]").getByRole("button", { name, exact: true }),
    /** Longer than the spring and the wait before it. */
    rest: () => page.waitForTimeout(750),
    /** Puts a question this far above the field, as someone who scrolls down (or up) to it. */
    near: async (id, gap, down = true) => {
      await page.evaluate(([id, gap, down]) => { const now = document.querySelector("[data-adv-message-bar]").getBoundingClientRect().top - document.querySelector(`[data-q=${id}]`).getBoundingClientRect().bottom; const to = scrollY + gap - now; scrollTo(0, to + (down ? -30 : 30)); window.__to = to; }, [id, gap, down]);
      await page.waitForTimeout(40);
      await page.evaluate(() => scrollTo(0, window.__to));
    },
  };
  return at;
}
const mouse = { viewport: { width: 1280, height: 800 } }, phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

for (const [name, options] of [["computer", mouse], ["phone", phone]]) {
  const s = await screen(options), on = `on a ${name}`;
  await s.open();
  check(`${on}, a conversation that ends with a question opens with it against the field`, Math.abs(await s.gap("approve")) < 1 && (await s.label()) === "Something else…", [await s.gap("approve"), await s.label()]);
  const m = await s.page.evaluate(() => { const r = (e) => e.getBoundingClientRect(), card = document.querySelector("[data-q=approve]"), box = document.querySelector("[data-adv-write-box]"), area = document.querySelector("textarea"), title = card.querySelector("[role=status]:not(:empty)");
    return { edges: Math.abs(r(card).left - r(box).left) + Math.abs(r(card).right - r(box).right), wide: r(box).width, words: r(area).left + parseFloat(getComputedStyle(area).paddingLeft) + parseFloat(getComputedStyle(area).borderLeftWidth) - r(title).left, seam: getComputedStyle(card).borderBottomColor }; });
  check(`${on}, card and field have the same sides, 704px at most, and nothing between them`, m.edges < 0.1 && m.wide <= 704 && m.seam === "rgba(0, 0, 0, 0)", m);
  check(`${on}, the only answer is named on the button`, (await s.button("Approve").count()) === 1 && (await s.page.getByRole("radio").count()) === 5);
  await s.button("Approve").dblclick();
  await s.page.waitForTimeout(100);
  check(`${on}, a double press answers once`, same(await s.log(), [["approve", { values: ["approve"], text: "" }]]));
  await s.rest();
  check(`${on}, answered, the question is one line and lets go of the field`, (await s.label()) === "Ask the assistant" && (await s.page.$eval("[data-adv-message-bar]", (e) => !e.hasAttribute("data-adv-joined"))), await s.label());

  /* By scrolling. */
  await s.near("send", -40);
  await s.rest();
  check(`${on}, the last bit to the field is done for whoever scrolls there`, Math.abs(await s.gap("send")) < 1, await s.gap("send"));
  await s.near("send", -40, false);
  await s.rest();
  check(`${on}, and not for whoever scrolls away`, Math.abs(await s.gap("send") + 40) < 1, await s.gap("send"));
  await s.near("send", -90);
  await s.rest();
  check(`${on}, nor from further off`, Math.abs(await s.gap("send") + 90) < 1, await s.gap("send"));
  check(`${on}, nothing is joined then`, (await s.label()) === "Ask the assistant" && (await s.button("Send").isDisabled()));

  /* By a press on it, and by an answer. */
  await s.q("send").getByText("Send this to Lars Holm?").click();
  await s.rest();
  check(`${on}, a press on a question brings it to the field`, Math.abs(await s.gap("send")) < 1 && (await s.button("Continue").isDisabled()));
  await s.near("send", 200);
  await s.rest();
  await s.q("send").getByText("Don’t send").click();
  await s.rest();
  check(`${on}, choosing brings it too, and only chooses`, Math.abs(await s.gap("send")) < 1 && same(await s.log(), []) && (await s.button("Continue").isEnabled()));

  /* Words belong to the question they were begun for. */
  await s.page.fill("textarea", "Ask Erik");
  check(`${on}, with words in the field the options are off`, (await s.q("send").getByRole("radio", { name: "Don’t send" }).isDisabled().catch(() => null)) !== false && (await s.q("send").locator("[role=radio][data-checked]").count()) === 0 && (await s.button("Continue").count()) === 0);
  await s.page.fill("textarea", "Ask Erik\nfirst\nand then\nLars");
  await s.rest();
  check(`${on}, a field that grows does not cover the question`, Math.abs(await s.gap("send")) < 1, await s.gap("send"));
  await s.near("why", 0);
  await s.rest();
  check(`${on}, another question that comes by does not take the words`, (await s.button("Answer to: Send this to Lars Holm?").count()) === 1 && (await s.page.$eval("[data-q=why]", (e) => !e.hasAttribute("data-adv-joined"))));
  await s.button("Answer to: Send this to Lars Holm?").click();
  await s.rest();
  check(`${on}, the way back leads to their question`, Math.abs(await s.gap("send")) < 1, await s.gap("send"));
  await s.page.evaluate(() => { window.__refuse = true; });
  await s.button("Send").click();
  await s.page.waitForTimeout(150);
  check(`${on}, when an answer fails, the words are still there`, (await s.page.inputValue("textarea")).startsWith("Ask Erik") && same(await s.log(), [["send", { values: [], text: "Ask Erik\nfirst\nand then\nLars" }]]));
  await s.page.evaluate(() => { window.__refuse = false; });
  await s.button("Send").click();
  await s.rest();
  check(`${on}, words are the answer to the question`, (await s.page.inputValue("textarea")) === "" && same(await s.log(), [["send", { values: [], text: "Ask Erik\nfirst\nand then\nLars" }]]) && (await s.q("send").getByText("Ask Erik").count()) > 0);

  /* Without options. */
  await s.q("why").getByText("What is it for?").click();
  await s.rest();
  check(`${on}, a question without options asks for words`, (await s.label()) === "Your answer…" && (await s.button("Send").isDisabled()));

  /* The way to a question out of sight. */
  await s.open("only:['period'], lines:40");
  await s.page.evaluate(() => scrollTo(0, 0));
  await s.rest();
  await s.button("Go to the question").click({ timeout: 3000 }).catch(() => {});
  await s.rest();
  check(`${on}, a button leads to a question out of sight`, Math.abs(await s.gap("period")) < 1, await s.gap("period"));

  /* A question so near the start that the page can't be scrolled back to it. */
  await s.open("lines:2, bar:{opensAtTop:true}");
  const before = await s.gap("period");
  await s.q("period").getByText("Which reports first?").click();
  await s.rest();
  check(`${on}, a question near the start comes down to the field`, before > 0 && Math.abs(await s.gap("period")) < 1, [before, await s.gap("period")]);
  await s.q("period").getByText("Liquidity").click();
  await s.q("period").getByText("Capital").click();
  await s.button("Continue").click();
  await s.rest();
  check(`${on}, and the page goes back once it is answered`, (await s.page.$eval("[data-adv-page] > div", (e) => e.style.getPropertyValue("--adv-lift"))) === "" && same(await s.log(), [["period", { values: ["capital"], text: "" }]]));

  /* Where it stands. */
  await s.open("only:['approve'], lines:1, inbox:true");
  check(`${on}, a short conversation has its last question against the field, also in a Message`, Math.abs(await s.gap("approve")) < 1 && (await s.y()) === 0, [await s.gap("approve"), await s.y()]);
  await s.open("only:['period'], lines:1, set:{multiple:true}");
  await s.q("period").getByText("All of them").click();
  await s.q("period").getByText("Liquidity").click();
  await s.page.fill("textarea", "And the rest later");
  await s.button("Send").click();
  await s.page.waitForTimeout(100);
  const several = await s.log();
  check(`${on}, several options go together, with what was written`, same(several, [["period", { values: ["liquidity", "all"], text: "And the rest later" }]]), several);
  await s.open("only:['send'], lines:1, set:{hideOwnWords:true}");
  await s.page.fill("textarea", "Who is Lars?");
  await s.button("Send").click();
  await s.page.waitForTimeout(100);
  check(`${on}, with hideOwnWords what is written is a message, and the question stays`, same(await s.log(), ["Who is Lars?"]) && (await s.q("send").getByRole("radio").count()) === 2);
  await s.open("only:['send'], lines:1, bar:{attachments:React.createElement(A.Attachment, {name:'a.pdf'})}");
  await s.page.fill("textarea", "Look at this");
  await s.button("Send").click();
  await s.page.waitForTimeout(100);
  check(`${on}, a file goes with a message, not with an answer`, same(await s.log(), ["Look at this"]));
  await s.open("only:['send'], lines:1, bar:{actionsAbove:React.createElement(A.Answers, {title:'Approve?', options:[{value:'y', label:'Approve'}], onAnswer(){}})}");
  check(`${on}, under a bar that has its Answers a question is answered in its own box`, (await s.q("send").getByRole("button", { name: "In my own words" }).count()) === 1 && (await s.label()) === "Ask the assistant");
  check(`${on}, nothing is wider than the screen`, await s.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await s.page.close();
}

/* In a narrower place than the field the two can't be one box. */
{ const s = await screen(mouse);
  await s.open("only:['send'], lines:1, box:true");
  check("in a box a question is answered in its own box", (await s.q("send").getByRole("button", { name: "In my own words" }).count()) === 1);

  /* With a keyboard. */
  await s.open();
  await s.q("send").getByRole("radio").first().focus();
  await s.page.keyboard.press("ArrowDown");
  await s.rest();
  check("with a keyboard, the arrow keys choose, and the question comes to the field", Math.abs(await s.gap("send")) < 1 && (await s.q("send").getByRole("radio", { name: "Don’t send" }).getAttribute("aria-checked")) === "true" && same(await s.log(), []));
  await s.page.keyboard.press("Tab");
  check("with a keyboard, a button after the options leads to the field", (await s.page.evaluate(() => document.activeElement.textContent)) === "Answer");
  await s.page.keyboard.press("Enter");
  await s.rest();
  check("the field has the focus then, and tells which question it answers", await s.page.evaluate(() => document.activeElement.tagName === "TEXTAREA" && document.getElementById(document.activeElement.getAttribute("aria-describedby")).textContent === "Send this to Lars Holm?"));
  await s.page.keyboard.press("Enter");
  check("Enter in the empty field answers nothing", same(await s.log(), []));
  await s.q("send").getByRole("radio", { name: "Don’t send" }).focus();
  await s.page.keyboard.press("Enter");
  await s.page.waitForTimeout(100);
  check("Enter on a chosen option answers", same(await s.log(), [["send", { values: ["don’t send"], text: "" }]]));
  await s.page.close(); }

/* In the pane of a SplitView, which scrolls by itself. */
{ const s = await screen(mouse);
  await s.page.evaluate(() => { const { createElement: h, useState } = React, A = window.Advisense; const lines = (n) => Array.from({ length: 30 }, (_, i) => h(A.Text, { key: `${n}${i}` }, `Line ${i}`));
    window.Pane = () => { const [answer, set] = useState(); return h(A.AppShell, { title: "Tasks" }, h(A.SplitView, { list: h(A.List, { label: "Work" }, h(A.ListItem, { title: "One" })), detail: h(A.Page, { titleAs: "h2", title: "One" }, lines("a"), h(A.Question, { "data-q": "send", title: "Send it?", options: [{ value: "y", label: "Send" }, { value: "n", label: "Wait" }], answer, onAnswer: ({ values }) => set(values[0]) }), lines("b"), h(A.MessageBar, { label: "Ask", onSend() {} })) })); }; });
  await s.render("h(window.Pane)");
  await s.q("send").getByText("Send it?").click();
  await s.rest();
  check("in a pane that scrolls by itself, a question comes to the field", Math.abs(await s.gap("send")) < 1 && (await s.y()) === 0, [await s.gap("send"), await s.y()]);
  await s.page.close(); }

/* Less motion: it is there at once. */
{ const s = await screen({ ...mouse, reducedMotion: "reduce" });
  await s.open();
  await s.q("send").getByText("Send this to Lars Holm?").click();
  await s.page.waitForTimeout(60);
  check("with less motion, a question is at the field at once", Math.abs(await s.gap("send")) < 1, await s.gap("send"));
  await s.page.emulateMedia({ media: "print" });
  const paper = await s.q("send").evaluate((e) => [getComputedStyle(e).borderBottomLeftRadius, getComputedStyle(e).borderBottomColor, getComputedStyle(e).clipPath]);
  check("on paper a question is a box by itself", paper[0] === byLook("22px", "0px") && paper[1] !== "rgba(0, 0, 0, 0)" && paper[2] === "none", paper);
  await s.page.close(); }

/* No line between the halves. A line of half a pixel comes when they meet between two pixels, so each place is tried on screens of several densities. */
for (const deviceScaleFactor of [1, 1.5, 3]) for (const colorScheme of ["light", "dark"]) {
  const s = await screen({ viewport: { width: 900, height: 801 }, deviceScaleFactor, colorScheme, reducedMotion: "reduce" });
  await s.open("only:['send'], lines:20");
  let worst = 0, where = 0;
  for (const room of [0, 0.3, 0.5, 0.7]) {
    const at = await s.page.evaluate(async (room) => { document.querySelector("[data-q=send]").previousElementSibling.style.setProperty("padding-bottom", `${room}px`, "important"); scrollTo(0, 1e6); await new Promise((done) => setTimeout(done, 120)); const r = document.querySelector("[data-q=send]").getBoundingClientRect(); return { x: r.left + 8, y: r.bottom }; }, room);
    const shot = (await s.page.screenshot({ clip: { x: Math.round(at.x), y: Math.round(at.y) - 6, width: 2, height: 12 } })).toString("base64");
    const step = await s.page.evaluate(async (shot) => {
      const image = new Image(); image.src = `data:image/png;base64,${shot}`; await image.decode();
      const canvas = document.createElement("canvas"); canvas.width = image.width; canvas.height = image.height;
      const pen = canvas.getContext("2d"); pen.drawImage(image, 0, 0);
      const line = Array.from({ length: image.height }, (_, y) => pen.getImageData(1, y, 1, 1).data[0]);
      return Math.max(...line) - Math.min(...line);
    }, shot);
    if (step > worst) { worst = step; where = room; }
  }
  /* In the public style the band has a line of its own there. */
  check(`nothing shows between the question and the field (${colorScheme}, ${deviceScaleFactor} pixels to a point)`, byLook(worst <= 2, true), `a step of ${worst} in 255, with ${where}px more above it`);
  await s.page.close();
}

await browser.close();
report.done(`${count} checks`);
