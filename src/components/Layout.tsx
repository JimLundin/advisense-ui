/**
 * Adaptive layout: the app frame and the few layout parts that change shape between screen sizes.
 * Window size classes (tokens/tokens.json → breakpoint, condition):
 *   compact  < 600px     phones in portrait, folded foldables      bottom bar, floating action
 *   medium   600–839px   tall foldables opened, small tablets       navigation rail
 *   expanded 840px+      tablets in landscape, wide foldables open  navigation rail, list and detail side by side
 *   large    1200px+     laptops                                   side column, wider gutters
 *   xlarge   1600px+     desktops                                  content stops at content-max
 *   short    height ≤ 480px (phones held sideways)                 rail instead of the bottom bar; the top bar scrolls away
 */
import * as React from "react";
import { cx, focusRing, focusRingInset, motion, text, ground, hoverQuiet, selected as selectedFill, pageGutter, paneGutter, touchTarget, type Locked, own } from "../recipes";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { Sheet, SheetContent, SheetTitle, DialogHeader, DialogBody } from "./Overlays";
import { SideNav, type SideNavSection } from "./Navigation";

/* ---------- App shell ---------- */

/** The one primary action of the current view: "New risk", "Upload evidence". */
export interface PrimaryAction {
  label: string;
  /** Material Symbols name. Shown alone in the rail, so pick one that reads without the label. */
  icon: string;
  onClick?: () => void;
  href?: string;
}

export interface AppShellProps {
  /** App name beside the logo in the top bar: "Risk workspace". */
  title?: string;
  homeHref?: string;
  /**
   * Destinations. The first section holds the main ones (3 to 5, each with an icon): they make the bottom bar and
   * the rail. The side column shows every section. Anything that does not fit is reached through "More".
   */
  navigation?: SideNavSection[];
  /** Accessible name of the navigation. Default "Main". */
  navLabel?: string;
  /** Text of the link that jumps past the shell to the page content. It is the first Tab stop and shows only on keyboard focus. Default "Skip to content". */
  skipLabel?: string;
  /** Accessible name of the side column that holds the primary action and the navigation on wide screens. Default "Sidebar". */
  sidebarLabel?: string;
  /** The primary action of the current view. A floating pill on phones, the top of the rail, or the top of the side column. */
  primaryAction?: PrimaryAction;
  /** Top-bar actions: search, notifications, account. Use icon-only ghost Buttons and Avatars. */
  actions?: React.ReactNode;
  /** Replaces the built-in top bar, usually with a website NavBar. */
  header?: React.ReactNode;
  children: React.ReactNode;
}

/** Most destinations the bottom bar and rail show before "More" takes over. */
const MAX_DESTINATIONS = 5;

/**
 * The primary action: a Button at the floating size. Extended (icon and label) on phones, icon-only in the rail.
 * The floating shadow belongs to the placement, not to the button, so it is on the wrapper.
 */
function PrimaryActionButton({ action, extended }: { action: PrimaryAction; extended: boolean }) {
  const label = extended ? action.label : undefined;
  const common = { size: "xl" as const, icon: action.icon, onClick: action.onClick, "aria-label": extended ? undefined : action.label, title: extended ? undefined : action.label };
  return action.href !== undefined ? <Button {...common} href={action.href}>{label}</Button> : <Button {...common}>{label}</Button>;
}

