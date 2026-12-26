import * as React from "react";
import { cx, text, innerRhythm, listPlain, spinning, workGround, workIcon, workOver, workQuiet, type WorkState } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { blocks, keepDates, datesIn } from "../../content";
import { useMovingRows, useSmoothHeight } from "../../motion";
import { useStrings } from "../../provider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../base/Accordion";
import { Icon } from "../base/Icon";

export interface TimelineProps extends PartProps {
  /** Accessible name, when no heading names the timeline. */
  label?: string;
  /** TimelineItems, in the order they happened or newest first. */
  children: React.ReactNode;
}

/** What happened to one thing over time, on one line from top to bottom. */
export function Timeline({ label, children, ...rest }: TimelineProps) {
  const rows = useMovingRows<HTMLOListElement>();
  return <ol ref={rows} aria-label={label} className={cx(listPlain, "adv:relative adv:w-full adv:[counter-reset:adv-step]")} {...own(rest)}>{children}</ol>;
}

export type TimelineState = WorkState;

export interface TimelineItemProps extends PartProps {
  /** What happened: "Erik Hansen approved the plan". */
  title: string;
  /** When: a time, a date, or an Age. */
  meta?: React.ReactNode;
  /** How far it has come, when the Timeline follows work that is going on. Its sign takes the place of `leading`, and of `icon` until the step is done. */
  state?: TimelineState;
  /** Material Symbols name for what kind of event it is. */
  icon?: string;
  /** In place of an icon: a small Avatar. */
  leading?: React.ReactNode;
  /** What was said or changed, as text or blocks. Always in sight. */
  children?: React.ReactNode;
  /** What most people don't need to see: what went in and what came out, as Facts, a CodeBlock or a FileDiff. The title opens and closes it. */
  details?: React.ReactNode;
  /** Whether the details show from the start. */
  defaultOpen?: boolean;
}

/** One event on a Timeline, or one step of work that is going on. */
export function TimelineItem({ title, meta, state, icon, leading, children, details, defaultOpen, ...rest }: TimelineItemProps) {
  const t = useStrings();
  /* What a step gives comes in under its title without a jump, in whole pixels because a conversation may follow it by scrolling, and its sign comes in when it changes, not when the page opens. */
  const room = useSmoothHeight<HTMLDivElement>({ foot: true });
  const [first] = React.useState(state);
  const [changed, setChanged] = React.useState(false);
  if (state !== first && !changed) setChanged(true);
  const sign = <Icon name={state && !(state === "done" && icon) ? workIcon[state] : icon ?? "circle"} size={16} />;
  const quiet = workQuiet(state);
  /* What is still to come has its number. */
  const ahead = state === "suggested" || state === "waiting";
  /* What a person should not miss, or would wonder about, is also said in words. */
  const word = state && ["asking", "flagged", "skipped", "failed", "stopped"].includes(state) && <span aria-hidden className={cx("adv:type-label", state === "failed" ? "adv:text-status-red-text" : quiet ? text.muted : "adv:text-ink")}>{t.state[state]}</span>;
  const line = <span className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-wrap adv:items-baseline adv:gap-x-2"><span className={cx("adv:min-w-0 adv:font-medium adv:wrap-anywhere", quiet && text.muted)}>{title}{state && <span className="adv:sr-only">, {t.state[state]}</span>}</span>{word}{meta && <span className={cx(text.meta, "adv:min-w-0 adv:wrap-anywhere")}>{keepDates(meta)}</span>}</span>;
  const said = <div ref={room}>{children && <div className={cx("adv:min-w-0 adv:pt-1 adv:wrap-anywhere", text.muted, blocks(children, innerRhythm))}>{datesIn(children)}</div>}</div>;
  return (
    <li aria-current={state === "running" ? "step" : undefined} className="adv:group/event adv:flex adv:[counter-increment:adv-step] adv:gap-3 adv:type-body-sm adv:text-ink" {...own(rest)}>
      <span className="adv:flex adv:max-w-2/5 adv:min-w-0 adv:flex-none adv:flex-col adv:items-center">
        {!state && leading ? <span className="adv:flex adv:min-h-7 adv:items-center adv:gap-1">{leading}</span> : <span key={state} className={cx("adv:grid adv:size-7 adv:flex-none adv:place-items-center adv:rounded-full", state ? workGround[state] : "adv:bg-surface-subtle", changed && "adv:move-in")}>{ahead ? <span aria-hidden className="adv:type-label adv:before:content-[counter(adv-step)]" /> : state === "running" ? <span className={spinning}>{sign}</span> : sign}</span>}
        <span aria-hidden className="adv:relative adv:w-px adv:flex-1 adv:bg-hairline adv:group-last/event:hidden">{state && <span className={cx("adv:absolute adv:inset-0 adv:origin-top adv:bg-status-green adv:transition-transform adv:duration-(--adv-motion-move) adv:ease-(--adv-motion-move-ease) adv:motion-reduce:transition-none", !workOver(state) && "adv:scale-y-0")} />}</span>
      </span>
      <div className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:pt-1 adv:pb-4 adv:group-last/event:pb-0">
        {details
          ? <Collapsible defaultOpen={defaultOpen}><CollapsibleTrigger variant="row">{line}</CollapsibleTrigger>{said}<CollapsibleContent><div className={cx("adv:pt-3 adv:pb-1", innerRhythm)}>{details}</div></CollapsibleContent></Collapsible>
          : <>{line}{said}</>}
      </div>
    </li>
  );
}
