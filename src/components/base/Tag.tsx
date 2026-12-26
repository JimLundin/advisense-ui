import * as React from "react";
import { cx, ground, ownWidth, tagShape, tagText, tagRemove, text, type WorkState } from "../../recipes";
import { own, type Locked, type PartProps } from "../../lock";
import { useStrings } from "../../provider";

export type TagTone = "neutral" | "green" | "blue";
const tones: Record<TagTone, string> = { neutral: ground.subtle, green: ground.green, blue: ground.blue };

export interface TagProps extends Locked<React.HTMLAttributes<HTMLSpanElement>> {
  /** neutral (default) for topics; green or blue to match the accent of the surrounding layout. */
  tone?: TagTone;
  /** Shows a remove button; called when it is pressed. */
  onRemove?: () => void;
  children: string;
}

/** Small pill for topics and practices ("Compliance", "Risk management"). */
export const Tag = React.forwardRef<HTMLSpanElement, TagProps>(function Tag({ tone = "neutral", onRemove, children, ...rest }, ref) {
  const t = useStrings();
  return (
    <span ref={ref} data-adv-small="" className={cx(tagShape, ownWidth, tones[tone])} {...own(rest)}>
      <span className={tagText}>{children}</span>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={t.remove(children)}
          className={tagRemove}>
          <span aria-hidden>×</span>
        </button>
      )}
    </span>
  );
});

export type StatusLevel = "critical" | "high" | "medium" | "low" | "info" | "none";
/** Critical is a diamond, so that it also differs from the others where colours don't: in high contrast and in grey print. */
const dot: Record<StatusLevel, string> = {
  critical: "adv:rotate-45 adv:rounded-[1px] adv:bg-status-ink",
  high: "adv:rounded-full adv:bg-status-red",
  medium: "adv:rounded-full adv:bg-status-yellow",
  low: "adv:rounded-full adv:bg-status-green",
  info: "adv:rounded-full adv:bg-status-blue",
  none: "adv:rounded-full adv:bg-warm-grey",
};

export interface StatusProps extends Locked<React.HTMLAttributes<HTMLSpanElement>> {
  /** How serious it is; sets the colour of the dot. Critical is above high, and has a diamond. */
  level: StatusLevel;
  /** Label beside the dot. Defaults to the level's name; colour alone never carries the meaning. */
  children?: string;
  /** Pill ground, for crowded tables and cards. */
  pill?: boolean;
  /** Something is being done right now: a ring spreads from the dot. Say what in the label: "Running". */
  busy?: boolean;
}

/** Risk and status indicator from the status reporting palette: a coloured dot plus a mono label. */
export const Status = React.forwardRef<HTMLSpanElement, StatusProps>(function Status({ level, pill: asPill, busy, children, ...rest }, ref) {
  const t = useStrings();
  return (
    <span ref={ref} data-adv-small="" className={cx(ownWidth, "adv:inline-flex adv:items-center adv:gap-2 adv:text-ink", text.fieldLabel, asPill && cx(tagShape, ground.subtle, "adv:pl-2.5"))} {...own(rest)}>
      <StatusDot level={level} busy={busy} />
      <span className={asPill ? tagText : "adv:min-w-0"}>{children ?? t.status[level]}</span>
    </span>
  );
});

const workLevel: Record<WorkState, StatusLevel> = { suggested: "none", waiting: "none", asking: "medium", running: "info", done: "low", flagged: "medium", skipped: "none", failed: "high", stopped: "none" };
export interface WorkStatusProps extends Omit<StatusProps, "level" | "busy" | "children"> {
  /** Where the work stands: it is only suggested, waits for its turn, needs an answer from a person, is being done, is done, is done with something to look at, was skipped, failed, or was stopped. Sets the colour. */
  state: WorkState;
  /** What exactly, in a word or two: "Approve", "Choose a way", "Merging". Default: the state's own name. */
  children?: string;
}

/** The state of a piece of work, with the same colours and words in every list and on every page. */
export const WorkStatus = React.forwardRef<HTMLSpanElement, WorkStatusProps>(function WorkStatus({ state, children, ...rest }, ref) {
  const t = useStrings();
  return <Status ref={ref} level={workLevel[state]} busy={state === "running"} {...own(rest)}>{children ?? t.state[state]}</Status>;
});

/** A ring in the colour of the dot that grows and fades. Still under reduced motion, where the label says it alone. */
const spreading = "adv:relative adv:after:absolute adv:after:inset-0 adv:after:animate-ping adv:after:rounded-[inherit] adv:after:bg-inherit adv:after:content-[''] adv:motion-reduce:after:hidden";

export interface StatusDotProps extends PartProps {
  /** How serious it is. */
  level: StatusLevel;
  /** Something is being done right now: a ring spreads from the dot. */
  busy?: boolean;
}

/** The status dot alone, for alerts and dense views. Decorative: pair it with text. */
export function StatusDot({ level, busy, ...rest }: StatusDotProps) {
  return <span aria-hidden className={cx("adv:block adv:size-2.5 adv:flex-none adv:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.25)] adv:fc-mark", dot[level], busy && spreading)} {...own(rest)} />;
}
