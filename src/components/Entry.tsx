import * as React from "react";
import { cx, text, blocks, innerRhythm, titleLines, keepDates, datesIn, type Locked, own } from "../recipes";
import { useStrings } from "../provider";


/* ---------- Entry ---------- */

export interface EntryProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  /** Who it is from: an Avatar, or an Icon for an event. */
  leading: React.ReactNode;
  /** The person's name, or what happened. */
  title: string;
  /** When: a time or a date. */
  meta?: string;
  /** The entry's own controls, at the end of its first line: a ghost Button or a menu. */
  actions?: React.ReactNode;
  /** The text is still being written: three dots follow it, or stand alone until there is some. */
  busy?: boolean;
  /** What they wrote. Text, or blocks, which are spaced as in a Section. */
  children?: React.ReactNode;
}

/** Three dots that light up one after the other, at the end of a text that is still being written. */
function Writing() {
  const t = useStrings();
  return (
    <span role="status" aria-label={t.writing} className="adv:inline-flex adv:h-[1lh] adv:items-center adv:gap-1 adv:align-bottom">
      {["", "adv:[animation-delay:200ms]", "adv:[animation-delay:400ms]"].map((delay, i) => <span key={i} aria-hidden className={cx("adv:size-1.5 adv:animate-pulse adv:rounded-full adv:bg-ink adv:fc-mark adv:motion-reduce:animate-none", delay)} />)}
    </span>
  );
}

/** A person beside what they wrote: a comment, a note, a step in a log. The text keeps clear of the picture at every width. */
export const Entry = React.forwardRef<HTMLElement, EntryProps>(function Entry({ leading, title, meta, actions, busy, children, ...rest }, ref) {
  const id = React.useId();
  return (
    <article ref={ref} aria-busy={busy || undefined} aria-labelledby={id} className="adv:flex adv:w-full adv:min-w-0 adv:items-start adv:gap-4 adv:type-body-ui adv:text-ink" {...own(rest)}>
      {leading}
      <div className={titleLines}>
        <div className="adv:flex adv:items-start adv:justify-between adv:gap-3">
          <p className="adv:m-0 adv:flex adv:min-w-0 adv:flex-wrap adv:items-baseline adv:gap-x-3">
            <span id={id} className="adv:min-w-0 adv:font-medium adv:wrap-anywhere">{title}</span>
            {meta && <span className={text.meta}>{keepDates(meta)}</span>}
          </p>
          {/* Centred on the first line without making it taller. */}
          {actions && <div className="adv:-my-1.5 adv:flex adv:flex-none adv:items-center adv:gap-2 adv:pointer-coarse:-my-3">{actions}</div>}
        </div>
        <div className={cx("adv:min-w-0 adv:wrap-anywhere", blocks(children, innerRhythm))}>{datesIn(children)}{busy && <>{" "}<Writing /></>}</div>
      </div>
    </article>
  );
});
