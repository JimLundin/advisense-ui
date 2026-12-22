// Writes the "Parts and props" section of every guide in docs/components from the types and comments in src.
// Run: npm run reference   (npm run check fails when a guide is out of date or an exported part is in no guide)
//
// A guide names its parts in one line, and the text between that line and the end marker is generated:
//   <!-- parts: Tabs TabsList TabsTrigger TabsContent -->
//   <!-- /parts -->
import ts from "typescript";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { relative, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dir = resolve(root, "docs/components");
const section = /<!-- parts: ([\w ]+) -->\n[\s\S]*?<!-- \/parts -->/g;

const { options } = ts.parseJsonConfigFileContent(ts.readConfigFile(resolve(root, "tsconfig.json"), ts.sys.readFile).config, ts.sys, root);
const program = ts.createProgram([resolve(root, "src/index.ts")], { ...options, noEmit: true });
const checker = program.getTypeChecker();
const ours = (declaration) => relative(root, declaration.getSourceFile().fileName).startsWith("src/");
const cell = (text) => text.replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
const comment = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker));

/** Exported components by name: values that start with a capital letter and can be rendered. */
const parts = new Map();
for (const exported of checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(resolve(root, "src/index.ts"))))) {
  const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
  if (!(symbol.flags & ts.SymbolFlags.Value) || !/^[A-Z]/.test(exported.name)) continue;
  const declaration = symbol.valueDeclaration;
  const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
  const signature = type.getCallSignatures()[0];
  if (signature) parts.set(exported.name, { symbol, declaration, props: signature.parameters[0] && checker.getTypeOfSymbolAtLocation(signature.parameters[0], declaration) });
}

/** Roots that hold state or settings and have no element of their own. */
const drawsNothing = /^(?:AdvisenseProvider|TooltipProvider|Dialog|AlertDialog|Sheet|Popover|HoverCard|Tooltip|DropdownMenu|DropdownMenuSub|ContextMenu|Select|Combobox|ComboboxCollection)$/;
/** Options of a list: Base UI gives them their ids, which tell a screen reader which one is highlighted. They take `data-`. */
const idIsTaken = /^(?:SelectItem|ComboboxItem)$/;
const undocumented = [];
const written = (node) => cell(node.getText()).replace(/\\\|/g, "|");

/** The type as an app has to write it: a named set of words ("AlertTone") becomes the words themselves. */
function typeText(node) {
  if (!node) return "";
  const alias = ts.isTypeReferenceNode(node) && !node.typeArguments && checker.getSymbolAtLocation(node.typeName);
  const target = alias && (alias.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(alias) : alias);
  const words = target && target.flags & ts.SymbolFlags.TypeAlias && ours(target.declarations[0]) && checker.getDeclaredTypeOfSymbol(target);
  if (words && words.isUnion() && words.types.every((t) => t.isStringLiteral())) return words.types.map((t) => JSON.stringify(t.value)).join(" | ");
  return written(node);
}

