/** Reads the unified diff text of one file, as `git diff` and code hosts write it. Internal: FileDiff draws the result. */

export interface DiffLine {
  /** add, remove, same: a line of the file. gap: lines left out before this place. note: words of the diff itself, or text that could not be read. */
  kind: "add" | "remove" | "same" | "gap" | "note";
  text: string;
  /** Line number before the change. */
  old?: number;
  /** Line number after the change. */
  new?: number;
  /** The part of the line that changed, when the rest of it did not. */
  mark?: [start: number, end: number];
}

export interface ParsedDiff {
  name: string;
  /** The name before, for a file that was renamed or copied. */
  from?: string;
  change: "changed" | "new" | "deleted" | "renamed";
  binary: boolean;
  /** A hunk holds fewer lines than its heading says: the text was cut off on the way. */
  cutOff: boolean;
  added: number;
  removed: number;
  lines: DiffLine[];
}

/** Git writes a name with unusual characters in quotes, its bytes as octal escapes. */
function unquote(name: string): string {
  if (!/^".*"$/.test(name)) return name;
  const plain: Record<string, number> = { n: 10, t: 9, r: 13, a: 7, b: 8, f: 12, v: 11 };
  const bytes: number[] = [];
  const encoder = new TextEncoder();
  for (const [part, octal, letter] of name.slice(1, -1).matchAll(/\\([0-7]{3})|\\(.)|[^\\]+/gsu)) {
    if (octal) bytes.push(parseInt(octal, 8));
    else if (letter) bytes.push(...(plain[letter] !== undefined ? [plain[letter]] : encoder.encode(letter)));
    else bytes.push(...encoder.encode(part));
  }
  return new TextDecoder().decode(new Uint8Array(bytes));
}

/** The two names on a "diff --git a/x b/x" line. Only read when they are the same; otherwise the lines after it give them. */
function sameName(line: string): string | undefined {
  const names = line.slice("diff --git ".length);
  const half = (names.length - 1) / 2;
  const [a, b] = [unquote(names.slice(0, half)), unquote(names.slice(half + 1))];
  return a.slice(2) === b.slice(2) ? b.slice(2) : undefined;
}

/** Marks what differs between a removed line and the added line that takes its place, when they have enough in common. */
function markPair(before: DiffLine, after: DiffLine) {
  const [a, b] = [before.text, after.text];
  const shortest = Math.min(a.length, b.length);
  let start = 0;
  while (start < shortest && a[start] === b[start]) start++;
  let end = 0;
  while (end < shortest - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  /* Whole words, so the mark can be read; this also keeps a character of two halves in one piece. */
  const inWord = /[\p{L}\p{N}_\ud800-\udfff]/u;
  while (start > 0 && inWord.test(a[start - 1])) start--;
  while (end > 0 && inWord.test(a[a.length - end])) end--;
  const shared = a.slice(0, start).trim().length + a.slice(a.length - end).trim().length;
  if (shared * 3 < Math.max(a.trim().length, b.trim().length)) return;
  if (a.length - end > start) before.mark = [start, a.length - end];
  if (b.length - end > start) after.mark = [start, b.length - end];
}

function markChanges(lines: DiffLine[]) {
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].kind !== "remove") continue;
    let adds = i;
    while (lines[adds]?.kind === "remove") adds++;
    let after = adds;
    while (lines[after]?.kind === "add") after++;
    /* As many lines out as in: they are taken to replace each other in order. */
    if (adds - i === after - adds) for (let n = 0; n < adds - i; n++) markPair(lines[i + n], lines[adds + n]);
    i = after - 1;
  }
}

const hunkHead = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@ ?(.*)$/;

