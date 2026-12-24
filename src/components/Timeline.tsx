import * as React from "react";
import { cx, text, blocks, innerRhythm, keepDates, datesIn, own, listPlain, spinning, type PartProps } from "../recipes";
import { useStrings } from "../provider";
import { Icon } from "./Icon";

export interface TimelineProps extends PartProps {
  /** Accessible name, when no heading names the timeline. */
  label?: string;
  /** TimelineItems, in the order they happened or newest first. */
  children: React.ReactNode;
}

/** What happened to one thing over time, on one line from top to bottom. */
export function Timeline({ label, children, ...rest }: TimelineProps) {
  return <ol aria-label={label} className={cx(listPlain, "adv:w-full")} {...own(rest)}>{children}</ol>;
}

export type TimelineState = "waiting" | "running" | "done" | "failed";
const stateIcon: Record<TimelineState, string> = { waiting: "schedule", running: "progress_activity", done: "check", failed: "error" };

export interface TimelineItemProps extends PartProps {
  /** What happened: "Erik Hansen approved the plan". */
  title: string;
  /** When: a time or a date. */
  meta?: string;
  /** How far it has come, when the Timeline follows work that is going on. Its sign takes the place of `icon` and `leading`. */
  state?: TimelineState;
  /** Material Symbols name for what kind of event it is. */
  icon?: string;
  /** In place of an icon: a small Avatar. */
  leading?: React.ReactNode;
  /** What was said or changed, as text or blocks. */
  children?: React.ReactNode;
}

/** One event on a Timeline, or one step of work that is going on. */
export function TimelineItem({ title, meta, state, icon = "circle", leading, children, ...rest }: TimelineItemProps) {
  const t = useStrings();
  const sign = <Icon name={state ? stateIcon[state] : icon} size={16} />;
  return (
    <li aria-current={state === "running" ? "step" : undefined} className="adv:group/event adv:flex adv:gap-3 adv:type-body-sm adv:text-ink" {...own(rest)}>
      <span className="adv:flex adv:flex-none adv:flex-col adv:items-center">
        {(!state && leading) || <span className={cx("adv:grid adv:size-7 adv:flex-none adv:place-items-center adv:rounded-full adv:bg-surface-subtle", state === "waiting" && text.muted, state === "failed" && "adv:text-status-red-text")}>{state === "running" ? <span className={spinning}>{sign}</span> : sign}</span>}
        <span aria-hidden className="adv:my-1 adv:w-px adv:flex-1 adv:bg-hairline adv:group-last/event:hidden" />
      </span>
      <span className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-1 adv:pt-1 adv:pb-4 adv:group-last/event:pb-0">
        <span className="adv:flex adv:flex-wrap adv:items-baseline adv:gap-x-2"><span className={cx("adv:min-w-0 adv:font-medium adv:wrap-anywhere", state === "waiting" && text.muted)}>{title}{state && <span className="adv:sr-only">, {t.state[state]}</span>}</span>{meta && <span className={text.meta}>{keepDates(meta)}</span>}</span>
        {children && <div className={cx("adv:min-w-0 adv:wrap-anywhere", text.muted, blocks(children, innerRhythm))}>{datesIn(children)}</div>}
      </span>
    </li>
  );
}
