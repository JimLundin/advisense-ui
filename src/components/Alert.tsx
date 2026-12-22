import * as React from "react";
import { cx, ground, type Locked, own } from "../recipes";
import { useStrings } from "../provider";
import { StatusDot, type StatusLevel } from "./Tag";
import { Button } from "./Button";

export type AlertTone = "info" | "success" | "warning" | "error";
const look: Record<AlertTone, { ground: string; dot: StatusLevel }> = {
  info: { ground: ground.blue, dot: "info" },
  success: { ground: ground.green, dot: "low" },
  warning: { ground: ground.subtle, dot: "medium" },
  error: { ground: "adv:bg-surface adv:text-ink adv:shadow-[inset_0_0_0_1px_var(--adv-status-red)]", dot: "high" },
};

export interface AlertProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  tone?: AlertTone;
  title: string;
  children?: React.ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** One optional action, rendered as a small secondary button. */
  action?: { label: string; onClick: () => void };
}

/** Inline message with a status dot. Errors and warnings use role="alert"; info and success are polite. */
export function Alert({ tone = "info", title, children, onDismiss, action, ...rest }: AlertProps) {
  const t = useStrings();
  const l = look[tone];
  return (
    <div role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cx("adv:grid adv:grid-cols-[auto_1fr_auto] adv:items-start adv:gap-x-3 adv:gap-y-1 adv:px-4 adv:py-3.5", l.ground)} {...own(rest)}>
      <span className="adv:row-span-2 adv:mt-1.5"><StatusDot level={l.dot} /></span>
      <p className="adv:m-0 adv:type-body-ui adv:font-bold">{title}</p>
      {onDismiss ? (
        <span className="adv:-my-1.5 adv:pointer-coarse:-my-3.5"><Button variant="ghost" size="sm" icon="close" aria-label={t.dismiss} onClick={onDismiss} /></span>
      ) : <span />}
      {(children || action) && (
        <div className="adv:col-start-2 adv:flex adv:flex-col adv:items-start adv:gap-3 adv:type-body-sm">
          {children}
          {action && <Button variant="secondary" size="sm" onClick={action.onClick}>{action.label}</Button>}
        </div>
      )}
    </div>
  );
}
