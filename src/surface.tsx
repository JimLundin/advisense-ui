/**
 * The boundary every floating surface (menu, popover, dialog, sheet, list, tooltip, toast) crosses when it leaves the
 * page through a portal. Two things go wrong at that point if nobody looks after them, so both are handled here, once:
 * - React context follows a portal, although the popup is a new place: a Button in a popover is not part of the
 *   ButtonGroup that opened it. The contexts by which a parent shapes its children start afresh inside.
 * - The DOM does not: a popup at the end of <body> is outside the region its opener was in, so it would lose a theme
 *   pinned on that region. The pinned theme is read where the popup was declared and set on the portal.
 */
import * as React from "react";
import { InFieldContext, InSectionContext, JoinedContext, OverlayFrameContext, useLayout } from "./hooks";

/** Elements an app pinned to a theme. The library's own accent grounds (which carry `adv:` classes too) don't count: a menu opened from a green panel follows the page. */
const PINNED = '[data-adv-theme], :is(.adv-dark, .adv-light):not([class*="adv:"])';

/** The theme class to give a portal so that it matches the place `from` is in; undefined when no theme is pinned there. */
export function pinnedTheme(from: Element | null | undefined): "adv-dark" | "adv-light" | undefined {
  const pinned = from?.closest(PINNED);
  if (!pinned) return undefined;
  const dark = pinned.getAttribute("data-adv-theme") === "dark" || (!pinned.hasAttribute("data-adv-theme") && pinned.classList.contains("adv-dark"));
  return dark ? "adv-dark" : "adv-light";
}

/** Mounts with the popup, so the theme is read each time it opens. */
function Boundary({ place, onTheme, children }: { place: { current: Element | null }; onTheme: (theme: "adv-dark" | "adv-light" | undefined) => void; children: React.ReactNode }) {
  useLayout(() => { onTheme(pinnedTheme(place.current)); }, [place, onTheme]);
  return (
    <JoinedContext.Provider value={false}>
      <InFieldContext.Provider value={false}>
        <InSectionContext.Provider value={false}>
          <OverlayFrameContext.Provider value={false}>{children}</OverlayFrameContext.Provider>
        </InSectionContext.Provider>
      </InFieldContext.Provider>
    </JoinedContext.Provider>
  );
}

/** A Base UI Portal (`part`) with the boundary in place. Every portal in the library is rendered through this. */
export function SurfacePortal({ part: Portal, children }: { part: React.ElementType; children: React.ReactNode }) {
  const place = React.useRef<Element | null>(null);
  const [theme, setTheme] = React.useState<"adv-dark" | "adv-light" | undefined>();
  /* A marker finds out where in the page this is, then leaves, so it never counts as a sibling of the app's elements. */
  const [placed, setPlaced] = React.useState(false);
  const marker = React.useCallback((el: HTMLSpanElement | null) => { if (el) place.current = el.parentElement; }, []);
  useLayout(() => setPlaced(true), []);
  return (
    <>
      {!placed && <span hidden ref={marker} />}
      <Portal className={theme}><Boundary place={place} onTheme={setTheme}>{children}</Boundary></Portal>
    </>
  );
}
