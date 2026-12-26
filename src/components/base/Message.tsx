import * as React from "react";
import { cx, text, ground, innerRhythm, actionRow, quietStart, quietEnd } from "../../recipes";
import { own, type Locked } from "../../lock";
import { blocks, datesIn, keepDates } from "../../content";
import { useStrings } from "../../provider";
import { Writing } from "./Feedback";

export interface MessageProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  /** Who says it: "Assistant", "Anna Lindqvist". Read by screen readers; on screen the side and the shape say it. */
  title: string;
  /** Written by the person who reads: a filled box at the end side. */
  own?: boolean;
  /** When: a time, a date, or an Age. Under the message, in quiet text. */
  meta?: React.ReactNode;
  /** What can be done with it, under it: a CopyButton, small ghost Buttons. */
  actions?: React.ReactNode;
  /** What was sent along: Attachments. They stand above the words. */
  attachments?: React.ReactNode;
  /** It is still being written: three dots stand at its end. When it is whole, that is announced. */
  busy?: boolean;
  /** What is said. Text, or blocks: an Activity, a Markdown, a Question, a List. */
  children?: React.ReactNode;
}

/** Tells a screen reader that a message it heard begin is now whole. */
function Whole({ busy }: { busy: boolean }) {
  const t = useStrings();
  const [began, setBegan] = React.useState(busy);
  if (busy && !began) setBegan(true);
  return <span role="status" className="adv:sr-only">{began && !busy && t.written}</span>;
}

/**
 * One turn in a conversation between two: the one who reads and the one who answers, a person or an assistant. Their own
 * words stand in a box at the end side. The answer has the whole width and no box, so that tables, steps and questions fit in it.
 */
export const Message = React.forwardRef<HTMLElement, MessageProps>(function Message({ title, own: mine, meta, actions, attachments, busy = false, children, ...rest }, ref) {
  const id = React.useId();
  /* Line breaks that someone typed are theirs to keep. */
  const typed = typeof children === "string";
  /* What is own is as wide as its words. A part that follows the width of its place has none to give, so with one inside it takes what there is. */
  const said = children != null && children !== false && children !== "";
  return (
    <article ref={ref} aria-labelledby={id} aria-busy={busy || undefined} className={cx("adv:flex adv:w-full adv:min-w-0 adv:flex-col adv:gap-2 adv:type-body-ui adv:text-ink", mine && "adv:items-end")} {...own(rest)}>
      <span id={id} className="adv:sr-only">{title}</span>
      {attachments && <div className={cx(actionRow, mine && "adv:justify-end")}>{attachments}</div>}
      {said && <div className={cx("adv:min-w-0 adv:wrap-anywhere", typed && "adv:whitespace-pre-wrap", blocks(children, innerRhythm),
        mine ? cx(ground.subtle, "adv:has-[[class*='@container']]:w-full adv:has-[>[class*='adv:w-full']]:w-full adv:max-w-[min(85%,36rem)] adv:rounded-(--adv-shape-surface) adv:px-4 adv:py-2.5") : cx("adv:w-full", typed && "adv:max-w-180"))}>{datesIn(children)}</div>}
      {busy && <Writing />}
      <Whole busy={busy} />
      {(meta || actions) && !busy && (
        <div className={cx(actionRow, mine ? cx(quietEnd, "adv:justify-end") : quietStart)}>{actions}{meta && <span className={cx(text.meta, "adv:min-w-0 adv:wrap-anywhere")}>{keepDates(meta)}</span>}</div>
      )}
    </article>
  );
});
