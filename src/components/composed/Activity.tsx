import * as React from "react";
import { cx, text, innerRhythm, firstLine, titleLines, actionRow, quietEnd, inLine, spinning, workIcon, type WorkState } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { blocks, keepDates } from "../../content";
import { clock } from "../../format";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../base/Accordion";
import { Icon } from "../base/Icon";

export interface ActivityProps extends PartProps {
  /** What is being done now: "Reading 14 documents". When it is over, what was done: "Read 14 documents". Announced to screen readers when it changes. */
  label: string;
  /** What exactly, in quiet text: the file, the search, the command. May change often; it is not announced. */
  description?: string;
  /** How far it has come. Default "running". */
  state?: WorkState;
  /** Material Symbols name for the kind of work, once it is done. Without it, a tick. */
  icon?: string;
  /** When the work began. Shows how long it has taken, counting every second. */
  since?: Date;
  /** How many seconds it took, once it is over. In place of `since`. */
  seconds?: number;
  /** What a person can do about it: a small Button that stops it. */
  actions?: React.ReactNode;
  /** What it consists of: a Timeline of its steps, or a Text. The line then opens and closes it. */
  children?: React.ReactNode;
  /** Whether what it consists of shows from the start. */
  defaultOpen?: boolean;
}

/** The time since a moment. On its own, so that only these figures are drawn again each second. */
function Elapsed({ since }: { since: number }) {
  const read = () => Math.max(0, Math.floor((Date.now() - since) / 1000));
  const [, tick] = React.useReducer((n: number) => n + 1, 0);
  React.useEffect(() => { const timer = setInterval(tick, 1000); return () => clearInterval(timer); }, []);
  return <span suppressHydrationWarning>{clock(read())}</span>;
}

/**
 * One piece of work: what is being done, for how long, and a way to stop it. It can't say how far it has come; Progress does
 * that. When the work is over it can stay, as one quiet line about what was done, with the steps inside.
 */
export function Activity({ label, description, state = "running", icon, since, seconds, actions, children, defaultOpen, ...rest }: ActivityProps) {
  const running = state === "running";
  const quiet = state !== "running" && state !== "asking" && state !== "failed";
  const inside = children != null && children !== false;
  const sign = <Icon name={state === "done" && icon ? icon : workIcon[state]} />;
  const time = running && since ? <Elapsed since={since.getTime()} /> : seconds !== undefined && clock(Math.round(seconds));
  const line = (
    <>
      <span aria-hidden className={cx(firstLine, quiet && text.muted, state === "failed" && "adv:text-status-red-text")}>{running ? <span className={spinning}>{sign}</span> : sign}</span>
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
      <span role="status" className="adv:sr-only">{label}</span>
      <Collapsible defaultOpen={defaultOpen}>
        <div className={row}><div className="adv:min-w-0 adv:flex-[1_1_12rem]"><CollapsibleTrigger variant="row">{line}</CollapsibleTrigger></div>{end}</div>
        <CollapsibleContent><div className={cx("adv:pt-4 adv:type-body-ui adv:text-ink", blocks(children, innerRhythm))}>{children}</div></CollapsibleContent>
      </Collapsible>
    </div>
  );
}
