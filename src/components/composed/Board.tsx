import * as React from "react";
import { cx, text, focusRing, motion, actionRow, quietEnd, inLine } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { keepDates } from "../../content";
import { useMovingRows } from "../../motion";
import { Anchor, useStrings } from "../../provider";
import { Button } from "../base/Button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "../base/Menus";

/** One stage of a Board. */
export interface BoardColumn {
  /** The app's own value for it. */
  id: string;
  /** Name of the stage: "In review". */
  label: string;
}
/** One card on a Board. */
export interface BoardItem {
  /** Stable id, given to `onMove`. */
  id: string;
  /** The column it is in. */
  column: string;
  /** What it is about. */
  title: string;
  /** One quiet line: the client, the area. */
  description?: string;
  /** An id, a date, or an Age. */
  meta?: React.ReactNode;
  /** A Status, a Tag or a small Avatar at the foot of the card. */
  trailing?: React.ReactNode;
  /** Makes the card a link. */
  href?: string;
}
export interface BoardProps extends PartProps {
  /** Accessible name of the board. */
  label: string;
  /** The stages, from the first to the last. */
  columns: BoardColumn[];
  /** The cards of all columns. In a column they stand in this order. */
  items: BoardItem[];
  /** Called when a person moves a card, by dragging it or from its menu. The app changes the card's `column`. Without it the cards stay where they are. */
  onMove?: (id: string, column: string) => void;
}

/** The cards of one column. They make room for one that comes and close up after one that goes. */
function Cards({ children }: { children: React.ReactNode }) {
  return <ul ref={useMovingRows<HTMLUListElement>()} className="adv:relative adv:m-0 adv:flex adv:min-h-16 adv:list-none adv:flex-col adv:gap-2 adv:p-0">{children}</ul>;
}

/**
 * Work in stages: one column for each, one card for each piece. A card moves by dragging or from its menu, which works
 * with a keyboard, a screen reader and on a phone too. In a narrow place the columns stand side by side and scroll, one at a time.
 */
export function Board({ label, columns, items, onMove, ...rest }: BoardProps) {
  const t = useStrings();
  const [held, setHeld] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState("");
  const board = React.useRef<HTMLDivElement>(null);
  /* A card that moved from its menu is drawn again in the other column. The focus follows it there. */
  const follow = React.useRef<string | null>(null);
  const move = (id: string, column: string) => {
    const item = items.find((i) => i.id === id);
    if (!onMove || !item || item.column === column) return;
    onMove(id, column);
    setSaid(t.movedTo(item.title, columns.find((c) => c.id === column)?.label ?? ""));
  };
  React.useEffect(() => {
    const id = follow.current;
    if (id === null) return;
    follow.current = null;
    const frame = requestAnimationFrame(() => [...(board.current?.querySelectorAll<HTMLElement>("[data-adv-card]") ?? [])].find((e) => e.dataset.advCard === id)?.querySelector<HTMLElement>("button")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [items]);
  return (
    <div ref={board} className="adv:@container adv:w-full adv:min-w-0" {...own(rest)}>
      <span role="status" className="adv:sr-only">{said}</span>
      <div role="group" aria-label={label} className="adv:-mx-(--adv-gutter-left,0px) adv:flex adv:snap-x adv:snap-mandatory adv:scroll-px-(--adv-gutter-left,0px) adv:items-stretch adv:gap-(--adv-grid-gap-small) adv:overflow-x-auto adv:px-(--adv-gutter-left,0px) adv:pb-3">
        {columns.map((c) => {
          const here = items.filter((i) => i.column === c.id);
          return (
            <section key={c.id} aria-label={c.label}
              /* The columns snap, so the little a browser scrolls to show a focused card would spring back. */
              onFocus={(e) => { if (e.target.matches(":focus-visible")) e.currentTarget.scrollIntoView({ inline: "start", block: "nearest" }); }}
              onDragOver={(e) => { if (held !== null) { e.preventDefault(); setOver(c.id); } }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}
              onDrop={() => { if (held !== null) move(held, c.id); setHeld(null); setOver(null); }}
              className={cx(motion, "adv:flex adv:min-w-0 adv:flex-none adv:basis-[86%] adv:snap-start adv:flex-col adv:gap-2 adv:rounded-(--adv-shape-surface) adv:p-2 adv:@regular:basis-64 adv:@wide:flex-1 adv:@wide:basis-56", over === c.id ? "adv:bg-marked" : "adv:bg-surface-subtle/60")}>
              <h2 className={cx(text.action, "adv:m-0 adv:flex adv:items-center adv:gap-2 adv:px-2 adv:pt-1")}><span className="adv:min-w-0 adv:wrap-anywhere">{c.label}</span><span className={cx(text.meta, "adv:flex-none")}>{here.length}</span></h2>
              <Cards>
                {here.map((i) => (
                  <li key={i.id} data-adv-card={i.id} draggable={!!onMove} onDragStart={() => setHeld(i.id)} onDragEnd={() => { setHeld(null); setOver(null); }}
                    className={cx("adv:relative adv:flex adv:flex-col adv:gap-1.5 adv:rounded-(--adv-shape-item) adv:border adv:border-edge adv:bg-panel adv:p-3 adv:text-ink adv:shadow-(--adv-shadow-panel)", held === i.id && "adv:opacity-50")}>
                    <span className="adv:flex adv:items-start adv:gap-2">
                      <span className="adv:min-w-0 adv:flex-1 adv:type-body-sm adv:font-medium">{i.href ? <Anchor href={i.href} draggable={false} className={cx(focusRing, "adv:text-current adv:no-underline adv:after:absolute adv:after:inset-0 adv:after:rounded-(--adv-shape-item)")}>{i.title}</Anchor> : i.title}</span>
                      {onMove && (
                        <span className={cx("adv:relative adv:flex", quietEnd, inLine)}><DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="sm" icon="more_horiz" aria-label={`${t.more}: ${i.title}`} />} />
                          <DropdownMenuContent align="end"><DropdownMenuGroup label={t.moveTo}>{columns.filter((x) => x.id !== c.id).map((x) => <DropdownMenuItem key={x.id} onClick={() => { follow.current = i.id; move(i.id, x.id); }}>{x.label}</DropdownMenuItem>)}</DropdownMenuGroup></DropdownMenuContent>
                        </DropdownMenu></span>
                      )}
                    </span>
                    {i.description && <span className={text.help}>{i.description}</span>}
                    {(i.meta || i.trailing) && <span className="adv:mt-1 adv:flex adv:flex-wrap adv:items-center adv:justify-between adv:gap-2"><span className={cx(text.meta, "adv:min-w-0 adv:wrap-anywhere")}>{i.meta && keepDates(i.meta)}</span>{i.trailing && <span className={cx(actionRow, "adv:type-body-sm")}>{i.trailing}</span>}</span>}
                  </li>
                ))}
              </Cards>
            </section>
          );
        })}
      </div>
    </div>
  );
}
