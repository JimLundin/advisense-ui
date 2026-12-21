import * as React from "react";
import { cx, focusRing, pill, selected, hoverQuiet, text, ground, type Locked } from "../recipes";
import { Logo } from "./Logo";
import { Icon } from "./Icon";

/* ---------- Tabs ---------- */

export interface TabsProps {
  /** "underline" (default) for page sections; "segmented" for switching views of the same data. */
  variant?: "underline" | "segmented";
  tabs: Array<{ id: string; label: string }>;
  value: string;
  onChange: (id: string) => void;
  /** Accessible name of the tab list. */
  label: string;
}

/** Tab list with roving arrow-key focus. Render the panel yourself with id `${id}-panel`. */
export function Tabs({ variant = "underline", tabs, value, onChange, label }: TabsProps) {
  const refs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const n = (i + d + tabs.length) % tabs.length;
    refs.current[n]?.focus();
    onChange(tabs[n].id);
  };
  const seg = variant === "segmented";
  return (
    <div role="tablist" aria-label={label}
      className={seg ? "adv:inline-flex adv:w-fit adv:gap-0.5 adv:rounded-pill adv:border adv:border-control-border adv:p-0.75" : "adv:flex adv:gap-6 adv:overflow-x-auto adv:border-b adv:border-hairline"}>
      {tabs.map((t, i) => {
        const on = t.id === value;
        return (
          <button key={t.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`${t.id}-tab`}
            aria-selected={on} aria-controls={`${t.id}-panel`} tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)} onKeyDown={(e) => onKey(e, i)}
            className={cx(text.action, focusRing, "adv:cursor-pointer adv:whitespace-nowrap",
              seg ? cx(pill, "adv:px-3.5 adv:py-1.5", on ? selected : "adv:text-ink-muted adv:hover:text-ink")
                  : cx("adv:-mb-px adv:border-0 adv:border-b-2 adv:px-0 adv:pt-2.5 adv:pb-3", on ? "adv:border-ink adv:text-ink" : "adv:border-transparent adv:text-ink-muted adv:hover:text-ink"))}>
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Top navigation ---------- */

export interface NavItem { label: string; href: string; current?: boolean }

export interface NavBarProps extends Locked<React.HTMLAttributes<HTMLElement>> {
  items: NavItem[];
  homeHref?: string;
  /** Right-hand actions: search, language, the Contact button. */
  actions?: React.ReactNode;
}

/** Website and app header: logo upper-left (its primary placement), mono links, actions on the right. */
export function NavBar({ items, homeHref = "/", actions, ...rest }: NavBarProps) {
  return (
    <header className="adv:flex adv:h-(--nav-height) adv:items-center adv:gap-12 adv:border-b adv:border-hairline adv:bg-surface adv:px-6 adv:text-ink adv:md:px-12" {...rest}>
      <a href={homeHref} aria-label="Advisense home" className={cx("adv:flex adv:text-ink", focusRing)}><Logo height={22} /></a>
      <nav aria-label="Main" className="adv:mx-auto">
        <ul className="adv:m-0 adv:flex adv:list-none adv:gap-6 adv:p-0">
          {items.map((it) => (
            <li key={it.href}>
              <a href={it.href} aria-current={it.current ? "page" : undefined}
                className={cx(text.action, focusRing, "adv:border-b adv:border-transparent adv:py-1.5 adv:text-ink adv:no-underline adv:hover:border-ink adv:aria-[current=page]:border-ink")}>
                {it.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {actions && <div className="adv:flex adv:items-center adv:gap-2">{actions}</div>}
    </header>
  );
}

/* ---------- Side navigation (applications) ---------- */

export interface SideNavSection { title?: string; items: Array<NavItem & { icon?: string; count?: number }> }

export interface SideNavProps extends Locked<React.HTMLAttributes<HTMLElement>> {
  sections: SideNavSection[];
  label?: string;
}

/** Vertical navigation for applications. The current page sits on light-green. */
export function SideNav({ sections, label = "Sections", ...rest }: SideNavProps) {
  return (
    <nav aria-label={label} className="adv:flex adv:w-60 adv:flex-col adv:gap-0.5 adv:border-r adv:border-hairline adv:bg-surface adv:p-4 adv:text-ink" {...rest}>
      {sections.map((s, si) => (
        <div key={si} className="adv:flex adv:flex-col adv:gap-0.5">
          {s.title && <p className={cx(text.eyebrow, "adv:mx-3 adv:mt-4 adv:mb-1")}>{s.title}</p>}
          {s.items.map((it) => (
            <a key={it.href} href={it.href} aria-current={it.current ? "page" : undefined}
              className={cx("adv:flex adv:h-(--control-md) adv:items-center adv:gap-3 adv:px-3 adv:type-body-sm adv:no-underline", focusRing,
                it.current ? cx(ground.green, "adv:font-medium") : cx("adv:text-ink", hoverQuiet))}>
              {it.icon && <Icon name={it.icon} />}
              {it.label}
              {it.count !== undefined && <span className={cx("adv:ml-auto", text.meta)}>{it.count}</span>}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}

/* ---------- Breadcrumb ---------- */

export function Breadcrumb({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cx(text.eyebrow, "adv:m-0 adv:flex adv:list-none adv:flex-wrap adv:gap-2 adv:p-0")}>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="adv:flex adv:gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {last || !it.href ? <span aria-current={last ? "page" : undefined} className={last ? "adv:text-ink" : undefined}>{it.label}</span>
                : <a href={it.href} className={cx("adv:text-current adv:no-underline adv:hover:text-ink adv:hover:underline", focusRing)}>{it.label}</a>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ---------- Pagination ---------- */

export interface PaginationProps { page: number; pageCount: number; onChange: (page: number) => void }

function pagesToShow(page: number, count: number): Array<number | "gap"> {
  const set = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...set].sort((a, b) => a - b);
  const out: Array<number | "gap"> = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (i && p - prev === 2) out.push(prev + 1); // one hidden page: show it instead of a gap
    else if (i && p - prev > 2) out.push("gap");
    out.push(p);
  });
  return out;
}

/** Page through long lists: previous, numbered pages with gaps, next. Current page is the black pill. */
export function Pagination({ page, pageCount, onChange }: PaginationProps) {
  const shape = cx(pill, text.action, focusRing, "adv:h-9 adv:min-w-9 adv:cursor-pointer adv:px-2");
  const btn = cx(shape, hoverQuiet, "adv:text-ink adv:disabled:cursor-not-allowed adv:disabled:bg-transparent adv:disabled:text-hairline");
  return (
    <nav aria-label="Pagination" className="adv:flex adv:items-center adv:gap-1">
      <button type="button" className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><Icon name="chevron_left" /></button>
      {pagesToShow(page, pageCount).map((p, i) => p === "gap"
        ? <span key={`g${i}`} className={cx(text.meta, "adv:min-w-6 adv:text-center")}>…</span>
        : <button key={p} type="button" className={p === page ? cx(shape, selected) : btn} aria-current={p === page ? "page" : undefined} onClick={() => onChange(p)}>{p}</button>)}
      <button type="button" className={btn} disabled={page >= pageCount} onClick={() => onChange(page + 1)} aria-label="Next page"><Icon name="chevron_right" /></button>
    </nav>
  );
}

/* ---------- Footer ---------- */

export interface FooterProps {
  links: Array<{ label: string; href: string }>;
  /** Office cities, joined as AARHUS / BERGEN / … */
  cities?: string[];
}

/** Black site footer: tagline, logo lower-right (its primary placement), links and the office list. */
export function Footer({ links, cities = [] }: FooterProps) {
  return (
    <footer data-theme="dark" className="adv:grid adv:gap-6 adv:bg-black adv:p-6 adv:text-white adv:md:p-12">
      <div className="adv:flex adv:flex-wrap adv:items-end adv:justify-between adv:gap-6">
        <p className="adv:m-0 adv:type-headline-sm">Risk, Resilience &amp; Compliance</p>
        <Logo height={24} />
      </div>
      <ul className="adv:m-0 adv:flex adv:list-none adv:flex-wrap adv:gap-6 adv:p-0">
        {links.map((l) => <li key={l.href}><a href={l.href} className={cx(text.action, focusRing, "adv:text-white adv:no-underline adv:hover:underline")}>{l.label}</a></li>)}
      </ul>
      {cities.length > 0 && <p className={text.eyebrow}>{cities.join(" / ")}</p>}
    </footer>
  );
}
