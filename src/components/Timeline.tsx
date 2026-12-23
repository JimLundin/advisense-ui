import * as React from "react";
import { cx, text, blocks, innerRhythm, keepDates, datesIn, own, type PartProps } from "../recipes";
import { Icon } from "./Icon";

export interface TimelineProps extends PartProps {
  /** Accessible name, when no heading names the timeline. */
  label?: string;
  /** TimelineItems, in the order they happened or newest first. */
  children: React.ReactNode;
}

/** What happened to one thing over time, on one line from top to bottom. */
export function Timeline({ label, children, ...rest }: TimelineProps) {
  return <ol aria-label={label} className="adv:m-0 adv:flex adv:w-full adv:list-none adv:flex-col adv:p-0" {...own(rest)}>{children}</ol>;
}

export interface TimelineItemProps extends PartProps {
  /** What happened: "Erik Hansen approved the plan". */
  title: string;
  /** When: a time or a date. */
  meta?: string;
  /** Material Symbols name for what kind of event it is. */
  icon?: string;
  /** In place of an icon: a small Avatar. */
  leading?: React.ReactNode;
  /** What was said or changed, as text or blocks. */
  children?: React.ReactNode;
}

/** One event on a Timeline. */
export function TimelineItem({ title, meta, icon = "circle", leading, children, ...rest }: TimelineItemProps) {
  return (
    <li className="adv:group/event adv:flex adv:gap-3 adv:type-body-sm adv:text-ink" {...own(rest)}>
      <span className="adv:flex adv:flex-none adv:flex-col adv:items-center">
        {leading ?? <span className="adv:grid adv:size-7 adv:flex-none adv:place-items-center adv:rounded-full adv:bg-surface-subtle"><Icon name={icon} size={16} /></span>}
        <span aria-hidden className="adv:my-1 adv:w-px adv:flex-1 adv:bg-hairline adv:group-last/event:hidden" />
      </span>
      <span className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-1 adv:pt-1 adv:pb-4 adv:group-last/event:pb-0">
        <span className="adv:flex adv:flex-wrap adv:items-baseline adv:gap-x-2"><span className="adv:min-w-0 adv:font-medium adv:wrap-anywhere">{title}</span>{meta && <span className={text.meta}>{keepDates(meta)}</span>}</span>
        {children && <div className={cx("adv:min-w-0 adv:wrap-anywhere", text.muted, blocks(children, innerRhythm))}>{datesIn(children)}</div>}
      </span>
    </li>
  );
}
