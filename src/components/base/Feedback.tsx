import * as React from "react";
import { cx, text, spinning, actionRow } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { keepDates } from "../../content";
import { useStrings } from "../../provider";
import { Icon } from "./Icon";

/* ---------- Small pieces ---------- */

export interface SkeletonProps extends PartProps {
  /** The outline of what is loading. Default "line". */
  shape?: "line" | "block" | "circle";
  /** Width, as a number of px or a CSS length. A line or block fills its place without it. */
  width?: number | string;
}

/** Loading placeholder in the shape of the content it stands for. */
export function Skeleton({ shape = "line", width, ...rest }: SkeletonProps) {
  const s = { line: "adv:h-4 adv:rounded-(--adv-shape-mark)", block: "adv:h-24 adv:rounded-(--adv-shape-surface)", circle: "adv:size-10 adv:rounded-full" }[shape];
  return <span aria-hidden className={cx("adv:block adv:animate-pulse adv:bg-surface-subtle adv:fc-quiet adv:motion-reduce:animate-none", s, shape !== "circle" && width == null && "adv:w-full")} style={width != null ? { width } : undefined} {...own(rest)} />;
}

export interface SpinnerProps extends PartProps {
  /** Accessible name. Default: the provider's "Loading". */
  label?: string;
  /** Size in px. Default 20. */
  size?: 16 | 20 | 24;
}

/** Busy indicator for work that has no measurable progress. */
export function Spinner({ label, size = 20, ...rest }: SpinnerProps) {
  const t = useStrings();
  return (
    <span role="status" aria-label={label ?? t.loading} className={cx(spinning, "adv:w-fit adv:text-current")} {...own(rest)}>
      <Icon name="progress_activity" size={size} />
    </span>
  );
}

/** Three dots that light up one after the other: a text is still being written. Entry and Message show it with `busy`. */
export function Writing(rest: PartProps) {
  const t = useStrings();
  return (
    <span role="status" aria-label={t.writing} className="adv:inline-flex adv:h-[1lh] adv:items-center adv:gap-1 adv:align-bottom" {...own(rest)}>
      {["", "adv:[animation-delay:200ms]", "adv:[animation-delay:400ms]"].map((delay, i) => <span key={i} aria-hidden className={cx("adv:size-1.5 adv:animate-pulse adv:rounded-full adv:bg-ink adv:fc-mark adv:motion-reduce:animate-none", delay)} />)}
    </span>
  );
}

export interface AnnounceProps extends PartProps {
  /** What is so now, as a short sentence: "Listening". Nothing is read while it is empty. Each new text is read once. */
  children?: string;
}

/** Says a state aloud to a screen reader, and draws nothing: for a change that others see, such as a voice that listens. Keep it on the page, and change its text. */
export function Announce({ children, ...rest }: AnnounceProps) {
  return <span role="status" className="adv:sr-only" {...own(rest)}>{children}</span>;
}

/** A key or shortcut, set in mono on a hairline box. */
export function Kbd({ children, ...rest }: PartProps & { children: string }) {
  return <kbd className="adv:inline-flex adv:h-5 adv:w-fit adv:min-w-5 adv:items-center adv:justify-center adv:rounded-(--adv-shape-mark) adv:border adv:border-hairline adv:bg-surface-subtle adv:px-1 adv:type-label adv:text-ink" {...own(rest)}>{children}</kbd>;
}

export interface EmptyProps extends PartProps {
  /** Material Symbol name shown above the title. */
  icon?: string;
  /** What is missing: "No findings yet". */
  title: string;
  /** Why it is empty, or how to fill it. */
  description?: string;
  /** Usually one Button. */
  actions?: React.ReactNode;
  /** The title's element. "h1" when it is all there is on the page. Default "p". The look does not change. */
  titleAs?: "p" | "h1" | "h2";
}

/** Empty state for lists, tables and search results with nothing to show. */
export function Empty({ icon, title, titleAs: Title = "p", description, actions, ...rest }: EmptyProps) {
  return (
    <div className="adv:flex adv:flex-col adv:items-center adv:gap-2 adv:px-6 adv:py-12 adv:text-center" {...own(rest)}>
      {icon && <span className="adv:mb-2 adv:flex adv:text-ink"><Icon name={icon} size={24} /></span>}
      <Title className="adv:m-0 adv:max-w-full adv:type-headline-xs adv:text-ink">{title}</Title>
      {description && <p className={cx(text.muted, "adv:m-0 adv:max-w-[min(100%,25rem)] adv:type-body-sm")}>{keepDates(description)}</p>}
      {actions && <div className={cx(actionRow, "adv:mt-2 adv:justify-center")}>{actions}</div>}
    </div>
  );
}
