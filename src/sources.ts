/** What a text refers to by number, and the marks for it in the text. Knows nothing of how they are drawn. */

export interface Source {
  /** Its number, as the text refers to it: [2]. */
  number: number;
  /** What it is called: the name of a document, a log, a rule. */
  title: string;
  /** What it says about the matter: a line from it, or what was found in it. */
  description?: string;
  /** Where or when it is from, in a few words: "Sign-in log, 14:05 UTC". */
  meta?: string;
  /** Its address. Its title is then a link. */
  href?: string;
}

/** The numbers of some sources, in order: "1–3, 5". */
export function numbersOf(sources: readonly Source[]): string {
  const all = [...new Set(sources.map((source) => source.number))].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < all.length;) {
    let end = i;
    while (all[end + 1] === all[end] + 1) end++;
    out.push(end - i > 1 ? `${all[i]}–${all[end]}` : all.slice(i, end + 1).join(", "));
    i = end + 1;
  }
  return out.join(", ");
}

/** [2], [^2], [1, 3] and [1-3]. Every repetition has an end, so a text made to be slow is not. */
const MARK = /\[\^?(\d{1,3}(?: ?[,;–-] ?\^?\d{1,3}){0,19})\]/g;

/** The sources a mark names. Undefined when one of them isn't there: then the text stays as it was written. */
function named(mark: string, sources: readonly Source[]): Source[] | undefined {
  const out: Source[] = [];
  for (const part of mark.split(/[,;]/)) {
    const [from, to = from] = part.split(/[–-]/).map((n) => Number(n.replace("^", "")));
    if (to < from) return undefined;
    for (let n = from; n <= to; n++) {
      const source = sources.find((s) => s.number === n);
      if (!source) return undefined;
      out.push(source);
    }
  }
  return out;
}

/** A text in pieces: words, and the sources that stand between them. */
export function findSources(text: string, sources: readonly Source[]): Array<string | Source[]> {
  if (!sources.length) return [text];
  const out: Array<string | Source[]> = [];
  let at = 0;
  for (const mark of text.matchAll(MARK)) {
    const found = named(mark[1], sources);
    if (!found) continue;
    if (mark.index > at) out.push(text.slice(at, mark.index));
    out.push(found);
    at = mark.index + mark[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

/** Marks that follow each other are one: they open together, and a finger does not have to choose between them. */
export function joinSources<Other>(parts: ReadonlyArray<Other | string | Source[]>): Array<Other | string | Source[]> {
  const out: Array<Other | string | Source[]> = [];
  for (const part of parts) {
    if (Array.isArray(part)) {
      const last = out[out.length - 1];
      if (typeof last === "string" && Array.isArray(out[out.length - 2]) && !last.replace(/[\s,;]/g, "")) out.pop();
      const before = out[out.length - 1];
      if (Array.isArray(before)) { out[out.length - 1] = [...before, ...part.filter((s) => !before.some((b: Source) => b.number === s.number))]; continue; }
    }
    out.push(part);
  }
  return out;
}
