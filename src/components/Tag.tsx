import * as React from "react";
import { cx, focusRing, pill, selected, ground, text, type Locked } from "../recipes";

export type TagTone = "neutral" | "green" | "blue";
const tones: Record<TagTone, string> = { neutral: ground.subtle, green: ground.green, blue: ground.blue };
const tagShape = cx(pill, text.fieldLabel, "adv:h-6.5 adv:gap-1 adv:px-3");

export interface TagProps extends Locked<React.HTMLAttributes<HTMLSpanElement>> {
  /** neutral (default) for topics; green or blue to match the accent of the surrounding layout. */
  tone?: TagTone;
  /** Shows a remove button; called when it is pressed. */
  onRemove?: () => void;
  children: string;
}

/** Small pill for topics and practices ("Compliance", "Risk management"). */
export function Tag({ tone = "neutral", onRemove, children, ...rest }: TagProps) {
  return (
    <span className={cx(tagShape, tones[tone])} {...rest}>
      {children}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${children}`}
          className={cx("adv:-mr-1 adv:grid adv:size-4 adv:cursor-pointer adv:place-items-center adv:rounded-full adv:bg-transparent adv:text-current adv:hover:bg-ink adv:hover:text-surface", focusRing)}>
          <span aria-hidden>×</span>
        </button>
      )}
    </span>
  );
}

export interface FilterChipProps extends Locked<React.ButtonHTMLAttributes<HTMLButtonElement>> {
  selected: boolean;
  children: string;
}

/** A tag that toggles a filter. Selected = black. Same shape as Tag. */
export function FilterChip({ selected: on, children, ...rest }: FilterChipProps) {
  return (
    <button type="button" aria-pressed={on} className={cx(tagShape, focusRing, "adv:cursor-pointer adv:border adv:border-control-border", on ? cx(selected, "adv:border-ink") : "adv:bg-transparent adv:text-ink adv:hover:border-ink")} {...rest}>
      {children}
    </button>
  );
}

export type StatusLevel = "high" | "medium" | "low" | "info" | "none";
const dot: Record<StatusLevel, string> = {
  high: "adv:bg-status-red",
  medium: "adv:bg-status-yellow",
  low: "adv:bg-status-green",
  info: "adv:bg-status-blue",
  none: "adv:bg-warm-grey",
};
const defaultLabel: Record<StatusLevel, string> = { high: "High risk", medium: "Medium risk", low: "Low risk", info: "In progress", none: "Not assessed" };

export interface StatusProps extends Locked<React.HTMLAttributes<HTMLSpanElement>> {
  level: StatusLevel;
  /** Label beside the dot. Defaults to the level's name; colour alone never carries the meaning. */
  children?: string;
  /** Pill ground, for busy tables and cards. */
  pill?: boolean;
}

/** Risk and status indicator from the status reporting palette: a coloured dot plus a mono label. */
export function Status({ level, pill: asPill, children, ...rest }: StatusProps) {
  return (
    <span className={cx("adv:inline-flex adv:items-center adv:gap-2 adv:text-ink", text.fieldLabel, asPill && cx(tagShape, ground.subtle, "adv:pl-2.5"))} {...rest}>
      <StatusDot level={level} />
      {children ?? defaultLabel[level]}
    </span>
  );
}

/** The status dot alone, for alerts and dense views. Decorative: pair it with text. */
export function StatusDot({ level }: { level: StatusLevel }) {
  return <span aria-hidden className={cx("adv:block adv:size-2.5 adv:flex-none adv:rounded-full adv:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.25)]", dot[level])} />;
}

export interface AvatarProps extends Locked<React.HTMLAttributes<HTMLSpanElement>> {
  name: string;
  /** Portrait URL. Shown in black and white. */
  src?: string;
  size?: "sm" | "md" | "lg";
}
const avatarSize = { sm: "adv:size-7", md: "adv:size-10", lg: "adv:size-16" } as const;

/** Round portrait for experts and authors; initials on light-blue when there is no photo. */
export function Avatar({ name, src, size = "md", ...rest }: AvatarProps) {
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span role="img" aria-label={name} className={cx("adv:inline-grid adv:flex-none adv:place-items-center adv:overflow-hidden adv:rounded-full", ground.blue, text.fieldLabel, avatarSize[size])} {...rest}>
      {src ? <img src={src} alt="" className="adv:size-full adv:object-cover adv:grayscale" /> : initials}
    </span>
  );
}

export interface TooltipProps { label: string; children: React.ReactElement }

/** Short mono hint above its trigger on hover and keyboard focus. Never the only place information lives. */
export function Tooltip({ label, children }: TooltipProps) {
  const id = React.useId();
  return (
    <span className="adv:group adv:relative adv:inline-flex">
      {React.cloneElement(children, { "aria-describedby": id })}
      <span id={id} role="tooltip" className={cx(selected, text.fieldLabel,
        "adv:pointer-events-none adv:absolute adv:bottom-[calc(100%+8px)] adv:left-1/2 adv:z-10 adv:-translate-x-1/2 adv:whitespace-nowrap adv:px-2.5 adv:py-1.5 adv:opacity-0 adv:transition-opacity adv:group-hover:opacity-100 adv:group-focus-within:opacity-100 adv:motion-reduce:transition-none")}>
        {label}
      </span>
    </span>
  );
}
