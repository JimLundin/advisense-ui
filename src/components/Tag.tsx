import * as React from "react";
import { cx, ground, ownWidth, tagShape, tagText, tagRemove, text, type Locked, own, type PartProps } from "../recipes";
import { useStrings } from "../provider";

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
    <span ref={ref} className={cx(tagShape, ownWidth, tones[tone])} {...own(rest)}>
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

export type StatusLevel = "high" | "medium" | "low" | "info" | "none";
const dot: Record<StatusLevel, string> = {
  high: "adv:bg-status-red",
  medium: "adv:bg-status-yellow",
  low: "adv:bg-status-green",
  info: "adv:bg-status-blue",
  none: "adv:bg-warm-grey",
};

export interface StatusProps extends Locked<React.HTMLAttributes<HTMLSpanElement>> {
  /** How serious it is; sets the colour of the dot. */
  level: StatusLevel;
  /** Label beside the dot. Defaults to the level's name; colour alone never carries the meaning. */
  children?: string;
  /** Pill ground, for busy tables and cards. */
  pill?: boolean;
}

/** Risk and status indicator from the status reporting palette: a coloured dot plus a mono label. */
export const Status = React.forwardRef<HTMLSpanElement, StatusProps>(function Status({ level, pill: asPill, children, ...rest }, ref) {
  const t = useStrings();
  return (
    <span ref={ref} className={cx(ownWidth, "adv:inline-flex adv:items-center adv:gap-2 adv:text-ink", text.fieldLabel, asPill && cx(tagShape, ground.subtle, "adv:pl-2.5"))} {...own(rest)}>
      <StatusDot level={level} />
      {children ?? t.status[level]}
    </span>
  );
});

export interface StatusDotProps extends PartProps {
  /** How serious it is. */
  level: StatusLevel;
}

/** The status dot alone, for alerts and dense views. Decorative: pair it with text. */
export function StatusDot({ level, ...rest }: StatusDotProps) {
  return <span aria-hidden className={cx("adv:block adv:size-2.5 adv:flex-none adv:rounded-full adv:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.25)] adv:fc-mark", dot[level])} {...own(rest)} />;
}
