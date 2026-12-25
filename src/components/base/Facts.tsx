import * as React from "react";
import { longWords, cx, text, smallParts, quietStart } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { keepDates } from "../../content";
import { useStrings } from "../../provider";
import { Icon } from "./Icon";

export interface FactsProps extends PartProps {
  /** Label and value, one row each. With `before`, the value it had, the row shows a change: what was, struck through, and what it becomes. */
  items: Array<{ label: string; value: React.ReactNode; before?: React.ReactNode }>;
}

/** Label column: two fifths of a narrow place, then a fixed width, so a value stays close to its label while the lines run as wide as the block. */
const row = "adv:grid adv:min-h-(--adv-fact-height) adv:grid-cols-[minmax(0,min(40%,14rem))_minmax(0,1fr)] adv:items-center adv:gap-4 adv:border-b adv:border-rule adv:py-2";

/** A value that takes the place of another one. The words before each are for screen readers, which don't tell a line through a word. */
function Changed({ before, children }: { before: React.ReactNode; children: React.ReactNode }) {
  const t = useStrings();
  return (
    <span className="adv:flex adv:min-w-0 adv:flex-wrap adv:items-center adv:gap-x-2 adv:gap-y-1">
      <del className={cx(text.muted, "adv:min-w-0 adv:**:line-through")}><span className="adv:sr-only">{t.valueBefore} </span>{keepDates(before)}</del>
      <span aria-hidden className="adv:flex adv:flex-none adv:text-ink-muted"><Icon name="arrow_forward" size={16} /></span>
      <ins className="adv:min-w-0 adv:font-medium adv:no-underline"><span className="adv:sr-only">{t.valueAfter} </span>{children}</ins>
    </span>
  );
}

/** The guide's information block: mono label, value, and an ink rule above, between and below the rows. */
export function Facts({ items, ...rest }: FactsProps) {
  return (
    <dl className="adv:m-0 adv:flex adv:w-full adv:flex-col adv:border-t adv:border-rule adv:text-ink" {...own(rest)}>
      {items.map((it, i) => (
        <div key={i} className={row}>
          <dt className={cx(text.fieldLabel, longWords)}>{it.label}</dt>
          <dd className={cx("adv:m-0 adv:min-w-0 adv:type-body-ui", longWords, smallParts, quietStart)}>{it.before === undefined ? keepDates(it.value) : <Changed before={it.before}>{keepDates(it.value)}</Changed>}</dd>
        </div>
      ))}
    </dl>
  );
}
