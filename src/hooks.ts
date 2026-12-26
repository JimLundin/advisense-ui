/** State, refs and handlers: what components of every kind use. Measuring, focus, contexts and what is on the page have files of their own. */
import * as React from "react";

/** A ref to an element, written so that it is the same type under React 18 and React 19. */
export type ElementRef<T> = { current: T | null };

export const useLayout = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * State that the app may own. With `value` given the component is controlled and only reports changes; without, it
 * keeps the state itself, starting from `initial`. `onChange` is called from the change itself in both cases.
 */
export function useControlled<T>(value: T | undefined, initial: T, onChange?: (next: T) => void): [T, (next: T) => void] {
  const [inner, setInner] = React.useState(initial);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = (next: T) => {
    if (!controlled) setInner(next);
    onChange?.(next);
  };
  return [current, set];
}

/** What a handler of the app returned, when it is work to wait for. A handler may return anything else, as `() => list.push(x)` does. */
export function promised(result: unknown): PromiseLike<unknown> | undefined {
  return typeof (result as PromiseLike<unknown> | undefined)?.then === "function" ? (result as PromiseLike<unknown>) : undefined;
}

/** Runs a handler of the app from a button that is busy until it is done. If it fails, the app says so where it keeps the error. */
export function useBusy(handler: (() => unknown) | undefined): [busy: boolean, run: () => void] {
  const [busy, setBusy] = React.useState(false);
  const here = React.useRef(true);
  React.useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  const done = () => { if (here.current) setBusy(false); };
  return [busy, () => { const work = promised(handler?.()); if (work) { setBusy(true); work.then(done, done); } }];
}

/** Whether a key pressed in a box of text sends it: Enter, where there is a mouse. On a touch screen it is a new line, as Shift+Enter is everywhere. */
export const sendsNow = (event: React.KeyboardEvent): boolean => event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && matchMedia("(pointer: fine)").matches;

/** One ref callback for several refs: a component that needs the element itself and also takes a ref from the app. */
export function useMergedRef<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
  const latest = React.useRef(refs);
  latest.current = refs;
  return React.useCallback((node: T | null) => {
    for (const ref of latest.current) {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<T | null>).current = node;
    }
  }, []);
}

/** The share of the box that the words get beside the buttons, under which more than one line of them gets a line of its own. */
const ENOUGH = 0.8;
/**
 * Whether the words stand over the buttons, across the whole box. They do from their second line on, where the buttons beside them
 * take much of the width: on a phone. It stays so until the field is empty, so that nothing goes back and forth at the end of a line.
 */
export function useWordsOver(field: ElementRef<HTMLTextAreaElement>, value: string, off: boolean): boolean {
  const [over, setOver] = React.useState(false);
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const row = field.current?.closest("[data-adv-write-row]");
    if (!row) return;
    /* In a row of another width it starts over from one line. */
    const observer = new ResizeObserver(([entry]) => { setWidth(Math.round(entry.contentRect.width)); });
    observer.observe(row);
    return () => observer.disconnect();
  }, [field, off]);
  useLayout(() => { setOver(false); }, [width]);
  useLayout(() => {
    const el = field.current, row = el?.closest("[data-adv-write-row]");
    if (off || !el || !row) return;
    if (!value) { setOver(false); return; }
    if (over || el.offsetWidth >= row.clientWidth * ENOUGH) return;
    const { lineHeight, paddingTop, paddingBottom } = getComputedStyle(el);
    if (el.scrollHeight - parseFloat(paddingTop) - parseFloat(paddingBottom) > parseFloat(lineHeight) * 1.5) setOver(true);
  }, [field, value, off, over, width]);
  return over && !off;
}

/** With less of the window than this covered, it is a toolbar of the browser and not a keyboard. */
export const KEYBOARD = 120;
/**
 * For what stands fixed or sticky at an edge of the window. A phone's keyboard comes over the page without making it smaller, so
 * the foot of a dialog would be under it. This gives the element what is left to see: --adv-seen (the height of it), --adv-seen-top
 * (how far down it begins) and --adv-under (what is covered below), and the attribute data-adv-keyboard. Without a keyboard none of
 * them is there. In a frame of another site a page isn't told of the keyboard; there the browser scrolls to what has the focus.
 */
export function useKeyboardRoom<T extends HTMLElement>(): React.RefCallback<T> {
  const stop = React.useRef<(() => void) | undefined>(undefined);
  return React.useCallback((el: T | null) => {
    stop.current?.();
    stop.current = undefined;
    const seen = window.visualViewport;
    if (!el || !seen) return;
    const names = ["--adv-seen", "--adv-seen-top", "--adv-under", "--adv-safe-bottom"];
    let was = 0;
    const look = () => {
      const whole = document.documentElement.clientHeight;
      /* Zoomed in, less is seen too. */
      const open = Math.abs(seen.scale - 1) < 0.05 && whole - seen.height > KEYBOARD;
      if (!open) for (const name of names) el.style.removeProperty(name);
      else [seen.height, seen.offsetTop, Math.max(0, whole - seen.height - seen.offsetTop), 0].forEach((px, i) => { el.style.setProperty(names[i], `${px}px`); });
      el.toggleAttribute("data-adv-keyboard", open);
      /* The browser scrolled to the field before there was less room. */
      const field = document.activeElement;
      if (open && was !== seen.height && field && el.contains(field)) field.scrollIntoView({ block: "nearest" });
      was = open ? seen.height : 0;
    };
    look();
    seen.addEventListener("resize", look);
    seen.addEventListener("scroll", look);
    stop.current = () => { seen.removeEventListener("resize", look); seen.removeEventListener("scroll", look); };
  }, []);
}

const PREFERENCE = "adv-preference";
/** Preferences where the browser keeps nothing (a sandboxed frame, a private window): for as long as the page is open. */
const unkept = new Map<string, boolean>();
/**
 * A choice of the person that is kept in this browser, for every app at this address. False until they choose. Another
 * window that is open follows.
 */
export function usePreference(name: string): [boolean, (next: boolean) => void] {
  const key = `adv-${name}`;
  const value = React.useSyncExternalStore(subscribePreference, () => {
    try { return unkept.get(key) ?? localStorage.getItem(key) === "1"; } catch { return unkept.get(key) ?? false; }
  }, () => false);
  const set = (next: boolean) => {
    try { localStorage.setItem(key, next ? "1" : "0"); unkept.delete(key); } catch { unkept.set(key, next); }
    window.dispatchEvent(new Event(PREFERENCE));
  };
  return [value, set];
}
function subscribePreference(changed: () => void) {
  window.addEventListener("storage", changed);
  window.addEventListener(PREFERENCE, changed);
  return () => { window.removeEventListener("storage", changed); window.removeEventListener(PREFERENCE, changed); };
}
