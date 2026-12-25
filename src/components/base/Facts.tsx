import * as React from "react";
import { longWords, cx, text, smallParts, quietStart } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { keepDates } from "../../content";

export interface FactsProps extends PartProps {
  /** Label and value, one row each. */
  items: Array<{ label: string; value: React.ReactNode }>;
}

/** Label column: two fifths of a narrow place, then a fixed width, so a value stays close to its label while the lines run as wide as the block. */
const row = "adv:grid adv:min-h-(--adv-fact-height) adv:grid-cols-[minmax(0,min(40%,14rem))_minmax(0,1fr)] adv:items-center adv:gap-4 adv:border-b adv:border-rule adv:py-2";

/** The guide's information block: mono label, value, and an ink rule above, between and below the rows. */
export function Facts({ items, ...rest }: FactsProps) {
  return (
    <dl className="adv:m-0 adv:flex adv:w-full adv:flex-col adv:border-t adv:border-rule adv:text-ink" {...own(rest)}>
      {items.map((it, i) => (
        <div key={i} className={row}>
          <dt className={cx(text.fieldLabel, longWords)}>{it.label}</dt>
          <dd className={cx("adv:m-0 adv:min-w-0 adv:type-body-ui", longWords, smallParts, quietStart)}>{keepDates(it.value)}</dd>
        </div>
      ))}
    </dl>
  );
}
