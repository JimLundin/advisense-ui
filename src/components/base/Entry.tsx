import * as React from "react";
import { cx, text, innerRhythm, titleLines, firstLineSlot, actionRow, quietEnd, inLine } from "../../recipes";
import { own, type Locked } from "../../lock";
import { blocks, keepDates, datesIn } from "../../content";
import { Writing } from "./Feedback";

/* ---------- Entry ---------- */

export interface EntryProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  /** Who it is from: an Avatar, or an Icon for an event. */
  leading: React.ReactNode;
  /** The person's name, or what happened. */
  title: string;
  /** When: a time, a date, or an Age. */
  meta?: React.ReactNode;
  /** The entry's own controls, at the end of its first line: a ghost Button or a menu. */
  actions?: React.ReactNode;
  /** The text is still being written: three dots follow it, or stand alone until there is some. */
  busy?: boolean;
  /** What they wrote. Text, or blocks, which are spaced as in a Section. */
  children?: React.ReactNode;
}

/** A person beside what they wrote: a comment, a note, a step in a log. The text keeps clear of the picture at every width. */
export const Entry = React.forwardRef<HTMLElement, EntryProps>(function Entry({ leading, title, meta, actions, busy, children, ...rest }, ref) {
  const id = React.useId();
  return (
    <article ref={ref} aria-busy={busy || undefined} aria-labelledby={id} className="adv:flex adv:w-full adv:min-w-0 adv:items-start adv:gap-4 adv:type-body-ui adv:text-ink" {...own(rest)}>
      <span className={firstLineSlot}>{leading}</span>
      <div className={titleLines}>
        <div className="adv:flex adv:flex-wrap adv:items-center adv:justify-end adv:gap-x-3 adv:gap-y-1">
          <p className="adv:m-0 adv:flex adv:min-w-0 adv:flex-[1_1_8rem] adv:flex-wrap adv:items-baseline adv:gap-x-3">
            <span id={id} className="adv:min-w-0 adv:font-medium adv:wrap-anywhere">{title}</span>
            {meta && <span className={text.meta}>{keepDates(meta)}</span>}
          </p>
          {/* On the line of the name, and under it when there is no room beside it. */}
          {actions && <div className={cx(actionRow, quietEnd, inLine, "adv:justify-end")}>{actions}</div>}
        </div>
        <div className={cx("adv:min-w-0 adv:wrap-anywhere", blocks(children, innerRhythm))}>{datesIn(children)}{busy && <>{" "}<Writing /></>}</div>
      </div>
    </article>
  );
});
