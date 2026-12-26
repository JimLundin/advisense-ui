import * as React from "react";
import { cx, text as roles } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { away, decode, linkedSource, mend, readMarkdown, safeHref, type Token, type Tokens } from "../../markdown";
import { findSources, joinSources, type Source } from "../../sources";
import { readGraph, type GraphNode } from "../../graph";
import { useStrings } from "../../provider";
import { Code, CodeBlock } from "./Code";
import { Icon } from "../base/Icon";
import { Citation } from "./Citation";
import { NodeGraph } from "./NodeGraph";
import { Link } from "../base/Button";
import { Heading, Rule, Text } from "../base/Typography";
import { Table } from "../base/Table";

export interface MarkdownProps extends PartProps {
  /** The text, as Markdown: what a model answers, a note, a description from another system. */
  text: string;
  /** The heading element of its highest heading, so the page outline stays in order. Lower ones follow. Default "h2". The look does not change. */
  titleAs?: "h2" | "h3" | "h4";
  /** The text is still being written: bold, code and links that have begun but not ended are drawn as if they had. */
  busy?: boolean;
  /** What the text refers to by number. Where it says [1], [^1] or [1, 3] there is a small mark that opens the source, also in the boxes of a graph. */
  sources?: readonly Source[];
  /** What a press on a box of a graph in the text opens, beside its sources: text, Facts, a link. Undefined for a box without. */
  getNodeDetails?: (node: GraphNode) => React.ReactNode;
}

/** What the text refers to. It reaches the blocks past their memory, which only looks at their own text. */
const SourcesContext = React.createContext<{ sources: readonly Source[]; getNodeDetails?: MarkdownProps["getNodeDetails"] }>({ sources: [] });

/** A link that is only the number of a source: [1](https://…), [[1]](https://…), or [1] with its address at the end of the text. */
function citedBy({ raw, text, href, title }: Tokens.Link, sources: readonly Source[]): Source[] | undefined {
  const known = /^(?:\[[^\]]*\]){1,2}$/.test(raw) ? findSources(raw, sources) : [];
  if (known.length && known.every(Array.isArray)) return known.flat() as Source[];
  const number = /^\[?\^?(\d{1,2})\]?$/.exec(text)?.[1];
  const found = number === undefined ? undefined : sources.find((source) => source.number === Number(number)) ?? linkedSource(number, href, title);
  return found && [found];
}

/** Words and what is inside a line. */
function Inline({ tokens }: { tokens: Token[] | undefined }): React.ReactNode {
  const { sources } = React.useContext(SourcesContext);
  const parts = joinSources<Token>((tokens ?? []).flatMap((token): Array<Token | string | Source[]> => {
    if (token.type === "text" && !token.tokens) return findSources(decode(token.text), sources);
    const cited = token.type === "link" && citedBy(token as Tokens.Link, sources);
    return [cited || token];
  }));
  return parts.map((part, i) => {
    if (typeof part === "string") {
      /* A mark stays with the word before it and the full stop after it. */
      const words = Array.isArray(parts[i - 1]) ? part.replace(/^[.,;:!?)]+/, "") : part;
      return Array.isArray(parts[i + 1]) ? words.trimEnd().replace(/\S+$/, "") : words;
    }
    if (Array.isArray(part)) {
      const [before, after] = [parts[i - 1], parts[i + 1]].map((p) => (typeof p === "string" ? p : ""));
      const own = Array.isArray(parts[i - 2]) ? before.replace(/^[.,;:!?)]+/, "") : before;
      const last = /\S+$/.exec(own.trimEnd())?.[0] ?? "";
      return <React.Fragment key={i}>{last.length > 24 && last}<span className="adv:whitespace-nowrap">{last.length <= 24 && last}<Citation sources={part} />{/^[.,;:!?)]+/.exec(after)?.[0]}</span></React.Fragment>;
    }
    return <Piece key={i} token={part} />;
  });
}
function Piece({ token }: { token: Token }): React.ReactNode {
  switch (token.type) {
    case "strong": return <strong className="adv:font-bold"><Inline tokens={token.tokens} /></strong>;
    case "em": return <em className="adv:italic"><Inline tokens={token.tokens} /></em>;
    case "del": return <del className="adv:line-through"><Inline tokens={token.tokens} /></del>;
    case "codespan": return <Code>{token.text}</Code>;
    case "br": return <br />;
    case "escape": return token.text;
    case "link": {
      const href = safeHref(token.href);
      return href === undefined ? <Inline tokens={token.tokens} /> : <Link href={href} {...away(href)}><Inline tokens={token.tokens} /></Link>;
    }
    /* A picture is not fetched: its address can carry what was in the conversation to a stranger. */
    case "image": {
      const href = safeHref(token.href);
      return href === undefined ? decode(token.text) : <Link href={href} {...away(href)}>{decode(token.text) || href}</Link>;
    }
    case "checkbox": return null;
    case "text": return <Inline tokens={token.tokens} />;
    default: return token.raw; // HTML is shown as text and never run
  }
}

const bullets = "adv:m-0 adv:flex adv:max-w-180 adv:flex-col adv:gap-1.5 adv:pl-5 adv:type-body-ui adv:marker:text-ink-muted";

