import * as React from "react";
import { cx, focusRing, focusRingInset, motion, text, ground, hoverQuiet, slotGutter, own } from "../recipes";
import { Pressable, type PressableProps } from "../provider";
import { Icon } from "./Icon";


/* ---------- List ---------- */

/** A list of rows, for list panes and simple collections. Rows are ListItems. */
export function List({ label, children }: { label?: string; children: React.ReactNode }) {
  return <ul aria-label={label} className="adv:m-0 adv:list-none adv:p-0">{children}</ul>;
}

export interface ListItemProps extends Omit<PressableProps, "className" | "style" | "title" | "children" | "href" | "onClick"> {
  title: string;
  description?: string;
  /** Mono metadata at the top right: an id or a date. */
  meta?: string;
  /** Material Symbols name, shown in a round subtle well. */
  icon?: string;
  /** Trailing content under the meta: a Status or Tag. */
  trailing?: React.ReactNode;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** The item shown in the detail pane. Light-green, like the current page in navigation. */
  selected?: boolean;
}

/** One row: optional icon, title, one line of description, meta and a status. The whole row is the target. */
export const ListItem = React.forwardRef<HTMLElement, ListItemProps>(function ListItem({ title, description, meta, icon, trailing, href, onClick, selected, ...rest }, ref) {
  const cls = cx(selected ? focusRingInset : focusRing, motion, "adv:flex adv:w-full adv:cursor-pointer adv:items-start adv:gap-3 adv:border-0 adv:border-b adv:border-hairline adv:py-3 adv:text-left adv:no-underline", slotGutter,
    selected ? cx(ground.green, "adv:fc-current") : cx("adv:text-ink", hoverQuiet));
  const body = (
    <>
      {icon && <span className="adv:grid adv:size-10 adv:flex-none adv:place-items-center adv:rounded-full adv:bg-surface-subtle adv:text-ink"><Icon name={icon} /></span>}
      <span className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-0.5">
        <span className="adv:truncate adv:type-body-ui adv:font-medium">{title}</span>
        {description && <span className={cx(text.muted, "adv:line-clamp-2 adv:type-body-sm")}>{description}</span>}
      </span>
      {(meta || trailing) && (
        <span className="adv:flex adv:flex-none adv:flex-col adv:items-end adv:gap-1.5">
          {meta && <span className={text.meta}>{meta}</span>}
          {trailing}
        </span>
      )}
    </>
  );
  return (
    <li>
      <Pressable ref={ref} href={href} onClick={onClick} className={cls} {...(href !== undefined ? { "aria-current": selected ? "true" : undefined } : { "aria-pressed": selected })} {...own(rest)}>{body}</Pressable>
    </li>
  );
});

