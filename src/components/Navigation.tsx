import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { cx, focusRing, motion, pill, selected, hoverQuiet, text, ground, type Locked, segmentedTrack, segmentedItem, segmentedOn, positioner, overlaySurface, popMotion } from "../recipes";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, DialogHeader, DialogBody } from "./Overlays";

/* ---------- Tabs ---------- */

type TabsVariant = "underline" | "segmented";
const TabsVariantContext = React.createContext<TabsVariant>("underline");

export interface TabsProps extends Locked<BaseTabs.Root.Props> {
  /** "underline" (default) for page sections; "segmented" for switching views of the same data. */
  variant?: TabsVariant;
}

/** Tabs: arrow keys move between tabs, each tab owns a panel. Compose TabsList, TabsTrigger and TabsContent. */
export function Tabs({ variant = "underline", ...rest }: TabsProps) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <BaseTabs.Root className="adv:flex adv:flex-col adv:gap-4" {...rest} />
    </TabsVariantContext.Provider>
  );
}

const tabsList: Record<TabsVariant, string> = {
  underline: "adv:flex adv:gap-6 adv:overflow-x-auto adv:border-b adv:border-hairline",
  segmented: segmentedTrack,
};
const tabsTrigger: Record<TabsVariant, string> = {
  underline: cx(text.action, focusRing, motion,
    "adv:-mb-px adv:cursor-pointer adv:whitespace-nowrap adv:border-0 adv:border-b-2 adv:border-transparent adv:px-0 adv:pt-2.5 adv:pb-3 adv:text-ink-muted adv:hover:text-ink",
    "adv:data-active:border-ink adv:data-active:text-ink adv:data-disabled:cursor-not-allowed adv:data-disabled:text-ink-muted"),
  segmented: cx(segmentedItem, segmentedOn),
};

/** The row of tabs. Give it an aria-label. */
export function TabsList(props: Locked<BaseTabs.List.Props>) {
  const v = React.useContext(TabsVariantContext);
  return <BaseTabs.List className={tabsList[v]} {...props} />;
}

/** One tab. `value` links it to the TabsContent with the same value. */
export function TabsTrigger(props: Locked<BaseTabs.Tab.Props>) {
  const v = React.useContext(TabsVariantContext);
  return <BaseTabs.Tab className={tabsTrigger[v]} {...props} />;
}

/** The panel shown for the tab with the same value. */
export function TabsContent(props: Locked<BaseTabs.Panel.Props>) {
  return <BaseTabs.Panel className={cx(focusRing, "adv:type-body-ui adv:text-ink")} {...props} />;
}

/* ---------- Navigation menu (site sections with drop-down panels) ---------- */

export const NavigationMenu = (props: Locked<BaseNavigationMenu.Root.Props>) => (
  <BaseNavigationMenu.Root className="adv:text-ink" {...props} />
);
export const NavigationMenuItem = BaseNavigationMenu.Item as React.ComponentType<Locked<BaseNavigationMenu.Item.Props>>;

const navTrigger = cx(text.action, focusRing, motion,
  "adv:flex adv:h-(--control-md) adv:cursor-pointer adv:items-center adv:gap-1 adv:px-3 adv:text-ink adv:no-underline adv:hover:bg-surface-subtle adv:data-popup-open:bg-surface-subtle");

/** Top-level row of the menu. Contains NavigationMenuItem elements. */
export function NavigationMenuList({ children, ...rest }: Locked<BaseNavigationMenu.List.Props>) {
  return (
    <>
      <BaseNavigationMenu.List className="adv:relative adv:m-0 adv:flex adv:list-none adv:gap-1 adv:p-0" {...rest}>{children}</BaseNavigationMenu.List>
      <BaseNavigationMenu.Portal>
        <BaseNavigationMenu.Positioner sideOffset={8} collisionPadding={16}
          className={cx(positioner, "adv:h-(--positioner-height) adv:w-(--positioner-width) adv:max-w-(--available-width) adv:transition-[top,left,right,bottom] adv:duration-200 adv:ease-out adv:data-instant:transition-none adv:motion-reduce:transition-none")}>
          <BaseNavigationMenu.Popup className={cx(overlaySurface, "adv:relative adv:h-(--popup-height) adv:w-(--popup-width) adv:origin-(--transform-origin) adv:border adv:border-hairline adv:transition-[opacity,scale,width,height] adv:duration-200 adv:ease-out adv:data-starting-style:scale-97 adv:data-starting-style:opacity-0 adv:data-ending-style:scale-97 adv:data-ending-style:opacity-0 adv:motion-reduce:transition-none")}>
            <BaseNavigationMenu.Viewport className="adv:relative adv:size-full adv:overflow-hidden" />
          </BaseNavigationMenu.Popup>
        </BaseNavigationMenu.Positioner>
      </BaseNavigationMenu.Portal>
    </>
  );
}

