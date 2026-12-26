/**
 * Adaptive layout: the app frame and the few layout parts that change shape between screen sizes.
 * Window size classes (tokens/tokens.json → breakpoint, condition):
 *   compact  < 600px     phones in portrait, folded foldables      bottom bar, floating action; a rail if the screen is wide for its height
 *   medium   600–839px   tall foldables opened, small tablets       navigation rail
 *   expanded 840px+      tablets in landscape, wide foldables open  navigation rail, list and detail side by side
 *   large    1200px+     laptops                                   side column, wider gutters
 *   xlarge   1600px+     desktops                                  content stops at content-max
 *   short    height ≤ 480px (phones held sideways)                 from medium up: rail instead of the bottom bar; the top bar scrolls away
 */
import * as React from "react";
import { cx, focusRing, looseEnds, motion, text, groundPlace, selected as selectedFill, touchTarget } from "../../recipes";
import { wordsIn } from "../../content";
import { own, type PartProps } from "../../lock";
import { EdgeRowsContext, HomeContext, ShellRootContext } from "../../contexts";
import { useHeight, useScrollbars } from "../../measure";
import { useTabClear, useWhenHidden } from "../../focus";
import { useRegisterShell } from "../../presence";
import { Anchor, Pressable, useStrings } from "../../provider";
import { Logo } from "../base/Logo";
import { Icon } from "../base/Icon";
import { Button } from "../base/Button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../base/Menus";
import { Sheet, SheetContent, SheetTitle } from "../composed/Sheet";
import { DialogHeader, DialogBody } from "../composed/OverlayParts";
import { SideNav, type SideNavSection } from "../base/SideNav";
import { TopBarEnd, type ShellAccount, type ShellApp, type ShellSearch } from "./TopBar";

export type { ShellAccount, ShellApp, ShellSearch } from "./TopBar";

/* ---------- App shell ---------- */

/** The one primary action of the current view: "New risk", "Upload evidence". */
export interface PrimaryAction {
  /** What it does: "New risk". Also its accessible name where only the icon shows. */
  label: string;
  /** Material Symbols name. Shown alone in the rail, so pick one that reads without the label. */
  icon: string;
  /** Called on a press. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Makes it a link, for an action that has its own page. */
  href?: string;
}

export interface AppShellProps extends PartProps {
  /** App name beside the logo in the top bar: "Risk workspace". */
  title?: string;
  /** What is open now, for the browser's tab: "Work" gives "Work · Tasks". Set it on every view. Without it the tab keeps the title of the document. */
  view?: string;
  /** Menu items under the app name, to change what the app shows: the client, the workspace. DropdownMenuItems. */
  titleMenu?: React.ReactNode;
  /** Where the logo leads. Default "/". With `apps` it is the Home of the apps in that list, and stands first in it. */
  homeHref?: string;
  /**
   * Destinations. The first section holds the main ones (3 to 5, each with an icon): they make the bottom bar and
   * the rail. The side column shows every section. Anything that does not fit is reached through "More".
   */
  navigation?: SideNavSection[];
  /** Accessible name of the navigation. Default: the provider's "Main". */
  navLabel?: string;
  /** Text of the link that jumps past the shell to the page content. It is the first Tab stop and shows only on keyboard focus. Default "Skip to content". */
  skipLabel?: string;
  /** Accessible name of the side column that holds the primary action and the navigation on wide screens. Default "Sidebar". */
  sidebarLabel?: string;
  /** The primary action of the current view. A floating pill on phones, the top of the rail, or the top of the side column. `null` on a view that has none, in an app where others do: its place beside the navigation stays free, so the destinations stand still. */
  primaryAction?: PrimaryAction | null;
  /** What the search finds. Draws the search button, opens on Ctrl+K or ⌘K, and closes by itself. */
  search?: ShellSearch;
  /** The apps that belong together with this one and that this person may open. Draws "Your apps", with Home (`homeHref`) first. An empty list shows only Home. An app at the address of Home takes its place. */
  apps?: ShellApp[];
  /** The person who is signed in. Draws their menu, which ends in "Sign out". */
  account?: ShellAccount;
  /** This app's own top-bar actions, before search, the apps and the person: notifications, voice. Use icon-only ghost Buttons. */
  actions?: React.ReactNode;
  /** Replaces the built-in top bar, usually with a website NavBar. */
  header?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Which navigation shows at which size, and the room each bar takes. This is the only place that decides it: the
 * visibility of a bar and the inset it publishes sit side by side, so they can't drift apart.
 * The insets are variables on the shell's own element. What is placed against the screen edges inside it (sticky
 * panes, the action bar, toasts) inherits them; nothing is set on the page root.
 */
