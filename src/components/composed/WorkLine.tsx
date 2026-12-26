/** The line that says what is being done, how far it has come and for how long. Not exported: an Activity is one, and a Plan has one over its steps. */
import * as React from "react";
import { cx, text, innerRhythm, firstLine, titleLines, actionRow, quietEnd, inLine, spinning, workGround, workIcon, workInk, type WorkState } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { blocks, keepDates } from "../../content";
import { clock } from "../../format";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../base/Accordion";
import { Icon } from "../base/Icon";

export interface WorkLineProps extends PartProps {
  label: string;
  /** What a screen reader hears when it changes. */
  said: string;
  description?: string;
  state?: WorkState;
  /** In place of the tick when it is done. */
  icon?: string;
  /** In place of the sign of any state: what turns is somewhere else. */
  sign?: string;
  /** It stands over a Timeline: its sign and words over the signs and words of the steps. */
  overSteps?: boolean;
  since?: Date;
  seconds?: number;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** The time since a moment. On its own, so that only these figures are drawn again each second. */
function Elapsed({ since }: { since: number }) {
  const read = () => Math.max(0, Math.floor((Date.now() - since) / 1000));
  const [, tick] = React.useReducer((n: number) => n + 1, 0);
  React.useEffect(() => { const timer = setInterval(tick, 1000); return () => clearInterval(timer); }, []);
  return <span suppressHydrationWarning>{clock(read())}</span>;
}

export function WorkLine({ label, said, description, state = "running", icon, sign: instead, overSteps, since, seconds, actions, children, defaultOpen, open, onOpenChange, ...rest }: WorkLineProps) {
  const running = state === "running";
  const quiet = state !== "suggested" && state !== "running" && state !== "asking" && state !== "flagged" && state !== "failed";
  const inside = children != null && children !== false;
  /* Yellow can only be a ground. */
  const grounded = overSteps && (state === "flagged" || state === "asking");
  const sign = <Icon size={grounded ? 16 : undefined} name={instead ?? (state === "done" && icon ? icon : workIcon[state])} />;
  const time = running && since ? <Elapsed since={since.getTime()} /> : seconds !== undefined && clock(Math.round(seconds));
  const line = (
    <>
      <span aria-hidden className={cx(firstLine, overSteps && "adv:w-7 adv:justify-center", workInk[state])}>{grounded ? <span className={cx("adv:grid adv:size-6 adv:place-items-center adv:rounded-full", workGround[state])}>{sign}</span> : running && !instead ? <span className={spinning}>{sign}</span> : sign}</span>
      <span className={titleLines}>
        <span role={inside ? undefined : "status"} className={cx("adv:wrap-anywhere", quiet && text.muted)}>{label}</span>
        {description && <span className={cx(text.muted, "adv:type-body-sm adv:wrap-anywhere")}>{keepDates(description)}</span>}
      </span>
      {time && <span className={cx(firstLine, text.meta, "adv:tabular-nums adv:whitespace-nowrap")}>{time}</span>}
    </>
  );
  const row = "adv:flex adv:w-full adv:min-w-0 adv:flex-wrap adv:items-center adv:justify-end adv:gap-x-3 adv:gap-y-1 adv:type-body-ui adv:text-ink";
  const end = actions && <span className={cx(actionRow, quietEnd, inLine, "adv:justify-end")}>{actions}</span>;
  if (!inside) return <div className={row} {...own(rest)}><span className="adv:flex adv:min-w-0 adv:flex-[1_1_12rem] adv:items-start adv:gap-3">{line}</span>{end}</div>;
  return (
    <div className="adv:w-full adv:min-w-0" {...own(rest)}>
      {/* What stands in a button is not announced when it changes, so it is said beside it. */}
      <span role="status" className="adv:sr-only">{said}</span>
      <Collapsible defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
        <div className={row}><div className="adv:min-w-0 adv:flex-[1_1_12rem]"><CollapsibleTrigger variant="row">{line}</CollapsibleTrigger></div>{end}</div>
        <CollapsibleContent><div className={cx("adv:pt-4 adv:type-body-ui adv:text-ink", blocks(children, innerRhythm))}>{children}</div></CollapsibleContent>
      </Collapsible>
    </div>
  );
}