/** A section with a drop-down panel. */
export function NavigationMenuTrigger({ children, ...rest }: Locked<BaseNavigationMenu.Trigger.Props>) {
  return (
    <BaseNavigationMenu.Trigger className={navTrigger} {...rest}>
      {children}
      <BaseNavigationMenu.Icon className="adv:flex adv:transition-transform adv:duration-150 adv:data-popup-open:rotate-180 adv:motion-reduce:transition-none">
        <Icon name="expand_more" size={16} />
      </BaseNavigationMenu.Icon>
    </BaseNavigationMenu.Trigger>
  );
}

/** The panel of a section: a grid of NavigationMenuLink cards. */
export function NavigationMenuContent({ children, ...rest }: Locked<BaseNavigationMenu.Content.Props>) {
  return (
    <BaseNavigationMenu.Content className={cx("adv:w-max adv:max-w-130 adv:p-2", popMotion)} {...rest}>
      <ul className="adv:m-0 adv:grid adv:list-none adv:grid-cols-2 adv:gap-1 adv:p-0 adv:max-sm:grid-cols-1">{children}</ul>
    </BaseNavigationMenu.Content>
  );
}

export interface NavigationMenuLinkProps extends Locked<BaseNavigationMenu.Link.Props> {
  title: string;
  description?: string;
}

/** A link card inside a panel: title plus one line of description. */
export function NavigationMenuLink({ title, description, ...rest }: NavigationMenuLinkProps) {
  return (
    <li>
      <BaseNavigationMenu.Link className={cx(focusRing, motion, "adv:block adv:p-3 adv:text-ink adv:no-underline adv:hover:bg-surface-subtle")} {...rest}>
        <span className="adv:block adv:type-body-ui adv:font-medium">{title}</span>
        {description && <span className={cx(text.muted, "adv:mt-1 adv:block adv:type-body-sm")}>{description}</span>}
      </BaseNavigationMenu.Link>
    </li>
  );
}

/** A top-level link without a panel. */
export function NavigationMenuPlainLink(props: Locked<BaseNavigationMenu.Link.Props>) {
  return <BaseNavigationMenu.Link className={navTrigger} {...props} />;
}

/* ---------- Top navigation ---------- */

export interface NavItem { label: string; href: string; current?: boolean }

export interface NavBarProps extends Locked<React.HTMLAttributes<HTMLElement>> {
  items: NavItem[];
  homeHref?: string;
  /** Right-hand actions: search, language, the Contact button. */
  actions?: React.ReactNode;
}

const navLink = cx(text.action, focusRing, "adv:border-b adv:border-transparent adv:py-1.5 adv:text-ink adv:no-underline adv:hover:border-ink adv:aria-[current=page]:border-ink");

/**
 * Website and app header: logo upper-left (its primary placement), mono links, actions on the right.
 * Responds to its own width: when the links no longer fit (under 48rem) they move, with the actions, into a sheet
 * behind a menu button. One component; nothing for the app to switch.
 */