/** One destination in the bottom bar or the rail: icon over a short label; the current one on a light-green pill. */
function Destination({ label, icon, href, current, count, onClick }: { label: string; icon: string; href?: string; current?: boolean; count?: number; onClick?: () => void }) {
  const cls = cx(focusRing, "adv:group adv:flex adv:min-w-0 adv:cursor-pointer adv:flex-col adv:items-center adv:gap-1 adv:bg-transparent adv:px-0 adv:py-0 adv:text-ink adv:no-underline");
  const body = (
    <>
      <span className={cx(motion, "adv:relative adv:grid adv:h-8 adv:w-14 adv:place-items-center adv:rounded-pill", current ? cx(ground.green, "adv:fc-current") : "adv:group-hover:bg-surface-subtle")}>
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
    : <button type="button" onClick={onClick} className={cls}>{body}</button>;
}

/**
 * The frame of an application. One component that changes shape with the window, so apps never build a phone
 * layout of their own:
 * - compact (phones): top bar, bottom navigation bar within thumb reach, primary action floating above it.
 * - medium (opened foldables, small tablets), and short screens (phones held sideways): a navigation rail with the
 *   primary action on top. On short screens the top bar is not pinned: it scrolls away with the page to save height,
 *   and the rail runs the full height beside it, tightened so every destination fits without scrolling.
 * - expanded (tablets, wide foldables opened): still the rail, so list and detail have room side by side.
 * - large and up (laptops, desktops): a side column with every section.
 * A foldable is one continuous screen: it gets the size class of whichever screen is in use, folded or open.
 */
export function AppShell({ title, homeHref = "/", navigation, navLabel = "Main", skipLabel = "Skip to content", sidebarLabel = "Sidebar", primaryAction, actions, header, children }: AppShellProps) {
  const [moreOpen, setMoreOpen] = React.useState(false);
  const mainId = React.useId();
  const sections = navigation ?? [];
  const all = sections.flatMap((s) => s.items);
  const hasNav = all.length > 0;
  const mainItems = (sections[0]?.items ?? []).filter((i) => i.icon);
  const overflow = all.length > mainItems.length || mainItems.length > MAX_DESTINATIONS;
  const shown = overflow ? mainItems.slice(0, MAX_DESTINATIONS - 1) : mainItems;
  const moreCurrent = overflow && !shown.some((i) => i.current) && all.some((i) => i.current);
  const destinations = (
    <>
      {shown.map((it) => <Destination key={it.href} label={it.label} icon={it.icon!} href={it.href} current={it.current} count={it.count} />)}
      {overflow && <Destination label="More" icon="menu" current={moreCurrent} onClick={() => setMoreOpen(true)} />}
    </>
  );
  const edge = "adv:sticky adv:top-(--adv-shell-top) adv:h-[calc(100dvh-var(--adv-shell-top))] adv:flex-none adv:flex-col adv:overflow-y-auto adv:overscroll-contain adv:border-r adv:border-hairline adv:bg-surface";

  return (
    <div data-adv-shell-nav={hasNav || undefined} className="adv:flex adv:min-h-dvh adv:flex-col adv:bg-surface adv:type-body-ui adv:text-ink">
      <a href={`#${mainId}`} onClick={(e) => { e.preventDefault(); document.getElementById(mainId)?.focus(); }}
        className={cx(text.action, focusRing, selectedFill, "adv:sr-only adv:focus-visible:not-sr-only adv:focus-visible:fixed adv:focus-visible:top-2 adv:focus-visible:left-2 adv:focus-visible:z-50 adv:focus-visible:px-4 adv:focus-visible:py-3 adv:no-underline")}>
        {skipLabel}
      </a>
      {header ? (
        <div data-adv-header className="adv:sticky adv:top-0 adv:z-30">{header}</div>
      ) : (
        <header data-adv-app-bar className={cx("adv:sticky adv:top-0 adv:z-30 adv:flex adv:h-(--adv-app-bar-height) adv:items-center adv:gap-3 adv:border-b adv:border-hairline adv:bg-surface adv:px-4 adv:medium:px-6 adv:short:static", hasNav && "adv:short:pl-[calc(var(--adv-rail-width)+var(--adv-space-3))]")}>
          <a href={homeHref} aria-label="Advisense home" className={cx("adv:flex adv:flex-none adv:text-ink", focusRing, touchTarget)}>
            {/* Beside an app name on a phone, the symbol alone: the name keeps the room. */}
            {title ? <><span className="adv:flex adv:medium:hidden"><Logo variant="symbol" height={24} /></span><span className="adv:hidden adv:medium:flex"><Logo height={20} /></span></> : <Logo height={20} />}
          </a>
          {title && <span className={cx(text.action, "adv:min-w-0 adv:truncate adv:border-l adv:border-hairline adv:pl-3")}>{title}</span>}
          {actions && <div className="adv:ml-auto adv:flex adv:flex-none adv:items-center adv:gap-1">{actions}</div>}
        </header>
      )}

      <div className="adv:flex adv:flex-1">
        {hasNav && (
          <nav aria-label={navLabel} className={cx(edge, "adv:hidden adv:w-(--adv-rail-width) adv:items-center adv:gap-2 adv:py-3 adv:medium:max-large:flex adv:short:flex adv:short:gap-1 adv:short:py-2", !header && "adv:short:z-40 adv:short:-mt-(--adv-app-bar-height)")}>
            {primaryAction && <div className="adv:mb-2 adv:flex-none adv:short:mb-0"><PrimaryActionButton action={primaryAction} extended={false} /></div>}
            {destinations}
          </nav>
        )}
        {hasNav && (
          <aside aria-label={sidebarLabel} className={cx(edge, "adv:hidden adv:w-(--adv-sidenav-width) adv:p-4 adv:large:tall:flex")}>
            {primaryAction && (
              <div className="adv:mb-4 adv:flex">
                {primaryAction.href !== undefined
                  ? <Button icon={primaryAction.icon} href={primaryAction.href} onClick={primaryAction.onClick}>{primaryAction.label}</Button>
                  : <Button icon={primaryAction.icon} onClick={primaryAction.onClick}>{primaryAction.label}</Button>}
              </div>
            )}
            <SideNav sections={sections} label={navLabel} />
          </aside>
        )}
        <main id={mainId} tabIndex={-1} className={cx("adv:min-w-0 adv:flex-1 adv:outline-none", primaryAction ? "adv:pb-[calc(var(--adv-shell-bottom)+var(--adv-fab-size)+var(--adv-space-3))] adv:medium:pb-0 adv:short:pb-0" : "adv:pb-(--adv-shell-bottom)")}>
          {primaryAction && (
            <div data-adv-fab className={cx("adv:fixed adv:right-4 adv:bottom-[calc(var(--adv-shell-bottom)+var(--adv-space-2))] adv:z-30 adv:rounded-pill adv:shadow-(--adv-shadow-overlay)", hasNav && "adv:medium:hidden adv:short:hidden")}>
              <PrimaryActionButton action={primaryAction} extended />
            </div>
          )}
          {children}
        </main>
      </div>

      {hasNav && (
        <nav aria-label={navLabel}
          className="adv:fixed adv:inset-x-0 adv:bottom-0 adv:z-30 adv:flex adv:h-(--adv-shell-bottom) adv:items-start adv:border-t adv:border-hairline adv:bg-surface adv:pt-2 adv:pb-[env(safe-area-inset-bottom)] adv:medium:hidden adv:short:hidden adv:*:flex-1">
          {destinations}
        </nav>
      )}
      {overflow && (
        <Sheet side="left" open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetContent>
            <DialogHeader><SheetTitle>{navLabel === "Main" ? "Menu" : navLabel}</SheetTitle></DialogHeader>
            <DialogBody>
              <SideNav sections={sections} label={navLabel} onNavigate={() => setMoreOpen(false)} />
            </DialogBody>
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}

/* ---------- Page ---------- */

/** True inside a SplitView pane. A pane is not the window, so a Page in it keeps the pane gutter instead of the wide-window one. */
const PaneContext = React.createContext(false);

/** ActionBar bleeds through the compact page gutter (pageGutter: 16px) to reach the screen edges. */
const compactBleed = "adv:-mx-4 adv:px-4";

export interface PageProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  eyebrow?: string;
  /** The page's h1. */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Page-level actions beside the title. They wrap under it on narrow screens. */
  actions?: React.ReactNode;
  /** "default" grows to content-max (1280px); "narrow" (720px) for forms and reading. */
  width?: "default" | "narrow";
  children?: React.ReactNode;
}

/** The content column of a view: gutters and vertical rhythm that grow with the screen, and the page title. */
export function Page({ eyebrow, title, description, actions, width = "default", children, ...rest }: PageProps) {
  const inPane = React.useContext(PaneContext);
  return (
    <div className={cx(inPane ? paneGutter : cx(pageGutter, "adv:large:py-12"), "adv:mx-auto adv:flex adv:w-full adv:flex-col adv:gap-6 adv:py-6 adv:type-body-ui adv:text-ink adv:medium:gap-8 adv:medium:py-8 adv:short:gap-4 adv:short:py-4",
      width === "narrow" ? "adv:max-w-180" : "adv:max-w-(--adv-content-max)")} {...own(rest)}>
      {(title || eyebrow || actions) && (
        <header className="adv:flex adv:flex-wrap adv:items-end adv:justify-between adv:gap-4">
          <div className="adv:flex adv:min-w-0 adv:flex-col adv:gap-2">
            {eyebrow && <p className={text.eyebrow}>{eyebrow}</p>}
            {title && <h1 className="adv:m-0 adv:type-headline-sm adv:text-ink adv:medium:type-headline adv:short:type-headline-sm adv:[&_em]:italic">{title}</h1>}
            {description && <p className={cx(text.muted, "adv:m-0 adv:max-w-180 adv:type-body-ui")}>{description}</p>}
          </div>
          {actions && <div className="adv:flex adv:flex-wrap adv:gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </div>
  );
}

/* ---------- Grid ---------- */

export interface GridProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** Smallest tile width: "sm" 160px (key figures), "md" 280px (cards, default), "lg" 360px (charts, panels). */
  tile?: "sm" | "md" | "lg";
  /** Gap: "md" 24px (default) or "sm" 16px. */
  gap?: "sm" | "md";
}
const tileCols = {
  sm: "adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-sm),100%),1fr))]",
  md: "adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-md),100%),1fr))]",
  lg: "adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-lg),100%),1fr))]",
} as const;
const gridGap = { sm: "adv:gap-4", md: "adv:gap-6" } as const;

/**
 * Tiles that reflow by themselves: as many columns as fit at the tile's smallest width, one column on phones.
 * No breakpoints to set, so it adapts the same way in a full page, a pane or a dialog.
 */
export function Grid({ tile = "md", gap = "md", ...rest }: GridProps) {
  return <div className={cx("adv:grid adv:min-w-0", tileCols[tile], gridGap[gap])} {...own(rest)} />;
}

/* ---------- Split view (list and detail) ---------- */

export interface SplitViewProps {
  /** The list pane, usually a List. */
  list: React.ReactNode;
  /** The selected item. Leave empty when nothing is selected. */
  detail?: React.ReactNode;
  /** Shown in the detail pane when nothing is selected and both panes are visible. */
  placeholder?: React.ReactNode;
  /** Back from the detail to the list, on sizes that show one pane at a time. Usually clears the selection. */
  onBack: () => void;
  backLabel?: string;
  /** Accessible name of the list pane. */
  listLabel?: string;
}

/**
 * List and detail. One pane at a time on phones and opened foldables (the detail gets a back button); side by side
 * from expanded up, the list 360px wide.
 * Place it directly in AppShell, not inside a Page: from expanded up it fills the window and each pane scrolls alone.
 */
export function SplitView({ list, detail, placeholder, onBack, backLabel = "Back", listLabel }: SplitViewProps) {
  const open = detail !== undefined && detail !== null && detail !== false;
  return (
    <div className={cx("adv:grid adv:min-w-0 adv:expanded:h-[calc(100dvh-var(--adv-shell-top))] adv:expanded:grid-cols-[var(--adv-pane-width)_minmax(0,1fr)]")}>
      <section aria-label={listLabel} className={cx("adv:min-w-0 adv:expanded:overflow-y-auto adv:expanded:overscroll-contain adv:expanded:border-r adv:expanded:border-hairline", open && "adv:max-expanded:hidden")}>
        <PaneContext.Provider value>{list}</PaneContext.Provider>
      </section>
      <section className={cx("adv:min-w-0 adv:expanded:overflow-y-auto adv:expanded:overscroll-contain", !open && "adv:max-expanded:hidden")}>
        {open ? (
          <>
            <div className="adv:sticky adv:top-(--adv-shell-top) adv:z-10 adv:border-b adv:border-hairline adv:bg-surface adv:px-2 adv:py-1 adv:expanded:hidden">
              <Button variant="ghost" icon="arrow_back" onClick={onBack}>{backLabel}</Button>
            </div>
            <PaneContext.Provider value>{detail}</PaneContext.Provider>
          </>
        ) : placeholder && <div className="adv:p-6">{placeholder}</div>}
      </section>
    </div>
  );
}

/* ---------- List ---------- */

/** A list of rows, for list panes and simple collections. Rows are ListItems. */
export function List({ label, children }: { label?: string; children: React.ReactNode }) {
  return <ul aria-label={label} className="adv:m-0 adv:list-none adv:p-0">{children}</ul>;
}

export interface ListItemProps {
  title: string;
  description?: string;
  /** Mono metadata at the top right: an id or a date. */
  meta?: string;
  /** Material Symbols name, shown in a round subtle well. */
  icon?: string;
  /** Trailing content under the meta: a Status or Tag. */
  trailing?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  /** The item shown in the detail pane. Light-green, like the current page in navigation. */
  selected?: boolean;
}

/** One row: optional icon, title, one line of description, meta and a status. The whole row is the target. */
export function ListItem({ title, description, meta, icon, trailing, href, onClick, selected }: ListItemProps) {
  const cls = cx(selected ? focusRingInset : focusRing, motion, "adv:flex adv:w-full adv:cursor-pointer adv:items-start adv:gap-3 adv:border-0 adv:border-b adv:border-hairline adv:py-3 adv:text-left adv:no-underline", paneGutter,
    selected ? cx(ground.green, "adv:fc-current") : cx("adv:text-ink", hoverQuiet));
  const body = (
    <>
      {icon && <span className="adv:grid adv:size-10 adv:flex-none adv:place-items-center adv:rounded-full adv:bg-surface-subtle adv:text-ink"><Icon name={icon} /></span>}
      <span className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-0.5">
        <span className="adv:truncate adv:type-body-ui adv:font-medium">{title}</span>
        {description && <span className={cx(text.muted, "adv:line-clamp-2 adv:type-body-sm")}>{description}</span>}
      </span>
      {(meta || trailing) && (
        <span className="adv:flex adv:flex-none adv:flex-col adv:items-end adv:gap-1.5">
          {meta && <span className={text.meta}>{meta}</span>}
          {trailing}
        </span>
      )}
    </>
  );
  return (
    <li>
      {href !== undefined
        ? <a href={href} onClick={onClick} aria-current={selected ? "true" : undefined} className={cls}>{body}</a>
        : <button type="button" onClick={onClick} aria-pressed={selected} className={cls}>{body}</button>}
    </li>
  );
}

/* ---------- Action bar ---------- */

/**
 * The actions that finish a task page (Save, Submit). On phones it sticks to the bottom of the screen, above the
 * navigation bar, with full-width buttons within thumb reach. From medium up it is a right-aligned row under the
 * content. Put the primary action last.
 */
export function ActionBar({ children }: { children: React.ReactNode }) {
  return (
    <div data-adv-action-bar className={cx(compactBleed,
      "adv:sticky adv:bottom-(--adv-shell-bottom) adv:z-20 adv:flex adv:gap-2 adv:border-t adv:border-hairline adv:bg-surface adv:pt-3 adv:pb-[calc(var(--adv-space-1)+var(--adv-space-half)+var(--adv-shell-safe-bottom))] adv:*:flex-1",
      "adv:medium:static adv:medium:mx-0 adv:medium:justify-end adv:medium:px-0 adv:medium:pt-6 adv:medium:pb-0 adv:medium:*:flex-none")}>
      {children}
    </div>
  );
}

/* ---------- Stack ---------- */

export interface StackProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** "column" (default) stacks blocks; "row" lines items up and wraps them when they run out of room. */
  direction?: "column" | "row";
  /** "xs" 8px, "sm" 16px, "md" 24px (default). */
  gap?: "xs" | "sm" | "md";
}
const stackGap = { xs: "adv:gap-2", sm: "adv:gap-4", md: "adv:gap-6" } as const;

/** Even spacing between blocks, so apps never set margins between components. */
export function Stack({ direction = "column", gap = "md", ...rest }: StackProps) {
  return <div className={cx("adv:flex adv:min-w-0", direction === "row" ? "adv:flex-row adv:flex-wrap adv:items-center" : "adv:flex-col", stackGap[gap])} {...own(rest)} />;
}
