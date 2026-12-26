import * as React from "react";
import { cx, hoverQuiet, focusRing, focusRingInset, motion, text, slotGutter, firstLine, firstLineSlot, titleLines, actionRow, quietEnd, inLine, groundSelected, currentBar } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { keepDates } from "../../content";
import { useMovingRows } from "../../motion";
import { EdgeRowsContext } from "../../contexts";
import { useKeepPlace } from "../../focus";
import { Pressable, type PressableProps } from "../../provider";
import { Icon } from "./Icon";

/* ---------- List ---------- */

export interface ListProps extends PartProps {
  /** Accessible name, when no heading names the list. */
  label?: string;
  /** Numbers the rows, from 1. For a list that a text refers to by number (sources), or whose order means something. */
  numbered?: boolean;
  children: React.ReactNode;
}
/** Whether the rows show their number. */
const NumberedContext = React.createContext(false);

/** A list of rows, for list panes and simple collections. Rows are ListItems. */
export function List({ label, numbered = false, children, ...rest }: ListProps) {
  const Tag = (numbered ? "ol" : "ul") as "ul";
  return <NumberedContext.Provider value={numbered}><Tag ref={useMovingRows<HTMLUListElement>()} aria-label={label} className={cx("adv:relative adv:m-0 adv:list-none adv:p-0", numbered && "adv:[counter-reset:adv-row]")} {...own(rest)}>{children}</Tag></NumberedContext.Provider>;
}

/** The line above a selected row belongs to the row before it. */
const beforeSelected = "adv:has-[+li>[data-adv-on]]:border-row-line-selected";

export interface ListItemProps extends Omit<PressableProps, "className" | "style" | "title" | "children" | "href" | "onClick"> {
  /** The row's main text. */
  title: string;
  /** Second line, in quiet text. */
  description?: string;
  /** Mono metadata at the top right: an id, a date, or an Age. */
  meta?: React.ReactNode;
  /** Material Symbols name, shown before the title, on its line. */
  icon?: string;
  /** Leading content in place of an icon: an Avatar. */
  leading?: React.ReactNode;
  /** Trailing content under the meta: a Status or Tag. Part of the row's target, so not for anything pressable. */
  trailing?: React.ReactNode;
  /** The row's own controls, at the end: a Button, a Switch, a menu. Each is a target of its own, beside the row's. */
  actions?: React.ReactNode;
  /** Makes the row a link. */
  href?: string;
  /** Called on a press; makes the row a button. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** The item shown in the detail pane. Light-green, like the current page in navigation. */
  selected?: boolean;
  /** Never shortens the text. For a row that does something instead of opening something: the rest of it can be read nowhere else. */
  whole?: boolean;
}

/**
 * One row: optional icon or avatar, title, a line of description, meta and a status, and controls of its own.
 * With `href` or `onClick` everything but the `actions` is one target; without either the row is plain text.
 */
export const ListItem = React.forwardRef<HTMLElement, ListItemProps>(function ListItem({ title, description, meta, icon, leading, trailing, actions, href, onClick, selected, whole, ...rest }, ref) {
  const edge = React.useContext(EdgeRowsContext);
  const pressable = href !== undefined || onClick !== undefined;
  const on = pressable && selected;
  const numbered = React.useContext(NumberedContext);
  const shortened = pressable && !whole;
  /* The text lines up with the edge of the place it is in; the hover and selected fills reach a little past it on both sides. */
  const gutter = edge ? slotGutter : pressable ? "adv:px-3" : undefined;
  const row = cx("adv:flex adv:min-w-0 adv:type-body-ui adv:gap-4 adv:py-(--adv-row-space) adv:text-left", actions ? "adv:-my-(--adv-row-space) adv:flex-[1_1_10rem] adv:self-stretch" : "adv:flex-1", actions ? "adv:items-center" : "adv:items-start", pressable && "adv:pointer-coarse:min-h-11", gutter);
  const body = (
    <>
      {numbered && <span className={cx(firstLine, text.meta, "adv:min-w-[2ch] adv:justify-end adv:before:content-[counter(adv-row)]")} />}
      {leading ? <span className={firstLineSlot}>{leading}</span> : (icon && <span className={firstLine}><Icon name={icon} /></span>)}
      <span className={titleLines}>
        {/* A target is shortened to keep the rhythm: opening it shows the rest. Plain text has nowhere else to be read. */}
        <span className={cx("adv:type-body-ui adv:font-medium", shortened && "adv:line-clamp-2")}>{title}</span>
        {description && <span className={cx(text.muted, "adv:type-body-sm", shortened && "adv:line-clamp-2")}>{keepDates(description)}</span>}
      </span>
      {(meta || trailing) && (
        <span className="adv:flex adv:max-w-2/5 adv:min-w-0 adv:flex-none adv:flex-col adv:items-end adv:gap-0.5 adv:text-right">
          {meta && <span className={cx(text.meta, "adv:max-w-full adv:wrap-anywhere adv:flex adv:min-h-[calc(var(--adv-space-half)*5.5*var(--adv-text-scale))] adv:items-center")}><span className="adv:min-w-0">{keepDates(meta)}</span></span>}
          {/* On the line of the title, or under the meta on that of the description. */}
          {trailing && <span className={cx(actionRow, meta ? "adv:min-h-[calc(var(--adv-space-half)*5*var(--adv-text-scale))]" : "adv:min-h-[calc(var(--adv-space-half)*5.5*var(--adv-text-scale))]", "adv:justify-end")}>{trailing}</span>}
        </span>
      )}
    </>
  );
  /* A row deleted from its own controls hands the focus to its list. */
  const item = React.useRef<HTMLLIElement>(null);
  useKeepPlace(item, () => item.current?.parentElement, true);
  return (
    <li ref={item} className={cx("adv:border-0 adv:border-b", numbered && "adv:[counter-increment:adv-row]", on ? "adv:border-row-line-selected" : cx("adv:border-hairline", beforeSelected), edge ? "adv:mx-(--adv-row-inset) adv:[--adv-row-in:var(--adv-row-inset)]" : "adv:last:border-b-0")}>
      <div data-adv-on={on ? "" : undefined} className={cx("adv:flex adv:items-center", !!actions && "adv:flex-wrap adv:justify-end adv:gap-y-(--adv-row-space) adv:py-(--adv-row-space)", pressable && "adv:rounded-(--adv-shape-item)", pressable && !edge && "adv:-mx-3", on ? cx(groundSelected, currentBar, "adv:fc-current") : "adv:text-ink")}>
        {pressable
          ? <Pressable ref={ref} href={href} onClick={onClick} className={cx(row, on ? focusRingInset : cx(focusRing, hoverQuiet), motion, "adv:rounded-(--adv-shape-item)", "adv:cursor-pointer adv:border-0 adv:bg-transparent adv:text-current adv:no-underline")} {...(href !== undefined ? { "aria-current": selected ? "true" : undefined } : { "aria-pressed": selected })} {...own(rest)}>{body}</Pressable>
          : <div ref={ref as React.Ref<HTMLDivElement>} className={row} {...own(rest as React.HTMLAttributes<HTMLDivElement>)}>{body}</div>}
        {actions && <div className={cx(actionRow, quietEnd, inLine, "adv:-my-1 adv:justify-end", edge ? "adv:max-w-[calc(100%-var(--adv-space-2))] adv:pr-4 adv:@medium/slot:pr-6" : pressable ? "adv:max-w-[calc(100%-var(--adv-space-half)*3)] adv:pr-3" : "adv:pl-4")}>{actions}</div>}
      </div>
    </li>
  );
});