const shows = {
  /* Phones in portrait: bottom bar. Which screens count is one condition, side-nav / bottom-nav (tokens.json). */
  bottomBar: "adv:flex adv:side-nav:hidden",
  /* Medium, expanded, phone screens that are wide for their height, and short screens: rail. */
  rail: "adv:hidden adv:side-nav:max-large:flex adv:side-nav:short:flex",
  /* Large and tall: side column. */
  sideColumn: "adv:hidden adv:large:tall:flex",
  /* The floating primary action shows only with the bottom bar; the rail and side column carry it otherwise. */
  floatingAction: "adv:side-nav:hidden",
} as const;
const insets = {
  /* The built-in top bar is pinned, except on short screens, where it scrolls away. */
  appBar: "adv:[--adv-shell-top:calc(var(--adv-app-bar-height)+var(--adv-safe-top))] adv:short:[--adv-shell-top:0px]",
  /* A custom header is measured (--adv-header-height), so any header works; before the first measure, a NavBar's height. */
  header: "adv:[--adv-shell-top:var(--adv-header-height,var(--adv-nav-height))]",
  /* With the bottom bar showing, it and the safe area take the bottom. */
  bottomBar: "adv:[--adv-shell-bottom:0px] adv:[--adv-shell-safe-bottom:var(--adv-safe-bottom)] adv:bottom-nav:[--adv-shell-bottom:calc(var(--adv-bottom-bar-height)+var(--adv-dock-safe)+var(--adv-dock-foot))] adv:bottom-nav:[--adv-shell-safe-bottom:0px]",
  noBottomBar: "adv:[--adv-shell-bottom:0px] adv:[--adv-shell-safe-bottom:var(--adv-safe-bottom)]",
  /* Room the floating action covers above the bottom bar: focused elements scroll clear of it (base.css). */
  floatingAction: "adv:bottom-nav:tall:[--adv-shell-clear:calc(var(--adv-shell-bottom)+var(--adv-fab-size)+var(--adv-space-3))]",
} as const;

/** Most destinations the bottom bar and rail show before "More" takes over. */
const MAX_DESTINATIONS = 5;

/** Keeps the place of the primary action, unseen, until the app shows its first one. */
const noAction: PrimaryAction = { label: "", icon: "add" };

/** Button takes `href` only as a string: this picks the link or the button form of its props. */
const linkOrButton = (href: string | undefined) => (href !== undefined ? { href } : {});

/**
 * The primary action: a Button at the floating size. Extended (icon and label) on phones, icon-only in the rail.
 * The floating shadow belongs to the placement, not to the button, so it is on the wrapper.
 */
function PrimaryActionButton({ action, extended }: { action: PrimaryAction; extended: boolean }) {
  const label = extended ? action.label : undefined;
  const common = { size: "xl" as const, icon: action.icon, onClick: action.onClick, "aria-label": extended ? undefined : action.label, title: extended ? undefined : action.label };
  return <Button {...common} {...linkOrButton(action.href)}>{label}</Button>;
}

/**
 * One destination in the bottom bar or the rail: icon over a short label; the current one on a light-green pill. In the
 * bottom bar five labels share a phone's width, so there they grow with the reader's text size only as far as they fit.
 * On a short screen the room above and below comes out of what five of them leave over (they need 340px).
 */