export function NavBar({ items, homeHref = "/", actions, ...rest }: NavBarProps) {
  return (
    <div className="adv:@container">
      <header className="adv:flex adv:h-(--nav-height) adv:items-center adv:gap-12 adv:border-b adv:border-hairline adv:bg-surface adv:px-6 adv:text-ink adv:@3xl:px-12" {...rest}>
        <a href={homeHref} aria-label="Advisense home" className={cx("adv:flex adv:text-ink", focusRing)}><Logo height={22} /></a>
        <nav aria-label="Main" className="adv:mx-auto adv:hidden adv:@3xl:block">
          <ul className="adv:m-0 adv:flex adv:list-none adv:gap-6 adv:p-0">
            {items.map((it) => (
              <li key={it.href}><a href={it.href} aria-current={it.current ? "page" : undefined} className={navLink}>{it.label}</a></li>
            ))}
          </ul>
        </nav>
        {actions && <div className="adv:hidden adv:items-center adv:gap-2 adv:@3xl:flex">{actions}</div>}
        <div className="adv:ml-auto adv:@3xl:hidden">
          <Sheet side="right">
            <SheetTrigger render={<Button variant="ghost" icon="menu" aria-label="Menu" />} />
            <SheetContent>
              <DialogHeader><SheetTitle>Menu</SheetTitle></DialogHeader>
              <DialogBody>
                <nav aria-label="Main">
                  <ul className="adv:m-0 adv:flex adv:list-none adv:flex-col adv:p-0">
                    {items.map((it) => (
                      <li key={it.href}>
                        <a href={it.href} aria-current={it.current ? "page" : undefined}
                          className={cx(focusRing, "adv:flex adv:min-h-(--control-lg) adv:items-center adv:border-b adv:border-hairline adv:type-headline-xs adv:text-ink adv:no-underline adv:aria-[current=page]:font-medium")}>
                          {it.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                {actions && <div className="adv:mt-6 adv:flex adv:flex-wrap adv:items-center adv:gap-2">{actions}</div>}
              </DialogBody>
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </div>
  );
}

/* ---------- Side navigation (applications) ---------- */

export interface SideNavSection { title?: string; items: Array<NavItem & { icon?: string; count?: number }> }

export interface SideNavProps extends Locked<React.HTMLAttributes<HTMLElement>> {
  sections: SideNavSection[];
  label?: string;
}

function SideNavLinks({ sections }: { sections: SideNavSection[] }) {
  return (
    <>
      {sections.map((s, si) => (
        <div key={si} className="adv:flex adv:flex-col adv:gap-0.5">
          {s.title && <p className={cx(text.eyebrow, "adv:mx-3 adv:mt-4 adv:mb-1")}>{s.title}</p>}
          {s.items.map((it) => (
            <a key={it.href} href={it.href} aria-current={it.current ? "page" : undefined}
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
 * Vertical navigation for applications. The current page sits on light-green.
 * From md up it is a fixed column; on smaller screens it becomes a button (showing the current page) that opens
 * the same links in a drawer from the left.
 */
export function SideNav({ sections, label = "Sections", ...rest }: SideNavProps) {
  const current = sections.flatMap((s) => s.items).find((i) => i.current);
  return (
    <>
      <nav aria-label={label} className="adv:hidden adv:w-60 adv:flex-none adv:flex-col adv:gap-0.5 adv:border-r adv:border-hairline adv:bg-surface adv:p-4 adv:text-ink adv:md:flex" {...rest}>
        <SideNavLinks sections={sections} />
      </nav>
      <div className="adv:w-full adv:border-b adv:border-hairline adv:bg-surface adv:px-4 adv:py-2 adv:md:hidden">
        <Sheet side="left">
          <SheetTrigger render={<Button variant="ghost" icon="menu">{current?.label ?? label}</Button>} />
          <SheetContent>
            <DialogHeader><SheetTitle>{label}</SheetTitle></DialogHeader>
            <DialogBody><nav aria-label={label} className="adv:flex adv:flex-col adv:gap-0.5">{<SideNavLinks sections={sections} />}</nav></DialogBody>
          </SheetContent>
        </Sheet>
      </div>
    </>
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

/**
 * Page through long lists: previous, numbered pages with gaps, next. Current page is the black pill.
 * Responds to its own width: under 24rem the numbers give way to "3 of 12".
 */
export function Pagination({ page, pageCount, onChange }: PaginationProps) {
  const shape = cx(pill, text.action, focusRing, "adv:h-9 adv:min-w-9 adv:pointer-coarse:h-11 adv:pointer-coarse:min-w-11 adv:cursor-pointer adv:px-2");
  const btn = cx(shape, hoverQuiet, "adv:text-ink adv:disabled:cursor-not-allowed adv:disabled:bg-transparent adv:disabled:text-hairline");
  return (
    <div className="adv:@container adv:min-w-0 adv:flex-1">
      <nav aria-label="Pagination" className="adv:flex adv:items-center adv:justify-end adv:gap-1">
        <button type="button" className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><Icon name="chevron_left" /></button>
        <span className={cx(text.meta, "adv:whitespace-nowrap adv:px-2 adv:tabular-nums adv:@sm:hidden")} aria-current="page">{page} of {pageCount}</span>
        <span className="adv:hidden adv:@sm:contents">
          {pagesToShow(page, pageCount).map((p, i) => p === "gap"
            ? <span key={`g${i}`} className={cx(text.meta, "adv:min-w-6 adv:text-center")}>…</span>
            : <button key={p} type="button" className={p === page ? cx(shape, selected) : btn} aria-current={p === page ? "page" : undefined} onClick={() => onChange(p)}>{p}</button>)}
        </span>
        <button type="button" className={btn} disabled={page >= pageCount} onClick={() => onChange(page + 1)} aria-label="Next page"><Icon name="chevron_right" /></button>
      </nav>
    </div>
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

/* ---------- App shell ---------- */

export interface AppShellProps {
  /** Usually a NavBar. */
  header?: React.ReactNode;
  /** Usually a SideNav. Beside the content from md up; a bar above it on phones. */
  sideNav?: React.ReactNode;
  children: React.ReactNode;
}

/** Page frame for applications: header on top, side navigation and main content below. Handles the phone layout. */
export function AppShell({ header, sideNav, children }: AppShellProps) {
  return (
    <div className="adv:flex adv:min-h-dvh adv:flex-col adv:bg-surface adv:text-ink">
      {header}
      <div className="adv:flex adv:flex-1 adv:flex-col adv:md:flex-row">
        {sideNav}
        <main className="adv:min-w-0 adv:flex-1">{children}</main>
      </div>
    </div>
  );
}
