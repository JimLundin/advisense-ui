import * as React from "react";
import { cx, longWords, firstLine, actionRow, quietEnd, inLine } from "../../recipes";
import { own, type Locked } from "../../lock";
import { blocks, datesIn } from "../../content";
import { useKeepPlace } from "../../focus";
import { useStrings } from "../../provider";
import { Icon } from "../base/Icon";
import { Button } from "../base/Button";

export type AlertTone = "info" | "success" | "warning" | "error";
const look: Record<AlertTone, { bar: string; icon: string }> = {
  info: { bar: "adv:[--adv-tone:var(--adv-status-blue)]", icon: "info" },
  success: { bar: "adv:[--adv-tone:var(--adv-status-green)]", icon: "check_circle" },
  warning: { bar: "adv:[--adv-tone:var(--adv-status-yellow)]", icon: "warning" },
  error: { bar: "adv:[--adv-tone:var(--adv-status-red)]", icon: "error" },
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
    <div ref={root} data-adv-room="" role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cx("adv:flex adv:items-start adv:gap-3 adv:border adv:type-body-ui adv:border-alert-line adv:border-l-(length:--adv-tone-bar) adv:border-l-[color-mix(in_srgb,var(--adv-tone)_var(--adv-tone-line),var(--adv-alert-line))] adv:bg-[color-mix(in_srgb,var(--adv-tone)_var(--adv-tone-tint),var(--adv-panel))] adv:rounded-(--adv-shape-surface) adv:px-4 adv:py-3.5 adv:text-ink", l.bar)} {...own(rest)}>
      <div className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-wrap adv:pl-8 adv:items-center adv:gap-x-6 adv:gap-y-3">
        {/* The icon hangs beside the title, so that it stays on its line when tall actions set the text lower. */}
        <div className="adv:relative adv:flex adv:min-w-0 adv:flex-[1_1_240px] adv:flex-col adv:gap-1">
          <span className={cx(firstLine, "adv:absolute adv:-left-8")}><Icon name={l.icon} /></span>
          <p className={cx(longWords, "adv:m-0 adv:type-body-ui adv:font-bold")}>{title}</p>
          {children && <div className={cx("adv:type-body-sm", blocks(children, "adv:flex adv:flex-col adv:gap-2 adv:pt-1"))}>{datesIn(children)}</div>}
        </div>
        {actions && <div className={cx(actionRow, inLine, !onDismiss && quietEnd)}>{actions}</div>}
      </div>
      {onDismiss && <span className={cx("adv:flex", quietEnd, inLine)}><Button variant="ghost" size="sm" icon="close" aria-label={t.dismiss} onClick={onDismiss} /></span>}
    </div>
  );
}
