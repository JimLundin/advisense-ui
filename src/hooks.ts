/**
 * Shared measuring hooks. A component uses these when the question is not "how wide am I?" (a container query
 * answers that) but "does my content fit?", which depends on what the app put in it.
 */
import * as React from "react";

/** A ref to an element, written so that it is the same type under React 18 and React 19. */
export type ElementRef<T> = { current: T | null };

export const useLayout = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * Whether a row's content fits on one line. Attach the ref to a non-wrapping flex row whose children don't shrink.
 * When the content overflows, `fits` turns false and the component shows its compact form; the width the content
 * needed is remembered, and `fits` turns true again once the row is at least that wide. The measurement restarts
 * when `resetKey` changes, when the web fonts arrive, and when a child of the row changes size by itself.
 */
export function useFits<T extends HTMLElement>(resetKey?: unknown): [ElementRef<T>, boolean] {
  const ref = React.useRef<T>(null);
  const [fits, setFits] = React.useState(true);
  const needed = React.useRef(0);
  const state = React.useRef(true);
  state.current = fits;
  useLayout(() => {
    const el = ref.current;
    if (!el) return;
    needed.current = 0;
    state.current = true;
    setFits(true);
    /* How far the content runs past the row, or under the part of the screen the device covers (base.css, --adv-edge-right). */
    const over = () => {
      const end = el.getBoundingClientRect().right - (parseFloat(getComputedStyle(el).getPropertyValue("--adv-edge-right")) || 0);
      return Math.max(el.scrollWidth - el.clientWidth, ...Array.from(el.children, (c) => (c.getClientRects().length ? c.getBoundingClientRect().right - end : 0)));
    };
    const check = () => {
      if (state.current) {
        const extra = over();
        if (extra > 1) {
          needed.current = el.clientWidth + Math.ceil(extra);
          state.current = false;
          setFits(false);
        }
      } else if (el.clientWidth >= needed.current) {
        state.current = true;
        setFits(true);
        // The full row is back: make sure it really fits on the next frame.
        frame = requestAnimationFrame(check);
      }
    };
    let frame = 0;
    /* Start over: the content changed width by itself (the web fonts arrived). */
    const restart = () => { needed.current = 0; state.current = true; setFits(true); frame = requestAnimationFrame(check); };
    const observer = new ResizeObserver(check);
    observer.observe(el);
    /* The row's own size says nothing about its content, so watch the children too, and the fonts. */
    const content = new ResizeObserver(() => { if (state.current) check(); });
    for (const child of Array.from(el.children)) content.observe(child);
    const forget = onFontsLoaded(restart);
    check();
    return () => { forget(); cancelAnimationFrame(frame); observer.disconnect(); content.disconnect(); };
  }, [resetKey]);
  return [ref, fits];
}

/**
 * Calls back each time web fonts arrive. `document.fonts.ready` is not enough: a font is fetched when the first text in it
 * is laid out, and until then `ready` belongs to the fonts before it.
 */
function onFontsLoaded(callback: () => void): () => void {
  document.fonts?.addEventListener("loadingdone", callback);
  return () => document.fonts?.removeEventListener("loadingdone", callback);
}

/** Smallest size useFitText goes to, as a share of the text's own size. Under it the text breaks instead. */
const SMALLEST_FIT = 0.4;
/**
 * Makes a short text (a key figure) smaller when its longest word is wider than its place. Attach the ref to a block
 * whose font size is multiplied by --adv-fit. Words are measured unbroken, so a number is never split while it can shrink.
 */
export function useFitText<T extends HTMLElement>(content: unknown): ElementRef<T> {
  const ref = React.useRef<T>(null);
  useLayout(() => {
    const el = ref.current;
    const place = el?.parentElement;
    if (!el || !place) return;
    let width = -1;
    const measure = () => {
      width = place.clientWidth || place.getBoundingClientRect().width;
      el.style.removeProperty("--adv-fit");
      el.style.setProperty("overflow-wrap", "normal", "important");
      const over = () => el.scrollWidth > el.clientWidth;
      const set = (share: number) => el.style.setProperty("--adv-fit", String(share));
      if (over()) {
        let fit = Math.floor((el.clientWidth / el.scrollWidth) * 98) / 100;
        set(Math.max(SMALLEST_FIT, fit));
        /* Where letters are rounded to whole pixels (font hinting), small text is wider than its share. Go on until it fits. */
        while (over() && fit > SMALLEST_FIT) set(Math.max(SMALLEST_FIT, (fit = Math.round((fit - 0.02) * 100) / 100)));
      }
      el.style.removeProperty("overflow-wrap");
    };
    const observer = new ResizeObserver(() => { if ((place.clientWidth || place.getBoundingClientRect().width) !== width) measure(); });
    observer.observe(place);
    const forget = onFontsLoaded(measure);
    measure();
    return () => { forget(); observer.disconnect(); };
  }, [content]);
  return ref;
}

