import * as React from "react";
import { cx, text, longWords, keepDates, datesIn, blocks, innerRhythm, actionRow, firstLine, titleLines, own, type PartProps } from "../recipes";
import { useKeepPlace, type ElementRef } from "../hooks";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./Accordion";
import { Icon } from "./Icon";

export interface QuestionProps extends PartProps {
  /** The question, as the person answers it: "Send this to Erik Hansen?". */
  title: string;
  /** What happens then, or why it is asked, in one line. */
  description?: string;
  /** Material Symbols name for what it is about: "mail", "terminal". Default "help". */
  icon?: string;
  /** What it is about, exactly (Facts, a FileDiff, a CodeBlock), or the ways to answer it (a RadioGroup, an Input). */
  children?: React.ReactNode;
  /** The answers: small Buttons, the main one last. A button whose handler returns a promise shows that it is working by itself. */
  actions?: React.ReactNode;
  /** What was answered, and by whom: "Sent by Anna Lindqvist, 10:06". The question then folds to one line, and opens to show what it was about. */
  answer?: string;
  /** The answer was no, or none came in time. */
  declined?: boolean;
}

/** The buttons go when the question is answered. Whoever pressed one is kept at the question. */
function Answers({ place, children }: { place: ElementRef<HTMLElement>; children: React.ReactNode }) {
  const row = React.useRef<HTMLDivElement>(null);
  useKeepPlace(row, () => place.current, true);
  return <div ref={row} className={cx(actionRow, "adv:justify-end")}>{children}</div>;
}

/** Work that waits for a person: a step to approve, or something only they know. Once it is answered, it says what the answer was. */
export function Question({ title, description, icon = "help", children, actions, answer, declined, ...rest }: QuestionProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const about = children != null && children !== false && <div className={cx("adv:min-w-0 adv:type-body-ui", blocks(children, innerRhythm))}>{datesIn(children)}</div>;
  const line = answer !== undefined && (
    <span className={titleLines}>
      <span id={id} className={cx(text.muted, "adv:type-body-sm adv:wrap-anywhere")}>{title}</span>
      <span className="adv:type-body-ui adv:font-medium adv:wrap-anywhere">{keepDates(answer)}</span>
    </span>
  );
  const sign = <span aria-hidden className={firstLine}><Icon name={declined ? "block" : "check"} /></span>;
  return (
    <div ref={root} role="group" aria-labelledby={id} className="adv:w-full adv:min-w-0 adv:rounded-(--adv-shape-surface) adv:border adv:border-edge adv:border-t-(--adv-panel-top) adv:bg-panel adv:p-4 adv:text-ink adv:shadow-(--adv-shadow-panel)" {...own(rest)}>
      <span role="status" className="adv:sr-only">{answer}</span>
      {line ? (
        about
          ? <Collapsible><CollapsibleTrigger variant="row">{sign}{line}</CollapsibleTrigger><CollapsibleContent><div className="adv:pt-4">{about}</div></CollapsibleContent></Collapsible>
          : <div className="adv:flex adv:items-start adv:gap-3">{sign}{line}</div>
      ) : (
        <div className="adv:flex adv:flex-col adv:gap-4">
          <div className="adv:flex adv:items-start adv:gap-3">
            <span aria-hidden className={firstLine}><Icon name={icon} /></span>
            <span className={titleLines}>
              <span id={id} role="status" className={cx(longWords, "adv:type-body-ui adv:font-bold")}>{title}</span>
              {description && <span className={cx(text.muted, "adv:type-body-sm")}>{keepDates(description)}</span>}
            </span>
          </div>
          {about}
          {actions && <Answers place={root}>{actions}</Answers>}
        </div>
      )}
    </div>
  );
}
