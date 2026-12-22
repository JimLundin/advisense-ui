import * as React from "react";
import { cx, hoverQuiet, focusRing, focusRingInset, motion, text, slotGutter, own, groundGreenSoft, currentBar } from "../recipes";
import { Pressable, type PressableProps } from "../provider";
import { InSectionContext } from "../hooks";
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
  /** Material Symbols name, shown before the title, on its line. */
  icon?: string;
  /** Leading content in place of an icon: an Avatar. */
  leading?: React.ReactNode;
  /** Trailing content under the meta: a Status or Tag. Part of the row's target, so not for anything pressable. */
  trailing?: React.ReactNode;
  /** The row's own controls, at the end: a Button, a Switch, a menu. Each is a target of its own, beside the row's. */
  actions?: React.ReactNode;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** The item shown in the detail pane. Light-green, like the current page in navigation. */
  selected?: boolean;
}

/**
 * One row: optional icon or avatar, title, a line of description, meta and a status, and controls of its own.
 * With `href` or `onClick` everything but the `actions` is one target; without either the row is plain text.
 */
export const ListItem = React.forwardRef<HTMLElement, ListItemProps>(function ListItem({ title, description, meta, icon, leading, trailing, actions, href, onClick, selected, ...rest }, ref) {
  const inSection = React.useContext(InSectionContext);
  const pressable = href !== undefined || onClick !== undefined;
  const on = pressable && selected;
  /* In a Section the text lines up with the title; the hover and selected fills reach a little past it on both sides. */
  const gutter = !inSection ? slotGutter : pressable ? "adv:px-3" : undefined;
  /* Straight in a Page the row starts on the title's line, and its hover fill reaches a little past it (--adv-row-bleed). */
  const hover = inSection ? hoverQuiet : cx(hoverQuiet, "adv:hover:shadow-[-12px_0_0_var(--adv-row-bleed,transparent),12px_0_0_var(--adv-row-bleed,transparent)]");
  const row = cx("adv:flex adv:min-w-0 adv:flex-1 adv:gap-4 adv:py-3.5 adv:text-left", actions ? "adv:items-center" : "adv:items-start", gutter);
  const body = (
    <>
      {leading ?? (icon && <span className="adv:flex adv:h-5.5 adv:flex-none adv:items-center"><Icon name={icon} /></span>)}
      <span className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-0.5">
        {/* A target is shortened to keep the rhythm: opening it shows the rest. Plain text has nowhere else to be read. */}
        <span className={cx("adv:type-body-ui adv:font-medium", pressable && "adv:line-clamp-2")}>{title}</span>
        {description && <span className={cx(text.muted, "adv:type-body-sm", pressable && "adv:line-clamp-2")}>{description}</span>}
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
    <li className={cx("adv:border-0 adv:border-b adv:border-hairline", inSection && "adv:last:border-b-0")}>
      <div className={cx("adv:flex adv:items-center", inSection && pressable && "adv:-mx-3", on ? cx(groundGreenSoft, currentBar, "adv:fc-current") : "adv:text-ink")}>
        {pressable
          ? <Pressable ref={ref} href={href} onClick={onClick} className={cx(row, on ? focusRingInset : cx(focusRing, hover), motion, "adv:cursor-pointer adv:border-0 adv:bg-transparent adv:text-current adv:no-underline")} {...(href !== undefined ? { "aria-current": selected ? "true" : undefined } : { "aria-pressed": selected })} {...own(rest)}>{body}</Pressable>
          : <div ref={ref as React.Ref<HTMLDivElement>} className={row} {...own(rest as React.HTMLAttributes<HTMLDivElement>)}>{body}</div>}
        {actions && <div className={cx("adv:flex adv:flex-none adv:items-center adv:gap-2", inSection ? pressable && "adv:pr-3" : "adv:pr-[var(--adv-row-gutter-end,var(--adv-space-2))] adv:@medium/slot:pr-[var(--adv-row-gutter-end,var(--adv-space-3))]")}>{actions}</div>}
      </div>
    </li>
  );
});
