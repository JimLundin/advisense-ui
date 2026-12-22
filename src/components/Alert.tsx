import * as React from "react";
import { cx, longWords, datesIn, type Locked, own } from "../recipes";
import { useKeepPlace } from "../hooks";
import { useStrings } from "../provider";
import { Icon } from "./Icon";
import { Button } from "./Button";

export type AlertTone = "info" | "success" | "warning" | "error";
const look: Record<AlertTone, { bar: string; icon: string }> = {
  info: { bar: "adv:border-l-status-blue", icon: "info" },
  success: { bar: "adv:border-l-status-green", icon: "check_circle" },
  warning: { bar: "adv:border-l-status-yellow", icon: "warning" },
  error: { bar: "adv:border-l-status-red", icon: "error" },
};

export interface AlertProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** What kind of message it is; sets the bar and the icon. Default "info". */
  tone?: AlertTone;
  /** What happened, in a few words. */
  title: string;
  children?: React.ReactNode;
  /** Shows a close button. */
  onDismiss?: () => void;
  /** What can be done about it: one small secondary Button, or a Link. */
  actions?: React.ReactNode;
}

/** Inline message with an icon and a bar in the status colour. Errors and warnings use role="alert"; info and success are polite. */
export function Alert({ tone = "info", title, children, onDismiss, actions, ...rest }: AlertProps) {
  const t = useStrings();
  const l = look[tone];
  const root = React.useRef<HTMLDivElement>(null);
  useKeepPlace(root, () => root.current?.parentElement);
  return (
    <div ref={root} role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cx("adv:flex adv:items-start adv:gap-3 adv:border adv:border-l-8 adv:border-control-border adv:bg-surface adv:px-4 adv:py-3.5 adv:text-ink", l.bar)} {...own(rest)}>
      <span className="adv:flex adv:h-[calc(var(--adv-space-half)*5.5*var(--adv-text-scale))] adv:flex-none adv:items-center"><Icon name={l.icon} /></span>
      <div className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-wrap adv:items-center adv:gap-x-6 adv:gap-y-3">
        <div className="adv:flex adv:min-w-0 adv:flex-[1_1_240px] adv:flex-col adv:gap-1">
          <p className={cx(longWords, "adv:m-0 adv:type-body-ui adv:font-bold")}>{title}</p>
          {children && <div className="adv:type-body-sm">{datesIn(children)}</div>}
        </div>
        {actions && <div className="adv:flex adv:max-w-full adv:flex-wrap adv:items-center adv:gap-2">{actions}</div>}
      </div>
      {onDismiss && <span className="adv:-my-1.5 adv:pointer-coarse:-my-3.5"><Button variant="ghost" size="sm" icon="close" aria-label={t.dismiss} onClick={onDismiss} /></span>}
    </div>
  );
}
