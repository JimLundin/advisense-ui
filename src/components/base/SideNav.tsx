import * as React from "react";
import { cx, focusRing, focusRingInset, hoverQuiet, text, groundMarked } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { Anchor, useStrings } from "../../provider";
import { Icon } from "./Icon";

/* ---------- Side navigation ---------- */

export interface NavItem {
  /** Text of the link. */
  label: string;
  /** Where the link leads. */
  href: string;
  /** The page that is open now. Set it on one item. */
  current?: boolean;
}

export interface SideNavItem extends NavItem {
  /** Material Symbols name before the label. */
  icon?: string;
  /** Number after the label: open items, unread messages. */
  count?: number;
}
export interface SideNavSection {
  /** Heading of the group. */
  label?: string;
  /** The links of the group. */
  items: SideNavItem[];
}

export interface SideNavProps extends PartProps {
  /** The links, in groups. */
  sections: SideNavSection[];
  /** Accessible name. Default: the provider's "Sections". */
  label?: string;
  /** Called when a link is chosen, with the click event; a Sheet around the list uses it to close. */
  onNavigate?: (event: React.MouseEvent<HTMLElement>, item: SideNavItem) => void;
}

/**
 * A vertical list of links in sections; the current page sits on light-green. It has no screen behaviour of its
 * own: it fills whatever holds it. AppShell places it in the side column and in the "More" drawer; inside a page it
 * can sit in a column, and in a Sheet it becomes a drawer.
 */
export function SideNav({ sections, label, onNavigate, ...rest }: SideNavProps) {
  const t = useStrings();
  return (
    <nav aria-label={label ?? t.sections} className="adv:flex adv:flex-col adv:gap-0.5 adv:text-ink" {...own(rest)}>
      {sections.map((s, si) => (
        <div key={si} className="adv:flex adv:flex-col adv:gap-0.5">
          {s.label && <p className={cx(text.eyebrow, "adv:mx-3 adv:mt-4 adv:mb-1")}>{s.label}</p>}
          {s.items.map((it, i) => (
            <Anchor key={i} href={it.href} onClick={onNavigate && ((e: React.MouseEvent<HTMLElement>) => onNavigate(e, it))} aria-current={it.current ? "page" : undefined}
              className={cx("adv:flex adv:rounded-(--adv-shape-item) adv:min-h-(--adv-control-md) adv:pointer-coarse:min-h-(--adv-control-lg) adv:items-center adv:gap-3 adv:px-3 adv:py-1.5 adv:type-body-sm adv:no-underline", it.current ? focusRingInset : focusRing,
                it.current ? cx(groundMarked, "adv:font-medium adv:fc-current") : cx("adv:text-ink", hoverQuiet))}>
              {it.icon && <Icon name={it.icon} />}
              <span className="adv:min-w-0 adv:wrap-anywhere">{it.label}</span>
              {it.count !== undefined && <span className={cx("adv:ml-auto adv:flex-none", text.meta)}>{it.count}</span>}
            </Anchor>
          ))}
        </div>
      ))}
    </nav>
  );
}