function Destination({ label, icon, href, current, count, onClick }: { label: string; icon: string; href?: string; current?: boolean; count?: number; onClick?: (event: React.MouseEvent<HTMLElement>) => void }) {
  const cls = cx(focusRing, "adv:group adv:flex adv:max-w-full adv:min-h-0 adv:min-w-0 adv:cursor-pointer adv:flex-col adv:items-center adv:gap-1 adv:rounded-(--adv-shape-surface) adv:px-0 adv:py-0 adv:tall:py-(--adv-place-pad) adv:short:py-[clamp(0px,(100dvh-340px*var(--adv-text-scale))/10,var(--adv-place-pad))] adv:side-nav:min-w-(--adv-place-width) adv:text-ink adv:no-underline", current ? "adv:bg-place" : "adv:bg-transparent");
  const body = (
    <>
      <span className={cx(motion, "adv:relative adv:grid adv:h-8 adv:min-h-6 adv:w-14 adv:shrink adv:place-items-center adv:rounded-pill", current ? cx(groundPlace, "adv:fc-current") : "adv:group-hover:bg-surface-subtle")}>
        <Icon name={icon} />
        {count !== undefined && count > 0 && (
          <span className="adv:absolute adv:top-0 adv:left-(--adv-count-side) adv:min-w-4 adv:rounded-pill adv:bg-chosen adv:px-1 adv:text-center adv:type-eyebrow adv:text-chosen-ink">{count}</span>
        )}
      </span>
      <span className={cx("adv:max-w-full adv:flex-none adv:truncate adv:px-0.5 adv:type-label adv:bottom-nav:text-[length:calc(12px*min(var(--adv-text-scale),1.25))]", current ? "adv:text-ink" : "adv:text-place-ink")}>{label}</span>
    </>
  );
  return <Pressable href={href} onClick={onClick} aria-current={href !== undefined && current ? "page" : undefined} className={cls}>{body}</Pressable>;
}

/**
 * The frame of an application. One component that changes shape with the window, so apps never build a phone
 * layout of their own:
 * - compact (phones): top bar, bottom navigation bar within thumb reach, primary action floating above it.
 * - phone screens that are wide for their height (a closed iPhone Duo), medium (opened foldables, small tablets) and
 *   short screens (phones held sideways): a navigation rail with the primary action on top. On short screens the top bar is not pinned: it scrolls away with the page to save height,
 *   and the rail runs the full height beside it, tightened so every destination fits without scrolling.
 * - expanded (tablets, wide foldables opened): still the rail, so list and detail have room side by side.
 * - large and up (laptops, desktops): a side column with every section.
 * A foldable is one continuous screen: it gets the size class of whichever screen is in use, folded or open.
 */