/** Which ends of a horizontally scrolling row have more content out of view. */
export type ScrollEdges = "none" | "start" | "end" | "both";

/** Tracks the hidden ends of a horizontal scroller, so it can fade the edge that has more behind it. The last value is false until the row has been measured. */
export function useScrollEdges<T extends HTMLElement>(): [ElementRef<T>, ScrollEdges, boolean] {
  const ref = React.useRef<T>(null);
  const [edges, setEdges] = React.useState<ScrollEdges>("none");
  const [measured, setMeasured] = React.useState(false);
  useLayout(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      const start = el.scrollLeft > 1;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setEdges(start && end ? "both" : start ? "start" : end ? "end" : "none");
    };
    const observer = new ResizeObserver(check);
    observer.observe(el);
    const watch = () => { for (const child of Array.from(el.children)) observer.observe(child); check(); };
    /* Tabs that come or go change what is hidden, but not the size of the row. */
    const list = new MutationObserver(watch);
    list.observe(el, { childList: true });
    el.addEventListener("scroll", check, { passive: true });
    watch();
    setMeasured(true);
    return () => { observer.disconnect(); list.disconnect(); el.removeEventListener("scroll", check); };
  }, []);
  return [ref, edges, measured];
}

/**
 * The element of the AppShell a component is inside, if any. Parts that leave the page through a portal but still
 * belong to the frame (toasts) read the shell's insets and theme from it instead of guessing them.
 */
export const ShellRootContext = React.createContext<HTMLElement | null>(null);

/** The elements of one kind that are on the page now, for a part that is drawn away from them and has to know where they are. */
function presence() {
  let all: readonly HTMLElement[] = [];
  const listeners = new Set<() => void>();
  const set = (next: readonly HTMLElement[]) => { all = next; for (const notify of listeners) notify(); };
  return {
    add: (el: HTMLElement) => { set([...all, el]); return () => set(all.filter((other) => other !== el)); },
    subscribe: (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; },
    all: () => all,
  };
}
const none: readonly HTMLElement[] = [];

/* So that a part of the frame placed beside AppShell instead of in it still finds one. */
const shells = presence();

/** Announces a shell's element while it is mounted. AppShell calls it. */
export function useRegisterShell(root: HTMLElement | null): void {
  useLayout(() => (root ? shells.add(root) : undefined), [root]);
}

/** The shell a component is in, or else the first one on the page. */
export function useShell(): HTMLElement | null {
  const around = React.useContext(ShellRootContext);
  const first = React.useSyncExternalStore(shells.subscribe, () => shells.all()[0] ?? null, () => null);
  return around ?? first;
}

/* The bars that content keeps at the foot of the screen, which toasts stay clear of. */
const bars = presence();

/** Announces a bar at the foot of the screen while it is mounted. ActionBar and MessageBar call it. */
export function useRegisterBar(bar: ElementRef<HTMLElement>): void {
  useLayout(() => (bar.current ? bars.add(bar.current) : undefined), [bar]);
}

/** The bars at the foot of the screen that are on the page now, shown or not. */
export function useBars(): readonly HTMLElement[] {
  return React.useSyncExternalStore(bars.subscribe, bars.all, () => none);
}

/** The height of an element, kept up to date, also when it appears later. For content the library did not size itself (a custom header). */
export function useHeight(): [React.RefCallback<HTMLElement>, number | undefined] {
  const [el, setEl] = React.useState<HTMLElement | null>(null);
  const [height, setHeight] = React.useState<number>();
  useLayout(() => {
    if (!el) return;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    setHeight(el.offsetHeight);
    return () => observer.disconnect();
  }, [el]);
  return [setEl, height];
}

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

/** True inside a Field. Parts that behave differently there (a checkbox with its own label) read it. */
export const InFieldContext = React.createContext(false);

/**
 * True where rows reach the edges of their place and bring the gutter themselves: straight in AppShell or in the list pane
 * of a SplitView. False everywhere else, where the place has an edge of its own (a Page, a Section, a dialog) and the
 * text of a row lines up with it. The place decides, so a List never asks what it is in.
 */
