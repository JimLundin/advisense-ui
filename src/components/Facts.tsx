import * as React from "react";
import { cx, text } from "../recipes";

export interface FactsProps {
  /** Label and value, one row each. */
  items: Array<{ label: string; value: React.ReactNode }>;
}

/** The guide's information block: mono label, value, and an ink rule above, between and below the rows. */
export function Facts({ items }: FactsProps) {
  return (
    <dl className="adv:m-0 adv:flex adv:w-full adv:max-w-140 adv:flex-col adv:border-t adv:border-ink adv:text-ink">
      {items.map((it) => (
        <div key={it.label} className="adv:grid adv:min-h-11 adv:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] adv:items-center adv:gap-4 adv:border-b adv:border-ink adv:py-2">
          <dt className={text.fieldLabel}>{it.label}</dt>
          <dd className={cx("adv:m-0 adv:min-w-0 adv:type-body-ui")}>{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