export function AppShell({ title, view, titleMenu, homeHref = "/", navigation, navLabel: navLabelProp, skipLabel, sidebarLabel, primaryAction, search, apps, account, actions, header, children, ...rest }: AppShellProps) {
  const t = useStrings();
  const navLabel = navLabelProp ?? t.mainNavigation;
  const [root, setRoot] = React.useState<HTMLElement | null>(null);
  useRegisterShell(root);
  useScrollbars();
  const main = useTabClear<HTMLElement>();
  const [headerRef, headerHeight] = useHeight();
  const [moreOpen, setMoreOpen] = React.useState(false);
  /* "More" lives in the rail and the bottom bar. When the window grows into the side column, neither shows, and a drawer left open would cover the same links. */
  const [rail, setRail] = React.useState<HTMLElement | null>(null);
  const [bottomBar, setBottomBar] = React.useState<HTMLElement | null>(null);
  useWhenHidden([rail, bottomBar], moreOpen, () => setMoreOpen(false));
  React.useEffect(() => { if (view) document.title = title && title !== view ? `${view} · ${title}` : view; }, [view, title]);
  const mainId = React.useId();
  /* It stands above the destinations. On a page without one (a form) its place stays, so they don't move away from the pointer that chose one. */
  const lastAction = React.useRef(primaryAction);
  if (primaryAction) lastAction.current = primaryAction;
  const mainAction = lastAction.current ?? (primaryAction === null ? noAction : undefined);
  const sections = navigation ?? [];
  const all = sections.flatMap((s) => s.items);
  const hasNav = all.length > 0;
  const mainItems = (sections[0]?.items ?? []).filter((i) => i.icon);
  const overflow = all.length > mainItems.length || mainItems.length > MAX_DESTINATIONS;
  const shown = overflow ? mainItems.slice(0, MAX_DESTINATIONS - 1) : mainItems;
  const moreCurrent = overflow && !shown.some((i) => i.current) && all.some((i) => i.current);
  const destinations = (
    <>
      {shown.map((it, i) => <Destination key={i} label={it.label} icon={it.icon!} href={it.href} current={it.current} count={it.count} />)}
      {overflow && <Destination label={t.more} icon="menu" current={moreCurrent} onClick={() => setMoreOpen(true)} />}
    </>
  );
  const edge = "adv:sticky adv:top-(--adv-shell-top) adv:z-(--adv-frame-layer) adv:h-[calc(100dvh-var(--adv-shell-top))] adv:flex-none adv:flex-col adv:overflow-y-auto adv:overscroll-contain adv:border-r adv:border-frame-line adv:bg-frame adv:screen-only";

  return (
    <ShellRootContext.Provider value={root}>
    <div ref={setRoot} data-adv-shell {...own(rest)} className={cx("adv:flex adv:min-h-dvh adv:print:min-h-0 adv:flex-col adv:bg-ground adv:type-body-ui adv:text-ink",
      header ? insets.header : insets.appBar, hasNav ? insets.bottomBar : insets.noBottomBar, primaryAction && insets.floatingAction)}
      style={header && headerHeight !== undefined ? { "--adv-header-height": `${headerHeight}px` } as React.CSSProperties : undefined}>
      <a href={`#${mainId}`} onClick={(e) => { e.preventDefault(); document.getElementById(mainId)?.focus(); }}
        className={cx(text.action, focusRing, selectedFill, "adv:sr-only adv:focus-visible:not-sr-only adv:focus-visible:fixed adv:screen-only adv:focus-visible:top-[max(var(--adv-space-1),var(--adv-safe-top))] adv:focus-visible:left-[max(var(--adv-space-1),var(--adv-safe-left))] adv:focus-visible:z-(--adv-layer-overlay) adv:focus-visible:px-4 adv:focus-visible:py-3 adv:no-underline")}>
        {skipLabel ?? t.skipToContent}
      </a>
      {header ? (
        <div ref={headerRef} className="adv:sticky adv:print:static adv:top-0 adv:z-(--adv-layer-shell)">{header}</div>
      ) : (
        <header className={cx("adv:sticky adv:print:static adv:top-0 adv:z-(--adv-layer-shell) adv:flex adv:h-[calc(var(--adv-app-bar-height)+var(--adv-safe-top))] adv:items-center adv:gap-3 adv:border-b adv:border-top-line adv:bg-top adv:top-cover adv:[--adv-side:var(--adv-space-2)] adv:medium:[--adv-side:var(--adv-space-3)] adv:pt-(--adv-safe-top) adv:pr-[max(var(--adv-side),var(--adv-safe-right))] adv:pl-[max(var(--adv-side),var(--adv-safe-left))]",
          /* It scrolls away by its place, not by turning static: that made browsers jump to the top of the page when a phone was turned. Reached by keyboard, it comes back; a press leaves the focus in it too, but not a visible one. */
          "adv:short:[&:not(:has(:focus-visible,[aria-expanded=true]))]:top-[calc((var(--adv-app-bar-height)+var(--adv-safe-top))*-1)] adv:short:[&:not(:has(:focus-visible,[aria-expanded=true]))]:before:hidden", hasNav && "adv:side-nav:short:pl-[calc(var(--adv-rail-width)+var(--adv-safe-left)+var(--adv-space-3))] adv:print:pl-(--adv-side)")}>
          <Anchor href={homeHref} aria-label={t.home} className={cx("adv:flex adv:flex-none adv:text-ink", focusRing, touchTarget)}>
            {/* Beside an app name on a phone, the symbol alone: the name keeps the room. */}
            {title ? <><span className="adv:flex adv:medium:hidden"><Logo variant="symbol" height={24} /></span><span className="adv:hidden adv:medium:flex"><Logo height={20} /></span></> : <Logo height={20} />}
          </Anchor>
          {title && (titleMenu ? (
            <span className="adv:flex adv:min-w-0 adv:shrink-999 adv:border-l adv:border-hairline adv:pl-1"><DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="sm" iconAfter="unfold_more">{title}</Button>} />
              <DropdownMenuContent>{titleMenu}</DropdownMenuContent>
            </DropdownMenu></span>
          ) : <span className={cx(text.action, "adv:min-w-0 adv:shrink-999 adv:truncate adv:border-l adv:border-hairline adv:pl-3")}>{title}</span>)}
          {(actions || search || apps || account) && <div data-adv-actions className={cx(looseEnds, "adv:screen-only adv:ml-auto adv:flex adv:min-h-[calc(var(--adv-control-sm)+2*var(--adv-group-inset))] adv:pointer-coarse:min-h-12 adv:shrink adv:min-w-[min(calc(var(--adv-control-sm)+2*var(--adv-group-inset)),var(--adv-group-inset)*999)] adv:pointer-coarse:min-w-[min(--spacing(12),var(--adv-group-inset)*999)] adv:[justify-content:safe_center] adv:[--adv-write-side:--spacing(2)] adv:pointer-coarse:[&>label]:-my-3 adv:max-medium:overflow-x-auto adv:max-medium:overflow-y-hidden adv:max-medium:[scrollbar-width:none] adv:items-center adv:relative adv:gap-1 adv:rounded-[calc(var(--adv-group-inset)*999)] adv:bg-bar adv:glass adv:rim adv:p-(--adv-group-inset) adv:[&>[data-adv-size=sm]]:ends:mr-(--adv-group-inset) adv:pointer-coarse:[&>[data-adv-size=sm]]:ends:mr-[calc(var(--adv-group-end)-var(--adv-group-inset))] adv:shadow-(--adv-shadow-bar)",
            /* Round only where the ground is drawn (it has an inset there): what scrolls sideways is cut at this edge, and round ends would take the corners off a square field. */
            /* On touch screens the ground is as tall as one control, and a button in it stands inside that by the same room as elsewhere: a filled one would cover its end. What is pressed reaches to the edge. */
            "adv:pointer-coarse:[--adv-control-lg:calc(--spacing(12)-2*var(--adv-group-inset))] adv:[&>[data-adv-segmented]]:[--adv-control-lg:--spacing(12)] adv:pointer-coarse:[&_:is(a,button)[data-adv-small=button]]:after:absolute adv:pointer-coarse:[&_:is(a,button)[data-adv-small=button]]:after:-inset-x-0.75 adv:pointer-coarse:[&_:is(a,button)[data-adv-small=button]]:after:inset-y-[calc(-1px-var(--adv-group-inset))]",
            /* The person's portrait is smaller than a button. On a touch screen it stands as far from its neighbour as the buttons do from each other, so that neither takes the other's press area. */
            "adv:pointer-coarse:[&>[role=button][data-adv-size=sm]]:not-begins:ml-1.5 adv:pointer-coarse:[&>[role=button][data-adv-size=sm]]:after:min-w-11",
            /* Words beside the buttons (what is going on) end in an ellipsis before they make the page wider than the screen. The app name gives up its room first. */
            "adv:[&>:is(a,button)]:whitespace-nowrap adv:[&_p]:mx-1 adv:[&_p]:line-clamp-1 adv:[&_p]:break-all",
            /* A ToggleGroup has its own ground. Alone here it needs no second one around it. */
            "adv:has-[>[data-adv-segmented]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:rounded-none adv:has-[>[data-adv-segmented]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:bg-transparent adv:has-[>[data-adv-segmented]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:no-glass adv:has-[>[data-adv-segmented]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:p-0 adv:has-[>[data-adv-segmented]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:shadow-none adv:has-[>[data-adv-segmented]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:after:hidden")}>{wordsIn(actions)}<TopBarEnd search={search} apps={apps} account={account} homeHref={homeHref} /></div>}
        </header>
      )}

      <div className="adv:flex adv:flex-1">
        {hasNav && (
          <nav ref={setRail} aria-label={navLabel} className={cx(edge, shows.rail, "adv:w-[calc(var(--adv-rail-width)+var(--adv-safe-left))] adv:items-center adv:gap-2 adv:pt-3 adv:pb-[max(var(--adv-space-1)*1.5,var(--adv-safe-bottom))] adv:pl-(--adv-safe-left) adv:short:gap-1 adv:short:pt-2 adv:short:pb-[max(var(--adv-space-1),var(--adv-safe-bottom))]",
            /* Very low screens (a phone sideways with the browser's own bars showing): the pills give up height before a destination is cut off. */
            "adv:short:*:min-h-[calc(var(--adv-space-half)*7+var(--adv-space-2)*var(--adv-text-scale))]", !header && "adv:side-nav:short:z-(--adv-layer-rail) adv:side-nav:short:-mt-[calc(var(--adv-app-bar-height)+var(--adv-safe-top))]")}>
            {mainAction && <div className={cx("adv:mb-2 adv:flex-none adv:short:mb-0", !primaryAction && "adv:invisible")}><PrimaryActionButton action={mainAction} extended={false} /></div>}
            {destinations}
          </nav>
        )}
        {hasNav && (
          <aside aria-label={sidebarLabel ?? t.sidebar} className={cx(edge, shows.sideColumn, "adv:w-(--adv-sidenav-width) adv:p-4")}>
            {mainAction && (
              <div className={cx("adv:mb-4 adv:flex", !primaryAction && "adv:invisible")}>
                <Button icon={mainAction.icon} onClick={mainAction.onClick} {...linkOrButton(mainAction.href)}>{mainAction.label}</Button>
              </div>
            )}
            <SideNav sections={sections} label={navLabel} />
          </aside>
        )}
        <main ref={main} id={mainId} tabIndex={-1} className={cx("adv:min-w-0 adv:flex-1 adv:outline-none adv:print:pb-0", hasNav && "adv:side-nav:[--adv-edge-left:0px]", primaryAction ? "adv:pb-[calc(var(--adv-shell-bottom)+var(--adv-fab-size)+var(--adv-space-3))] adv:short:pb-(--adv-shell-bottom) adv:side-nav:pb-0" : "adv:pb-(--adv-shell-bottom)")}>
          {primaryAction && (
            <div className={cx("adv:screen-only adv:max-w-[calc(100%-2*var(--adv-space-2))] adv:fixed adv:right-[max(var(--adv-space-2),var(--adv-safe-right))] adv:bottom-[calc(var(--adv-shell-bottom)+var(--adv-space-2))] adv:z-(--adv-layer-shell) adv:rounded-(--adv-shape-action) adv:shadow-(--adv-shadow-overlay)",
              /* On a short screen it would cover what there is to read, so it stands above the page instead of floating. */
              "adv:short:static adv:short:mx-4 adv:short:mt-4 adv:short:w-fit adv:short:shadow-none", hasNav && shows.floatingAction)}>
              <PrimaryActionButton action={primaryAction} extended />
            </div>
          )}
          <EdgeRowsContext.Provider value={true}><HomeContext.Provider value={apps && homeHref}>{children}</HomeContext.Provider></EdgeRowsContext.Provider>
        </main>
      </div>

      {hasNav && (
        <nav ref={setBottomBar} aria-label={navLabel}
          className={cx("adv:fixed adv:inset-x-(--adv-dock-side) adv:bottom-(--adv-dock-foot) adv:z-(--adv-layer-shell) adv:flex adv:h-[calc(var(--adv-shell-bottom)-var(--adv-dock-foot))] adv:items-start adv:rounded-(--adv-shape-bar) adv:border-t adv:border-bar-line adv:bg-bar adv:glass adv:rim adv:p-(--adv-dock-pad) adv:pb-[calc(var(--adv-dock-safe)+var(--adv-dock-pad))] adv:shadow-(--adv-shadow-bar) adv:screen-only adv:*:h-full adv:*:flex-1",
            /* The room above the pills is the first to go when the labels are larger. */
            "adv:*:before:h-1 adv:*:before:shrink-9 adv:*:before:content-['']", shows.bottomBar)}>
          {destinations}
        </nav>
      )}
      {overflow && (
        <Sheet side="left" open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetContent>
            <DialogHeader><SheetTitle>{navLabelProp ?? t.menu}</SheetTitle></DialogHeader>
            <DialogBody>
              <SideNav sections={sections} label={navLabel} onNavigate={() => setMoreOpen(false)} />
            </DialogBody>
          </SheetContent>
        </Sheet>
      )}
    </div>
    </ShellRootContext.Provider>
  );
}
