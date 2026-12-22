import * as React from "react";
import { cx, focusRing, text, touchTarget } from "../recipes";
import { Anchor, useStrings } from "../provider";
import { Logo } from "./Logo";


/* ---------- Footer ---------- */

export interface FooterProps {
  links: Array<{ label: string; href: string }>;
  /** Office cities, joined as AARHUS / BERGEN / … */
  cities?: string[];
  /** The line beside the logo. Default: the brand tagline from the provider. */
  tagline?: string;
}

/**
 * Black site footer: tagline, logo lower-right (its primary placement), links and the office list. Its padding
 * follows its own width.
 */
export function Footer({ links, cities = [], tagline }: FooterProps) {
  const t = useStrings();
  return (
    <footer data-adv-theme="dark" className="adv:@container adv:bg-black adv:text-white">
      <div className="adv:grid adv:gap-6 adv:p-6 adv:@wide:p-12">
        <div className="adv:flex adv:flex-wrap adv:items-end adv:justify-between adv:gap-6">
          <p className="adv:m-0 adv:type-headline-sm">{tagline ?? t.tagline}</p>
          <Logo height={24} />
        </div>
        <ul className="adv:m-0 adv:flex adv:list-none adv:flex-wrap adv:gap-6 adv:p-0">
          {links.map((l) => <li key={l.href}><Anchor href={l.href} className={cx(text.action, focusRing, touchTarget, "adv:text-white adv:no-underline adv:hover:underline")}>{l.label}</Anchor></li>)}
        </ul>
        {cities.length > 0 && <p className={text.eyebrow}>{cities.join(" / ")}</p>}
      </div>
    </footer>
  );
}
