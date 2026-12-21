/* Internal parts shared by SideNav and AppShell. Not exported from the package. */
import * as React from "react";
import { cx, focusRing, hoverQuiet, text, ground, motion } from "../recipes";
import { Icon } from "./Icon";

export interface NavItem { label: string; href: string; current?: boolean }
export interface SideNavItem extends NavItem { icon?: string; count?: number }
export interface SideNavSection { title?: string; items: SideNavItem[] }

/** The vertical list of links in a side column or drawer. The current page sits on light-green. */
export function SideNavLinks({ sections, onNavigate }: { sections: SideNavSection[]; onNavigate?: () => void }) {
  return (
    <>
      {sections.map((s, si) => (
        <div key={si} className="adv:flex adv:flex-col adv:gap-0.5">
          {s.title && <p className={cx(text.eyebrow, "adv:mx-3 adv:mt-4 adv:mb-1")}>{s.title}</p>}
          {s.items.map((it) => (
            <a key={it.href} href={it.href} onClick={onNavigate} aria-current={it.current ? "page" : undefined}
              className={cx("adv:flex adv:h-(--control-md) adv:pointer-coarse:h-(--control-lg) adv:items-center adv:gap-3 adv:px-3 adv:type-body-sm adv:no-underline", focusRing,
                it.current ? cx(ground.green, "adv:font-medium") : cx("adv:text-ink", hoverQuiet))}>
              {it.icon && <Icon name={it.icon} />}
              {it.label}
              {it.count !== undefined && <span className={cx("adv:ml-auto", text.meta)}>{it.count}</span>}
            </a>
          ))}
        </div>
      ))}
    </>
  );
}

/**
 * One destination in the bottom bar or the rail: icon over a short label. The current one gets a light-green
 * pill behind its icon. Rendered as a link, or as a button when `onClick` is given without `href`.
 */
export function NavDestination({ label, icon, href, current, count, onClick }: { label: string; icon: string; href?: string; current?: boolean; count?: number; onClick?: () => void }) {
  const cls = cx(focusRing, "adv:group adv:flex adv:min-w-0 adv:cursor-pointer adv:flex-col adv:items-center adv:gap-1 adv:px-1 adv:py-0 adv:text-ink adv:no-underline");
  const body = (
    <>
      <span className={cx(motion, "adv:relative adv:grid adv:h-8 adv:w-14 adv:place-items-center adv:rounded-pill",
        current ? ground.green : "adv:group-hover:bg-surface-subtle")}>
        <Icon name={icon} />
        {count !== undefined && count > 0 && (
          <span className="adv:absolute adv:top-0 adv:right-2.5 adv:min-w-4 adv:rounded-pill adv:bg-ink adv:px-1 adv:text-center adv:type-eyebrow adv:text-surface">{count}</span>
        )}
      </span>
      <span className={cx("adv:max-w-full adv:truncate adv:type-label", current ? "adv:text-ink" : text.muted)}>{label}</span>
    </>
  );
  return href !== undefined
    ? <a href={href} onClick={onClick} aria-current={current ? "page" : undefined} className={cls}>{body}</a>
    : <button type="button" onClick={onClick} className={cx(cls, "adv:bg-transparent")}>{body}</button>;
}
