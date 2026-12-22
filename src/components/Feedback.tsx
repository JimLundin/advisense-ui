import * as React from "react";
import { cx, text } from "../recipes";
import { useStrings } from "../provider";
import { Icon } from "./Icon";

/* ---------- Small pieces ---------- */

/** Loading placeholder in the shape of the content it stands for. */
export function Skeleton({ shape = "line", width }: { shape?: "line" | "block" | "circle"; width?: number | string }) {
  const s = { line: "adv:h-4", block: "adv:h-24", circle: "adv:size-10 adv:rounded-full" }[shape];
  return <span aria-hidden className={cx("adv:block adv:animate-pulse adv:bg-surface-subtle adv:motion-reduce:animate-none", s)} style={width != null ? { width } : undefined} />;
}

/** Busy indicator for work that has no measurable progress. */
export function Spinner({ label, size = 20 }: { label?: string; size?: 16 | 20 | 24 }) {
  const t = useStrings();
  return (
    <span role="status" aria-label={label ?? t.loading} className="adv:inline-flex adv:animate-spin adv:text-current adv:motion-reduce:animate-none">
      <Icon name="progress_activity" size={size} />
    </span>
  );
}

/** A key or shortcut, set in mono on a hairline box. */
export function Kbd({ children }: { children: string }) {
  return <kbd className="adv:inline-flex adv:h-5 adv:min-w-5 adv:items-center adv:justify-center adv:border adv:border-hairline adv:bg-surface-subtle adv:px-1 adv:type-label adv:text-ink">{children}</kbd>;
}

export interface EmptyProps {
  /** Material Symbol name shown above the title. */
  icon?: string;
  title: string;
  description?: string;
  /** Usually one Button. */
  action?: React.ReactNode;
}

/** Empty state for lists, tables and search results with nothing to show. */
export function Empty({ icon, title, description, action }: EmptyProps) {
  return (
    <div className="adv:flex adv:flex-col adv:items-center adv:gap-3 adv:border adv:border-dashed adv:border-hairline adv:px-6 adv:py-12 adv:text-center">
      {icon && <span className="adv:grid adv:size-12 adv:place-items-center adv:rounded-full adv:bg-surface-subtle adv:text-ink"><Icon name={icon} size={24} /></span>}
      <p className="adv:m-0 adv:type-headline-xs adv:text-ink">{title}</p>
      {description && <p className={cx(text.muted, "adv:m-0 adv:max-w-100 adv:type-body-sm")}>{description}</p>}
      {action && <div className="adv:mt-2">{action}</div>}
    </div>
  );
}
