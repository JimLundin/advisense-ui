// Reading check, without a browser: Markdown, graphs and diffs come from models and strangers. No text may hold up the page, however it
// is written, and what can't be read is said to be so. What a reader makes of ordinary text is checked in tests/behaviour.mjs.
// Run: npm run test:text
import { build } from "esbuild";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { root, reporter } from "./lib.mjs";

const report = reporter("text");
const outfile = resolve(root, "dist/test/text.mjs");
await build({
  stdin: { contents: 'export * from "./src/graph"; export * from "./src/markdown"; export * from "./src/diff"; export * from "./src/format";', resolveDir: root, loader: "ts" },
  bundle: true, format: "esm", outfile, logLevel: "error",
});
const { readGraph, mend, readMarkdown, decode, safeHref, parseDiff, formatAmount, formatDateTime, agoIn } = await import(pathToFileURL(outfile).href);

let count = 0;
const check = (name, ok) => { count++; if (!ok) report.fail(name); };

/* Amounts share the unit of what they stand beside, and time passed has one form. */
const amounts = [[[140_200_000], "140.2M"], [[-2_000_000, { signed: true }], "−2.0M"], [[348_000, { signed: true, among: [-2_000_000, 348_000] }], "+0.3M"], [[348_000], "348.0k"], [[940], "940"], [[0, { signed: true }], "0"], [[-20, { among: [5e6] }], "0.00M"], [[-30_000, { among: [5e6, -30_000] }], "−0.03M"], [[5e6, { among: [5e6, -30_000] }], "5.00M"], [[-30_000, { among: [5e6, -30_000], digits: 1 }], "0.0M"], [[5e6, { among: [5e6, 0] }], "5.0M"], [[1500, { locale: "sv-SE" }], "1,5k"]];
for (const [given, written] of amounts) check(`formatAmount(${JSON.stringify(given)}) is ${formatAmount(...given)}, not ${written}`, formatAmount(...given) === written);
const ages = { now: "now", minutes: (n) => `${n} min`, hours: (n) => `${n} h`, days: (n) => `${n} d` };
const noon = new Date(2026, 11, 26, 12).getTime();
for (const [passed, written] of [[20e3, "now"], [-20e3, "now"], [5 * 60e3, "5 min"], [5.9 * 3600e3, "5 h"], [3 * 86400e3, "3 d"], [7 * 86400e3, "2026 / 12 / 19"], [-86400e3, "2026 / 12 / 27"]]) check(`${passed} ms ago is ${agoIn(ages, new Date(noon - passed), noon)}, not ${written}`, agoIn(ages, new Date(noon - passed), noon) === written);

const moment = new Date("2026-12-21T23:05:00Z");
for (const [options, written] of [[{ timeZone: "UTC" }, "2026 / 12 / 21, 23:05 UTC"], [{ timeZone: "Europe/Stockholm" }, "2026 / 12 / 22, 00:05 CET"]]) check(`formatDateTime in ${options.timeZone} is ${formatDateTime(moment, options)}, not ${written}`, formatDateTime(moment, options) === written);
check("formatDateTime without a zone is the reader's own time", formatDateTime(new Date(2026, 11, 21, 0, 5)) === "2026 / 12 / 21, 00:05");
check("formatDateTime of no moment is empty", formatDateTime(new Date("")) === "");

/* A pattern that tries the same signs in several ways takes seconds or minutes for these. A quick one takes a few thousandths. */
const MOST_MS = 1000;
const LENGTH = 19_000;
const many = (signs, length = LENGTH) => signs.repeat(Math.floor(length / signs.length));
const quick = (reader, name, text) => {
  const began = performance.now();
  reader(text);
  const took = performance.now() - began;
  check(`${reader.name}: ${name} took ${Math.round(took)} ms`, took < MOST_MS);
};

const graphs = {
  "spaces in a box's place": `graph TD\nA${many(" ")}!`, "spaces after an open line": `graph TD\nA -- ${many(" ")}x`, "dots after an open line": `graph TD\nA -- ${many(".")}x`,
  "empty lines": `graph TD\n${many("\n")}`, "empty lines in the front matter": `---\n${many("\n ")}`, "many front matters": `---\n${many(" \n---\n")}`, "spaces in a title": `---\ntitle:${many(" ")}\n---\ngraph TD\nA`,
  "dashes": `graph TD\nA ${many("-")}!`, "quotes": `graph TD\nA["${many("\"a")}`, "comments": `graph TD\n${many("a %%")}`, "descriptions": `graph TD\n${many("accDescr {")}`,
  "signs by name": `graph TD\nA[${many("#a;")}]`, "line breaks": `graph TD\nA[<br${many(" ")}]`, "brackets": `graph TD\nsubgraph ${many("a[")}`, "groups": `graph TD\n${many("subgraph a\n")}`,
  "boxes that all lead to each other": `graph TD\nA${many(" & A", 9_000)} --> A${many(" & A", 9_000)}`,
};
for (const [name, text] of Object.entries(graphs)) quick(readGraph, name, text);

const texts = {
  stars: many("*"), words: many("*a "), underscores: many("_a"), brackets: many("["), links: many("[a]("), pictures: many("!["), ticks: many("`a"), spaces: `a${many(" ")}b`, tags: many("<"), signs: many("&#"),
  tildes: many("~~a"), addresses: many("http://a"), table: `|a|b|\n|-|-|\n${many("|a|b|\n")}`, slashes: many("\\"), "empty lines": many("\n"), "an open code block": `\`\`\`\n${many("a\n")}`,
};
for (const reader of [mend, readMarkdown, decode, safeHref, parseDiff]) for (const [name, text] of Object.entries(texts)) quick(reader, name, text);

check("a graph with too many lines is not drawn", readGraph(graphs["boxes that all lead to each other"]) === undefined);
check("a graph has its title from the front matter", readGraph("---\nconfig:\n  look: x\ntitle: How we sign\n---\ngraph LR\nA --> B")?.title === "How we sign");
check("words on a line are read whole", readGraph("graph LR\nA -- when it is so --> B")?.links[0].label === "when it is so");
report.done(`${count} assertions`);
