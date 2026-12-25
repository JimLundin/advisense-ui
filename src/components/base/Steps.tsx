import * as React from "react";
import { cx, text, focusRing, motion, touchTarget } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { useStrings } from "../../provider";
import { Icon } from "./Icon";

export interface StepsProps extends PartProps {
  /** What the steps lead to: "New engagement". Read by screen readers. */
  label: string;
  /** The steps in their order. */
  items: { label: string }[];
  /** The step that is open now, from 1. */
  step: number;
  /** Called with a step that is already done when a person goes back to it. Without it, the steps only show where one is. */
  onStepChange?: (step: number) => void;
}

/** Where one is in a task of several pages. In a narrow place the names give way to one line: the step's name and "2 of 4". */
export function Steps({ label, items, step, onStepChange, ...rest }: StepsProps) {
  const t = useStrings();
  return (
    <nav aria-label={label} className="adv:@container adv:w-full adv:text-ink" {...own(rest)}>
      <p aria-hidden className="adv:m-0 adv:mb-2 adv:flex adv:items-baseline adv:justify-between adv:gap-3 adv:@wide:hidden">
        <span className={cx(text.action, "adv:min-w-0")}>{items[step - 1]?.label}</span><span className={cx(text.meta, "adv:flex-none")}>{t.pageOf(step, items.length)}</span>
      </p>
      <ol className="adv:m-0 adv:flex adv:list-none adv:gap-2 adv:p-0 adv:@wide:gap-4">
        {items.map((it, i) => {
          const n = i + 1, done = n < step, now = n === step;
          const body = (
            <span className="adv:flex adv:flex-col adv:gap-2">
              <span className={cx("adv:h-1 adv:w-full adv:rounded-pill adv:fc-mark", done || now ? "adv:bg-chosen" : "adv:bg-surface-subtle")} />
              <span className={cx("adv:hidden adv:items-center adv:gap-1.5 adv:type-label adv:@wide:flex", now ? "adv:text-ink" : text.muted)}>
                {done && <Icon name="check" size={16} />}<span className="adv:min-w-0">{it.label}</span>
              </span>
            </span>
          );
          return (
            <li key={i} aria-current={now ? "step" : undefined} className="adv:min-w-0 adv:flex-1">
              {done && onStepChange
                ? <button type="button" aria-label={it.label} onClick={() => onStepChange(n)} className={cx(focusRing, motion, touchTarget, "adv:block adv:w-full adv:cursor-pointer adv:bg-transparent adv:text-left")}>{body}</button>
                : <>{body}<span className="adv:sr-only adv:@wide:hidden">{it.label}</span></>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