/** A graph written as text. While its text is on its way there is one quiet line: boxes that move with every word can't be read. */
function Drawn({ code, whole }: { code: string; whole: boolean }) {
  const t = useStrings();
  const { sources, getNodeDetails } = React.useContext(SourcesContext);
  const graph = React.useMemo(() => (whole ? readGraph(code) : undefined), [code, whole]);
  if (!whole) return <p className={cx(roles.muted, "adv:m-0 adv:flex adv:items-center adv:gap-2 adv:type-body-ui")}><Icon name="account_tree" size={20} />{t.graphComing}</p>;
  if (!graph) return <CodeBlock code={code} title="mermaid" />;
  const nodes = graph.nodes.map((node) => {
    const parts = joinSources(findSources(node.label, sources));
    const label = parts.filter((part) => typeof part === "string").map((part) => part.trimEnd()).join("").trim();
    return { ...node, label: label || node.label, sources: parts.filter(Array.isArray).flat() as Source[], details: getNodeDetails?.(node) };
  });
  return <NodeGraph summary={graph.title ?? t.graphOf(graph.nodes.length)} nodes={nodes} links={graph.links} groups={graph.groups} direction={graph.direction} />;
}

interface BlockProps { token: Token; base: number; top: number; busy?: boolean }
/** One block. It is drawn again only when its own text changes: an answer that is being written changes its last one. */
const Block = React.memo(function Block({ token, base, top, busy }: BlockProps): React.ReactNode {
  switch (token.type) {
    case "heading": {
      const { depth, tokens } = token as Tokens.Heading;
      const Tag = `h${Math.min(6, base + depth - top)}` as "h2";
      return depth - top < 2 ? <Heading as={Tag} size="xs"><Inline tokens={tokens} /></Heading> : <Tag className={cx(roles.body, "adv:font-bold")}><Inline tokens={tokens} /></Tag>;
    }
    case "paragraph": return <Text><Inline tokens={token.tokens} /></Text>;
    case "text": return <span className="adv:block adv:min-w-0"><Inline tokens={[token]} /></span>;
    case "code":
      if (busy && !token.raw.includes("\n")) return null; // what kind of block it is is still being written
      if (/^mermaid\b/i.test((token.lang as string | undefined) ?? "")) return <Drawn code={token.text} whole={!busy || /\n {0,3}(?:`{3,}|~{3,})\s*$/.test(token.raw)} />;
      return <CodeBlock code={token.text} title={(token.lang as string | undefined)?.split(/\s/)[0] || undefined} />;
    case "hr": return <Rule />;
    case "blockquote": return <blockquote className={cx(roles.muted, "adv:m-0 adv:flex adv:flex-col adv:gap-3 adv:border-l-2 adv:border-hairline adv:pl-4")}><Blocks tokens={token.tokens} base={base} top={top} busy={busy} /></blockquote>;
    case "list": {
      const { ordered, start, items } = token as Tokens.List;
      const Tag = ordered ? "ol" : "ul";
      return (
        <Tag start={ordered && start !== 1 ? Number(start) : undefined} className={cx(bullets, ordered ? "adv:list-decimal" : "adv:list-disc")}>
          {items.map((item, i) => (
            <li key={i} className={cx("adv:min-w-0 adv:pl-1 adv:wrap-anywhere", item.task && "adv:list-none")}>
              <div className="adv:flex adv:flex-col adv:gap-1.5">
                {item.task
                  ? <div className="adv:-ml-6 adv:flex adv:gap-2"><span role="img" aria-label={item.checked ? "✓" : "–"} className="adv:flex adv:flex-none adv:pt-0.5"><Icon name={item.checked ? "check_box" : "check_box_outline_blank"} size={16} /></span><div className="adv:min-w-0"><Blocks tokens={item.tokens} base={base} top={top} busy={busy} /></div></div>
                  : <Blocks tokens={item.tokens} base={base} top={top} busy={busy} />}
              </div>
            </li>
          ))}
        </Tag>
      );
    }
    case "table": {
      const { header, rows } = token as Tokens.Table;
      return (
        <Table<{ id: string; cells: Tokens.TableCell[] }> variant="data" getRowId={(row) => row.id} data={rows.map((cells, i) => ({ id: String(i), cells }))}
          columns={header.map((cell, i) => ({ key: `c${i}`, header: decode(cell.text), numeric: cell.align === "right", render: (row) => <Inline tokens={row.cells[i]?.tokens} /> }))} />
      );
    }
    default: return <Text>{token.raw.trim()}</Text>;
  }
}, (a, b) => a.token.raw === b.token.raw && a.token.type === b.token.type && a.base === b.base && a.top === b.top && a.busy === b.busy);

function Blocks({ tokens, base, top, busy }: { tokens: Token[] | undefined; base: number; top: number; busy?: boolean }): React.ReactNode {
  const shown = tokens?.filter((token) => token.type !== "space" && token.type !== "checkbox");
  const last = (shown?.length ?? 0) - 1; // only the last block is still being written
  return shown?.map((token, i) => <Block key={i} token={token} base={base} top={top} busy={busy && i === last} />);
}

/**
 * Text written in Markdown, drawn with the library's own parts: headings, lists, tables, code and links. HTML in it is shown as
 * text, a picture as a link to it, and a link that is not to the web, to mail or into the app is only its words.
 */
export function Markdown({ text, titleAs = "h2", busy, sources: given, getNodeDetails, ...rest }: MarkdownProps) {
  const { blocks, sources: named } = React.useMemo(() => readMarkdown(busy ? mend(text) : text), [text, busy]);
  const top = Math.min(6, ...blocks.map((token) => (token.type === "heading" ? (token as Tokens.Heading).depth : 6)));
  const context = React.useMemo(() => ({ sources: [...(given ?? []), ...named.filter((source) => !given?.some((s) => s.number === source.number))], getNodeDetails }), [given, named, getNodeDetails]);
  return (
    <SourcesContext.Provider value={context}>
      <div className="adv:flex adv:w-full adv:min-w-0 adv:flex-col adv:gap-3 adv:type-body-ui adv:text-ink" {...own(rest)}><Blocks tokens={blocks} base={Number(titleAs[1])} top={top} busy={busy} /></div>
    </SourcesContext.Provider>
  );
}
