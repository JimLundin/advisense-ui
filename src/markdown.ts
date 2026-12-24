/** Reads Markdown for the Markdown component. Kept apart from the drawing, as the reading of a diff is. */
import { lexer, type Token } from "marked";

export type { Token, Tokens } from "marked";

const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: "\u00a0" };
/** The few characters that Markdown can write as &name; or &#number;. Others stay as written. */
export const decode = (text: string) => text.replace(/&(?:#(\d{1,7})|#x([\da-f]{1,6})|(\w+));/gi, (all, dec, hex, name) => {
  if (name) return named[name] ?? all;
  const code = parseInt(dec ?? hex, dec ? 10 : 16);
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
});

/**
 * An address that is safe to follow: the web, mail, a phone number, or a place in this app. Anything else (a script, data) gives
 * undefined. The text may come from a model that has read what a stranger wrote.
 */
export function safeHref(href: string): string | undefined {
  /* Browsers skip control characters and spaces in front of and inside the name of a scheme. */
  const bare = [...decode(href)].filter((c) => c > " " && c !== "\u007f").join("");
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(bare)?.[1].toLowerCase();
  return scheme === undefined || ["http", "https", "mailto", "tel"].includes(scheme) ? bare : undefined;
}

/**
 * Text that is still being written ends in the middle of things: "**Two of". Closes what is open in the last block, so the signs
 * don't show for a moment and then turn into bold text.
 */
export function mend(text: string): string {
  if ((text.match(/^ {0,3}(?:```|~~~)/gm)?.length ?? 0) % 2) return text; // inside a code block, which the reader closes by itself
  const start = text.lastIndexOf("\n\n") + 1;
  let last = text.slice(start);
  last = last.replace(/!?\[([^\]\n]*)(?:\]\([^)\n]*)?$/, "$1"); // a link whose address is on its way is only its words
  const plain = last.replace(/`[^`\n]*`/g, "");
  if ((plain.match(/`/g)?.length ?? 0) % 2) return text.slice(0, start) + (/`$/.test(last) ? last.slice(0, -1) : `${last}\``);
  const open: string[] = [];
  for (const [sign] of plain.matchAll(/\*\*|~~|(?<![*\s])\*(?!\*)|\*(?![*\s])/g)) if (open[open.length - 1] === sign) open.pop(); else open.push(sign);
  for (const sign of open.reverse()) last = last.trimEnd().endsWith(sign) ? last.trimEnd().slice(0, -sign.length) : last.trimEnd() + sign;
  return text.slice(0, start) + last;
}

/** The blocks of a text, without the empty lines between them. */
export const readMarkdown = (text: string): Token[] => lexer(text).filter((token) => token.type !== "space" && token.type !== "def");
