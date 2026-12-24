import * as React from "react";
import { cx, text as roles, own, type PartProps } from "../recipes";
import { decode, mend, readMarkdown, safeHref, type Token, type Tokens } from "../markdown";
import { Code, CodeBlock } from "./Code";
import { Icon } from "./Icon";
import { Link } from "./Button";
import { Heading, Rule, Text } from "./Typography";
import { Table } from "./Table";

export interface MarkdownProps extends PartProps {
  /** The text, as Markdown: what a model answers, a note, a description from another system. */
  text: string;
  /** The heading element of its highest heading, so the page outline stays in order. Lower ones follow. Default "h2". The look does not change. */
  titleAs?: "h2" | "h3" | "h4";
  /** The text is still being written: bold, code and links that have begun but not ended are drawn as if they had. */
  busy?: boolean;
}

/** Words and what is inside a line. */
function Inline({ tokens }: { tokens: Token[] | undefined }): React.ReactNode {
  return tokens?.map((token, i) => {
    switch (token.type) {
      case "strong": return <strong key={i} className="adv:font-bold"><Inline tokens={token.tokens} /></strong>;
      case "em": return <em key={i} className="adv:italic"><Inline tokens={token.tokens} /></em>;
      case "del": return <del key={i} className="adv:line-through"><Inline tokens={token.tokens} /></del>;
      case "codespan": return <Code key={i}>{token.text}</Code>;
      case "br": return <br key={i} />;
      case "escape": return token.text;
      case "link": {
        const href = safeHref(token.href);
        return href === undefined ? <Inline key={i} tokens={token.tokens} /> : <Link key={i} href={href}><Inline tokens={token.tokens} /></Link>;
      }
      /* A picture is not fetched: its address can carry what was in the conversation to a stranger. */
      case "image": {
        const href = safeHref(token.href);
        return href === undefined ? decode(token.text) : <Link key={i} href={href}>{decode(token.text) || href}</Link>;
      }
      case "checkbox": return null;
      case "text": return token.tokens ? <Inline key={i} tokens={token.tokens} /> : decode(token.text);
      default: return token.raw; // HTML is shown as text and never run
    }
  });
}

const bullets = "adv:m-0 adv:flex adv:max-w-180 adv:flex-col adv:gap-1.5 adv:pl-5 adv:type-body-ui adv:marker:text-ink-muted";

interface BlockProps { token: Token; base: number; top: number }
/** One block. It is drawn again only when its own text changes: an answer that is being written changes its last one. */
const Block = React.memo(function Block({ token, base, top }: BlockProps): React.ReactNode {
  switch (token.type) {
    case "heading": {
      const { depth, tokens } = token as Tokens.Heading;
      const Tag = `h${Math.min(6, base + depth - top)}` as "h2";
      return depth - top < 2 ? <Heading as={Tag} size="xs"><Inline tokens={tokens} /></Heading> : <Tag className={cx(roles.body, "adv:font-bold")}><Inline tokens={tokens} /></Tag>;
    }
    case "paragraph": return <Text><Inline tokens={token.tokens} /></Text>;
    case "text": return <span className="adv:block adv:min-w-0"><Inline tokens={[token]} /></span>;
    case "code": return <CodeBlock code={token.text} title={(token.lang as string | undefined)?.split(/\s/)[0] || undefined} />;
    case "hr": return <Rule />;
    case "blockquote": return <blockquote className={cx(roles.muted, "adv:m-0 adv:flex adv:flex-col adv:gap-3 adv:border-l-2 adv:border-hairline adv:pl-4")}><Blocks tokens={token.tokens} base={base} top={top} /></blockquote>;
    case "list": {
      const { ordered, start, items } = token as Tokens.List;
      const Tag = ordered ? "ol" : "ul";
      return (
        <Tag start={ordered && start !== 1 ? Number(start) : undefined} className={cx(bullets, ordered ? "adv:list-decimal" : "adv:list-disc")}>
          {items.map((item, i) => (
            <li key={i} className={cx("adv:min-w-0 adv:pl-1 adv:wrap-anywhere", item.task && "adv:list-none")}>
              <div className="adv:flex adv:flex-col adv:gap-1.5">
                {item.task
                  ? <div className="adv:-ml-6 adv:flex adv:gap-2"><span role="img" aria-label={item.checked ? "✓" : "–"} className="adv:flex adv:flex-none adv:pt-0.5"><Icon name={item.checked ? "check_box" : "check_box_outline_blank"} size={16} /></span><div className="adv:min-w-0"><Blocks tokens={item.tokens} base={base} top={top} /></div></div>
                  : <Blocks tokens={item.tokens} base={base} top={top} />}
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
}, (a, b) => a.token.raw === b.token.raw && a.token.type === b.token.type && a.base === b.base && a.top === b.top);

function Blocks({ tokens, base, top }: { tokens: Token[] | undefined; base: number; top: number }): React.ReactNode {
  return tokens?.filter((token) => token.type !== "space" && token.type !== "checkbox").map((token, i) => <Block key={i} token={token} base={base} top={top} />);
}

/**
 * Text written in Markdown, drawn with the library's own parts: headings, lists, tables, code and links. HTML in it is shown as
 * text, a picture as a link to it, and a link that is not to the web, to mail or into the app is only its words.
 */
export function Markdown({ text, titleAs = "h2", busy, ...rest }: MarkdownProps) {
  const tokens = React.useMemo(() => readMarkdown(busy ? mend(text) : text), [text, busy]);
  const top = Math.min(6, ...tokens.map((token) => (token.type === "heading" ? (token as Tokens.Heading).depth : 6)));
  return <div className="adv:flex adv:w-full adv:min-w-0 adv:flex-col adv:gap-3 adv:type-body-ui adv:text-ink" {...own(rest)}><Blocks tokens={tokens} base={Number(titleAs[1])} top={top} /></div>;
}
