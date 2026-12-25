import * as React from "react";
import { cx, focusRing, text, touchTarget, slot, bandGutter } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { Anchor, useStrings } from "../../provider";
import { Logo } from "./Logo";

/* ---------- Footer ---------- */

export interface FooterProps extends PartProps {
  /** Links in the footer: privacy, cookies, contact. */
  links: Array<{ label: string; href: string }>;
  /** Office cities, joined as AARHUS / BERGEN / … */
  cities?: string[];
  /** The line beside the logo. Default: the brand tagline from the provider. */
  tagline?: string;
}

/**
 * Black site footer, with a hairline above it that shows on a black page: tagline, logo lower-right (its primary placement), links and the office list. Its padding
 * follows its own width, and its content lines up with a Page of the same width.
 */
export function Footer({ links, cities = [], tagline, ...rest }: FooterProps) {
  const t = useStrings();
  return (
    <footer data-adv-theme="dark" className={cx(slot, "adv:border-t adv:border-hairline adv:bg-black adv:text-white")} {...own(rest)}>
      <div className={cx(bandGutter, "adv:grid adv:grid-cols-[minmax(0,1fr)] adv:gap-6 adv:py-6 adv:@large/slot:py-12")}>
        <div className="adv:flex adv:flex-wrap adv:items-end adv:justify-between adv:gap-6">
          <p className="adv:m-0 adv:min-w-0 adv:type-headline-sm">{tagline ?? t.tagline}</p>
          <Logo height={24} />
        </div>
        <ul className="adv:m-0 adv:flex adv:list-none adv:flex-wrap adv:gap-6 adv:p-0">
          {links.map((l, i) => <li key={i} className="adv:max-w-full"><Anchor href={l.href} className={cx(text.action, focusRing, touchTarget, "adv:text-white adv:no-underline adv:hover:underline")}>{l.label}</Anchor></li>)}
        </ul>
        {cities.length > 0 && <p className={text.eyebrow}>{cities.join(" / ")}</p>}
      </div>
    </footer>
  );
}
