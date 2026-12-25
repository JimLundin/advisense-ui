/** Where the focus goes when something opens, closes or leaves, and bringing what is hidden into view. */
import * as React from "react";
import { useLayout, type ElementRef } from "./hooks";

/**
 * "Show me": sent from an element that a closed panel may hide, by a part that has to bring it into view (a Form with a
 * field at fault). It bubbles, so every panel around the element hears it, and each opens itself its own way.
 */
const REVEAL = "adv-reveal";
export const requestReveal = (el: HTMLElement) => { el.dispatchEvent(new CustomEvent(REVEAL, { bubbles: true })); };
/**
 * For a panel that can be closed with its content mounted: `open` is called when something in it asks to be shown while
 * it is hidden. A panel that closes in another way than by the `hidden` attribute says itself when it is `closed`.
 */
export function useReveal<T extends HTMLElement>(open: (panel: T) => void, closed: (panel: T) => boolean = (panel) => panel.hasAttribute("hidden")): React.RefCallback<T> {
  const [panel, setPanel] = React.useState<T | null>(null);
  const latest = React.useRef(open);
  latest.current = open;
  const isClosed = React.useRef(closed);
  isClosed.current = closed;
  React.useEffect(() => {
    if (!panel) return;
    const show = () => { if (isClosed.current(panel)) latest.current(panel); };
    panel.addEventListener(REVEAL, show);
    return () => panel.removeEventListener(REVEAL, show);
  }, [panel]);
  return setPanel;
}

/** Opens a panel by pressing the control that labels it, so an app that owns the state hears of it as of any press. */
export const pressLabel = (panel: HTMLElement) => { document.getElementById(panel.getAttribute("aria-labelledby") ?? "")?.click(); };

/**
 * Calls `onHidden` when none of the elements is displayed any more while `active`. A drawer opened from a button
 * that only some layouts show (the menu button, "More") uses it to close when the window grows and the button leaves.
 */
export function useWhenHidden(elements: Array<HTMLElement | null>, active: boolean, onHidden: () => void): void {
  const callback = React.useRef(onHidden);
  callback.current = onHidden;
  React.useEffect(() => {
    const shown = elements.filter((el): el is HTMLElement => el !== null);
    if (!active || shown.length === 0) return;
    const check = () => { if (shown.every((el) => el.getClientRects().length === 0)) callback.current(); };
    const observer = new ResizeObserver(check);
    for (const el of shown) observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the elements are listed one by one
  }, [active, ...elements]);
}

/** Puts the focus on an element that is not a control, without a ring, and leaves it as it was once the focus moves on. */
export function focusPlace(el: HTMLElement): void {
  const added = !el.hasAttribute("tabindex");
  const outline = el.style.outline;
  if (added) el.tabIndex = -1;
  el.style.outline = "none";
  el.addEventListener("blur", () => { if (added) el.removeAttribute("tabindex"); el.style.outline = outline; }, { once: true });
  el.focus({ preventScroll: true });
}

/**
 * Where the focus starts in a dialog whose form can be filled in from words: in its first field, as in any other form, and not
 * on the button for that above it. On a touch screen, and wherever there is no such button, Base UI decides as always.
 */
export function useFirstField(): [React.RefCallback<HTMLElement>, (by: string) => HTMLElement | true] {
  const popup = React.useRef<HTMLElement | null>(null);
  const keep = React.useCallback((el: HTMLElement | null) => { popup.current = el; }, []);
  const start = React.useCallback((by: string) => {
    const fill = by === "touch" || popup.current?.contains(document.activeElement) ? null : popup.current?.querySelector("[data-adv-form-fill]");
    if (!fill) return true;
    const fields = popup.current!.querySelectorAll<HTMLElement>("[data-adv-dialog-body] :is(input,textarea,select,button,[tabindex='0']):not([type=hidden],[tabindex='-1'],:disabled)");
    return [...fields].find((el) => !fill.contains(el)) ?? true;
  }, []);
  return [keep, start];
}

/**
 * When a part leaves the page with the focus in it (a dismissed alert, the menu of a deleted row), the browser drops
 * the focus and a keyboard or screen reader starts again from the top. This hands it to the nearest element around
 * `place` that is still there. `inside` is what may hold the focus. With `only`, it goes to `place` itself or nowhere: a row
 * hands the focus to its table, but when the whole view was replaced the browser decides.
 */
export function useKeepPlace(inside: ElementRef<Element>, place: () => Element | null | undefined, only = false): void {
  useLayout(() => () => {
    if (!inside.current?.contains(document.activeElement)) return;
    const around: HTMLElement[] = [];
    for (let p = place() as HTMLElement | null | undefined; p && p !== document.body; p = only ? null : p.parentElement) around.push(p);
    /* Straight after the elements are gone, so that anything that opens in their place can still take the focus. */
    queueMicrotask(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      /* Not an element of the app's own: with the whole view replaced, the new one decides. */
      const next = around.find((el) => el.isConnected && el.matches('[class*="adv:"]'));
      if (next) focusPlace(next);
    });
  }, []);
}

/**
 * Keeps what Tab reaches clear of the bars around it, and the field a form goes to when it finds a fault. The room is set as scroll margins (base.css), and Safari's engine
 * leaves those out when the focus moves, though not when it is asked to scroll. Elsewhere this changes nothing.
 */
export function useTabClear<T extends HTMLElement>(): ElementRef<T> {
  const ref = React.useRef<T>(null);
  React.useEffect(() => {
    const place = ref.current;
    if (!place) return;
    let tabbed = false, frame = 0;
    /* The focus moves right after the key goes down, before any timer. (WebKit on Linux names Shift+Tab by its code only.) */
    const key = (event: KeyboardEvent) => { if (event.key === "Tab" || event.code === "Tab") go(); };
    const go = () => { tabbed = true; setTimeout(() => { tabbed = false; }); };
    const focus = (event: FocusEvent) => {
      if (!tabbed) return;
      const el = event.target as HTMLElement;
      cancelAnimationFrame(frame);
      /* The engine scrolls by itself in the first frame; this looks at the result. */
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => { if (document.activeElement === el) el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" }); }); });
    };
    window.addEventListener("keydown", key, true);
    place.addEventListener("submit", go, true);
    place.addEventListener("focusin", focus);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", key, true); place.removeEventListener("submit", go, true); place.removeEventListener("focusin", focus); };
  }, []);
  return ref;
}
