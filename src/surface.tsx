/**
 * The boundary every floating surface (menu, popover, dialog, sheet, list, tooltip, toast) crosses when it leaves the
 * page through a portal. Two things go wrong at that point if nobody looks after them, so both are handled here, once:
 * - React context follows a portal, although the popup is a new place: a Button in a popover is not part of the
 *   ButtonGroup that opened it. The contexts by which a parent shapes its children start afresh inside.
 * - The DOM does not: a popup at the end of <body> is outside the region its opener was in, so it would lose a theme
 *   pinned on that region. The pinned theme is read where the popup was declared and set on the portal.
 */
import * as React from "react";
import { useLayout } from "./hooks";
import { InFieldContext, EdgeRowsContext, JoinedContext, FooterPlaceContext, OverlayFrameContext, TextBoxContext } from "./contexts";
import { JoiningContext } from "./joining";
import { useKeepPlace } from "./focus";
import { useScrollbars } from "./measure";
import { FillPlaceContext, FormControlsContext } from "./filling";

/** Elements an app pinned to a theme. The library's own accent grounds (which carry `adv:` classes too) don't count: a menu opened from a green panel follows the page. */
const PINNED = '[data-adv-theme], :is(.adv-dark, .adv-light):not([class*="adv:"])';

/** The theme class to give a portal so that it matches the place `from` is in; undefined when no theme is pinned there. */
export function pinnedTheme(from: Element | null | undefined): "adv-dark" | "adv-light" | undefined {
  const pinned = from?.closest(PINNED);
  if (!pinned) return undefined;
  const dark = pinned.getAttribute("data-adv-theme") === "dark" || (!pinned.hasAttribute("data-adv-theme") && pinned.classList.contains("adv-dark"));
  return dark ? "adv-dark" : "adv-light";
}

/** The portals of the popups (lists, menus, calendars, popovers) mounted inside the nearest dialog or sheet. */
const PopupsContext = React.createContext<Set<HTMLElement> | null>(null);
/* A Select stays mounted after it closes, so being there is not enough: the positioner in the portal says it is open. */
const isOpen = (portal: HTMLElement) => portal.querySelector(":scope > [data-open]") !== null;

interface OpenChange { reason: string; cancel: () => void }

/**
 * One press outside closes one layer. A list closes when the pointer goes down and a dialog when it comes up, so a
 * single press on the backdrop would close both, and lose what was typed in the dialog. A dialog or sheet knows the
 * popups inside it, and ignores a press outside that began while one was open. Wrap the root's children in
 * `ModalPopups` with `popups`, and give the root `onOpenChange`.
 */
export function useModalLayer<Details extends OpenChange>(onOpenChange?: (open: boolean, details: Details) => void) {
  const [popups] = React.useState(() => new Set<HTMLElement>());
  const spent = React.useRef(false);
  React.useEffect(() => {
    const press = () => { spent.current = [...popups].some(isOpen); };
    window.addEventListener("pointerdown", press, true);
    return () => window.removeEventListener("pointerdown", press, true);
  }, [popups]);
  return {
    popups,
    onOpenChange: (open: boolean, details: Details) => {
      if (!open && details.reason === "outside-press" && spent.current) details.cancel();
      else onOpenChange?.(open, details);
    },
  };
}
export const ModalPopups = PopupsContext.Provider;

/** Around what an app puts straight in a dialog or sheet: its header, body and footer, or a Form around them. */
export function OverlayFrame({ children }: { children: React.ReactNode }) {
  const [el, set] = React.useState<HTMLElement | null>(null);
  const place = React.useMemo(() => ({ el, set }), [el]);
  return <OverlayFrameContext.Provider value><FooterPlaceContext.Provider value={place}>{children}</FooterPlaceContext.Provider></OverlayFrameContext.Provider>;
}

/** Mounts with the popup, so the theme is read each time it opens. */
function Boundary({ place, onTheme, children }: { place: { current: Element | null }; onTheme: (theme: "adv-dark" | "adv-light" | undefined) => void; children: React.ReactNode }) {
  useLayout(() => { onTheme(pinnedTheme(place.current)); }, [place, onTheme]);
  useScrollbars();
  return (
    <JoinedContext.Provider value={false}>
      <InFieldContext.Provider value={false}>
        <EdgeRowsContext.Provider value={false}>
          <OverlayFrameContext.Provider value={false}><FooterPlaceContext.Provider value={null}><TextBoxContext.Provider value={null}><JoiningContext.Provider value={null}><FormControlsContext.Provider value={null}><FillPlaceContext.Provider value={null}>{children}</FillPlaceContext.Provider></FormControlsContext.Provider></JoiningContext.Provider></TextBoxContext.Provider></FooterPlaceContext.Provider></OverlayFrameContext.Provider>
        </EdgeRowsContext.Provider>
      </InFieldContext.Provider>
    </JoinedContext.Provider>
  );
}

/**
 * A Base UI Portal (`part`) with the boundary in place. Every portal in the library is rendered through this.
 * `popup` marks a surface that a press outside closes (a list, menu, calendar or popover): see useModalLayer.
 */
export function SurfacePortal({ part: Portal, popup, children }: { part: React.ElementType; popup?: boolean; children: React.ReactNode }) {
  const place = React.useRef<Element | null>(null);
  const [theme, setTheme] = React.useState<"adv-dark" | "adv-light" | undefined>();
  /* A marker finds out where in the page this is, then leaves, so it never counts as a sibling of the app's elements. */
  const [placed, setPlaced] = React.useState(false);
  const marker = React.useCallback((el: HTMLSpanElement | null) => { if (el) place.current = el.parentElement; }, []);
  useLayout(() => setPlaced(true), []);
  const popups = React.useContext(PopupsContext);
  const [portal, setPortal] = React.useState<HTMLElement | null>(null);
  const surface = React.useRef<HTMLElement | null>(null);
  const attach = React.useCallback((el: HTMLElement | null) => { if (el) surface.current = el; setPortal(el); }, []);
  useKeepPlace(surface, () => place.current);
  React.useEffect(() => {
    if (!popup || !popups || !portal) return;
    popups.add(portal);
    return () => { popups.delete(portal); };
  }, [popup, popups, portal]);
  return (
    <>
      {!placed && <span hidden ref={marker} />}
      <Portal ref={attach} className={theme}><Boundary place={place} onTheme={setTheme}>{children}</Boundary></Portal>
    </>
  );
}