export const EdgeRowsContext = React.createContext(false);

/** A box to write in (Textarea, MessageBar), as a control placed in it sees it: Dictation writes in it and follows its size. */
export interface TextBox {
  box: ElementRef<HTMLTextAreaElement>;
  /** Nothing can be written now. */
  off: boolean;
  /** Tells the box what the control in it needs: its place while someone speaks ("busy"), a line for a message ("problem"). */
  onDictation: (state: DictationState) => void;
}
export type DictationState = "ready" | "busy" | "problem";
export const TextBoxContext = React.createContext<TextBox | null>(null);

/** True above the box of a MessageBar while there is something in it to send. Answers put their buttons away then. */
export const UnsentContext = React.createContext(false);

/** True inside a ButtonGroup: each Button joins its neighbours. */
export const JoinedContext = React.createContext(false);

/**
 * True directly inside the frame of a dialog or sheet (beside its header, body and footer), false again in the body.
 * A Form there wraps the body and the footer, so it has to pass the frame's height on to them.
 */
export const OverlayFrameContext = React.createContext(false);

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
 * Keeps what Tab reaches clear of the bars around it. The room is set as scroll margins (base.css), and Safari's engine
 * leaves those out when Tab moves the focus, though not when it is asked to scroll. Elsewhere this changes nothing.
 */
export function useTabClear<T extends HTMLElement>(): ElementRef<T> {
  const ref = React.useRef<T>(null);
  React.useEffect(() => {
    const place = ref.current;
    if (!place) return;
    let tabbed = false, frame = 0;
    /* The focus moves right after the key goes down, before any timer. (WebKit on Linux names Shift+Tab by its code only.) */
    const key = (event: KeyboardEvent) => { if (event.key === "Tab" || event.code === "Tab") { tabbed = true; setTimeout(() => { tabbed = false; }); } };
    const focus = (event: FocusEvent) => {
      if (!tabbed) return;
      const el = event.target as HTMLElement;
      cancelAnimationFrame(frame);
      /* The engine scrolls by itself in the first frame; this looks at the result. */
      frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => { if (document.activeElement === el) el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" }); }); });
    };
    window.addEventListener("keydown", key, true);
    place.addEventListener("focusin", focus);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("keydown", key, true); place.removeEventListener("focusin", focus); };
  }, []);
  return ref;
}

/** The element that scrolls `el`: the nearest scrolling ancestor, or the page. */
export function scrollerOf(el: HTMLElement): HTMLElement {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  return document.documentElement;
}

/**
 * The height that makes an element fill what its place has left: the window (or the scrolling panel it is in) less
 * everything above and below it there, whatever the app put around it (a banner, tabs, page padding). Undefined until
 * measured. The answer is a CSS length, so in the page it follows the window without measuring again.
 */
export function useFillHeight<T extends HTMLElement>(): [ElementRef<T>, string | undefined] {
  const ref = React.useRef<T>(null);
  const [height, setHeight] = React.useState<string>();
  useLayout(() => {
    const el = ref.current;
    if (!el) return;
    const scroller = scrollerOf(el);
    const inPage = scroller === document.documentElement;
    const observer = new ResizeObserver(() => measure());
    const measure = () => {
      const view = scroller.clientHeight;
      if (!view) return;
      /* As tall as the view, the element is sure to overflow it, and the overflow is what the rest takes up. */
      const inner = Array.from(el.children, (c) => [c, c.scrollTop] as const);
      const outer = scroller.scrollTop;
      el.style.setProperty("height", `${view}px`, "important");
      const rest = scroller.scrollHeight - view;
      el.style.removeProperty("height");
      for (const [c, top] of inner) if (c.scrollTop !== top) c.scrollTop = top;
      if (scroller.scrollTop !== outer) scroller.scrollTop = outer;
      setHeight(inPage ? `calc(100dvh - ${rest}px)` : `${view - rest}px`);
      /* What is around it can change size, come or go: watch it at every level up to the scroller. */
      for (let p: HTMLElement = el; p !== scroller && p.parentElement; p = p.parentElement) {
        observer.observe(p.parentElement);
        for (const s of Array.from(p.parentElement.children)) if (s !== p) observer.observe(s);
      }
    };
    measure();
    return () => observer.disconnect();
  }, []);
  return [ref, height];
}