export function parseDiff(text: string): ParsedDiff {
  const rows = text.split(/\r?\n/);
  if (rows[rows.length - 1] === "") rows.pop();
  const out: ParsedDiff = { name: "", change: "changed", binary: false, cutOff: false, added: 0, removed: 0, lines: [] };
  let before: string | undefined;
  let after: string | undefined;
  let i = 0;
  let started = false;
  for (; i < rows.length; i++) {
    const row = rows[i];
    const hunk = hunkHead.exec(row);
    if (hunk) {
      started = true;
      let [old, next] = [Number(hunk[1]), Number(hunk[3])];
      let [oldLeft, nextLeft] = [Number(hunk[2] ?? 1), Number(hunk[4] ?? 1)];
      if (out.lines.length || old > 1) out.lines.push({ kind: "gap", text: hunk[5] });
      /* The heading says how many lines follow, so a removed line that starts with "-- " is not taken for a file name. */
      while (i + 1 < rows.length && (oldLeft > 0 || nextLeft > 0)) {
        const line = rows[i + 1];
        const body = line.slice(1);
        if (line[0] === "+") { out.lines.push({ kind: "add", text: body, new: next++ }); nextLeft--; out.added++; }
        else if (line[0] === "-") { out.lines.push({ kind: "remove", text: body, old: old++ }); oldLeft--; out.removed++; }
        else if (line[0] === " " || line === "") { out.lines.push({ kind: "same", text: body, old: old++, new: next++ }); oldLeft--; nextLeft--; }
        else if (line[0] === "\\") out.lines.push({ kind: "note", text: body.trim() });
        else break;
        i++;
      }
      if (oldLeft > 0 || nextLeft > 0) out.cutOff = true;
      continue;
    }
    if (row.startsWith("\\ ")) { out.lines.push({ kind: "note", text: row.slice(2) }); continue; }
    if (!started) {
      const value = (start: string) => (row.startsWith(start) ? unquote(row.slice(start.length).split("\t")[0]) : undefined);
      if (row.startsWith("diff --git ") && i === 0) { out.name = sameName(row) ?? ""; continue; }
      if (row.startsWith("new file mode")) { out.change = "new"; continue; }
      if (row.startsWith("deleted file mode")) { out.change = "deleted"; continue; }
      const from = value("rename from ") ?? value("copy from ");
      if (from !== undefined) { out.from = from; out.change = "renamed"; continue; }
      const to = value("rename to ") ?? value("copy to ");
      if (to !== undefined) { out.name = to; continue; }
      if (/^Binary files .* differ$/.test(row)) { out.binary = true; continue; }
      if (row === "GIT binary patch") { out.binary = true; i = rows.length; break; }
      if (/^(?:index |old mode |new mode |similarity index |dissimilarity index |Index: |=+$)/.test(row) || row === "") continue;
      if (before === undefined && row.startsWith("--- ")) { before = value("--- "); continue; }
      if (before !== undefined && after === undefined && row.startsWith("+++ ")) { after = value("+++ "); continue; }
    }
    /* Anything else (a second file, a merge's combined diff, another format) is shown as it came: a change must not go unseen. */
    for (; i < rows.length; i++) out.lines.push({ kind: "note", text: rows[i] });
  }
  if (before === "/dev/null") out.change = "new";
  if (after === "/dev/null") out.change = "deleted";
  /* The patch of a code host has no names. A file that starts from nothing, or ends as nothing, says so in its only hunk. */
  if (before === undefined && after === undefined && out.change === "changed") {
    if (/^@@ -0,0 /.test(rows[0] ?? "")) out.change = "new";
    else if (/^@@ -\d+(?:,\d+)? \+0,0 @@/.test(rows[0] ?? "")) out.change = "deleted";
  }
  const [old, next] = [before, after].map((n) => (n === "/dev/null" ? undefined : n));
  const prefixed = (old === undefined || old.startsWith("a/")) && (next === undefined || next.startsWith("b/"));
  const bare = (n: string | undefined) => (n !== undefined && prefixed ? n.slice(2) : n);
  out.name = out.name || (bare(next) ?? bare(old) ?? "");
  markChanges(out.lines);
  return out;
}

/** Characters that take no room or turn the reading direction can make code look like something else. They are written out. */
export const showHidden = (text: string) =>
  text.replace(/[\u00ad\u061c\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, (c) => `‹U+${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}›`);