/** Interfaces of ours named inside a type ("SideNavSection[]"), so that the guide can show what goes in them. */
function shapesIn(node, found = new Map()) {
  const visit = (n) => {
    if (ts.isTypeReferenceNode(n)) {
      let symbol = checker.getSymbolAtLocation(n.typeName);
      if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
      /* A shape is an interface, or a choice between interfaces (a column that shows a field or draws itself). */
      const isShape = (d) => ts.isInterfaceDeclaration(d) && d.members.some(ts.isPropertySignature);
      const choice = (d) => ts.isTypeAliasDeclaration(d) && ts.isUnionTypeNode(d.type) && d.type.types.every((t) => ts.isTypeReferenceNode(t) && checker.getSymbolAtLocation(t.typeName)?.declarations?.some(isShape));
      const shape = symbol?.declarations?.find((d) => ours(d) && (isShape(d) || choice(d)));
      /* The guide of the provider names the words that matter; all of them are one list in src/provider.tsx. */
      if (shape && symbol.name !== "Strings" && !/Props$/.test(symbol.name) && !found.has(symbol.name)) {
        found.set(symbol.name, symbol);
        shape.members?.forEach((m) => m.type && shapesIn(m.type, found));
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return found;
}

/** One table row per prop. `types` are the members of a union of props (a Button is a button or a link). */
function propTable(owner, types, shapes) {
  const rows = new Map();
  for (const type of types) {
    for (const prop of type.getProperties()) {
      const source = prop.declarations?.find((d) => ours(d) && (ts.isPropertySignature(d) || ts.isMethodSignature(d)));
      /* Base UI's `render` (an element) is explained once, in engineering.md. A column's is a function of its own. */
      if (!source || (prop.name === "render" && /ReactElement/.test(source.type?.getText() ?? ""))) continue;
      const text = typeText(source.type);
      const doc = comment(prop);
      if ((prop.name === "children" && !doc) || source.parent.name?.text === "PartProps") continue;
      const row = rows.get(prop.name) ?? { types: [], optional: false, doc: "" };
      rows.set(prop.name, row);
      row.optional ||= !!source.questionToken;
      row.doc ||= doc;
      if (text !== "undefined" && !row.types.includes(text)) row.types.push(text);
      if (source.type) shapesIn(source.type, shapes);
    }
  }
  if (!rows.size) return [];
  const lines = ["", "| Prop | Type | |", "| --- | --- | --- |"];
  for (const [name, r] of rows) {
    if (!r.doc) undocumented.push(`${owner}.${name}`);
    lines.push(`| \`${name}\`${r.optional ? "" : " (required)"} | \`${cell(r.types.join(" | "))}\` | ${cell(r.doc)} |`);
  }
  return lines;
}

/** What a part takes besides its own props, from the types its props are written with. */
function inherited(declaration) {
  const texts = [];
  const seen = new Set();
  const read = (node) => {
    texts.push(node.getText());
    const visit = (n) => {
      if (ts.isIdentifier(n)) {
        const s = checker.getSymbolAtLocation(n);
        for (const d of (s && s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s)?.declarations ?? []) {
          if (seen.has(d) || !ours(d)) continue;
          seen.add(d);
          if (ts.isInterfaceDeclaration(d)) d.heritageClauses?.forEach(read);
          if (ts.isTypeAliasDeclaration(d)) read(d.type);
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(node);
  };
  /* A component is a function, a function in forwardRef<Element, Props>(…), or a Base UI part, locked or as it is. */
  if (ts.isFunctionDeclaration(declaration)) declaration.parameters.forEach((p) => p.type && read(p.type));
  else {
    const made = declaration.initializer;
    const written = declaration.type ?? (ts.isCallExpression(made) && made.typeArguments);
    if (written) [written].flat().forEach(read);
    else read(made);
  }
  const all = texts.join("\n");
  const base = [...new Set([...all.matchAll(/\bBase(\w+)\.(\w+)/g)].map((m) => (m[2] === "Props" ? `\`${m[1]}\`` : `\`${m[1]}.${m[2]}\``)))];
  const from = [];
  if (base.length) from.push(`the props of Base UI's ${base.join(" and ")}`);
  if (/\bDayPickerProps\b(?!\[)/.test(all)) from.push("the props of react-day-picker's `DayPicker`");
  if (/\bPartProps\b/.test(all)) from.push("`id` and `data-` attributes");
  if (/HTMLAttributes</.test(all)) from.push("its element's HTML attributes");
  return from.length ? ["", `Also takes ${from.join(" and ")}.`] : [];
}

const members = (type) => (type.isUnion() ? type.types : [type]);

function describe(name, { symbol, declaration, props }, shapes) {
  const doc = comment(symbol).trim();
  if (!doc) undocumented.push(name);
  const types = props ? members(props) : [];
  return [`### ${name}`, "", doc, ...propTable(name, types, shapes), ...inherited(declaration)].join("\n");
}

/** Problems, and the guides whose text differs from what the source says. */
export function reference() {
  const problems = [];
  const changed = new Map();
  const seen = new Map();
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md")) {
    const path = resolve(dir, file);
    const before = readFileSync(path, "utf8");
    const after = before.replace(section, (_, names) => {
      const shapes = new Map();
      const list = names.trim().split(/ +/).map((name) => {
        if (!parts.has(name)) problems.push(`docs/components/${file}: ${name} is not an exported part`);
        else if (seen.has(name)) problems.push(`docs/components/${file}: ${name} is already in ${seen.get(name)}`);
        seen.set(name, file);
        return parts.has(name) ? describe(name, parts.get(name), shapes) : "";
      });
      for (const [name, symbol] of shapes) {
        list.push([`### Type ${name}`, "", comment(symbol), ...propTable(name, members(checker.getDeclaredTypeOfSymbol(symbol)), new Map())].join("\n").replace(/\n{3,}/g, "\n\n"));
      }
      return `<!-- parts: ${names} -->\n<!-- Generated from src by npm run reference. Edit the comments there. -->\n\n${list.join("\n\n")}\n\n<!-- /parts -->`;
    });
    if (after !== before) changed.set(path, after);
  }
  for (const name of parts.keys()) if (!seen.has(name)) problems.push(`${name} is exported but in no guide: add it to a "parts" line in docs/components`);
  /* One rule for every part that draws something (docs/engineering.md): an app can name it, for a test, an analytics script or a link. */
  for (const [name, part] of parts) if (!drawsNothing.test(name) && !idIsTaken.test(name) && !(part.props && members(part.props).every((t) => t.getProperty("id")))) problems.push(`${name} takes no id and data- attributes: extend PartProps and forward the rest with own()`);
  for (const name of new Set(undocumented)) problems.push(`${name} has no comment in src: say what it is for, the guides are made from it`);
  return { problems, changed };
}

if (process.argv[1] === import.meta.filename) {
  const { problems, changed } = reference();
  for (const [path, text] of changed) writeFileSync(path, text);
  for (const p of problems) console.error(p);
  if (problems.length) process.exitCode = 1;
  console.log(`reference: ${parts.size} parts, ${changed.size} guide(s) written`);
}
