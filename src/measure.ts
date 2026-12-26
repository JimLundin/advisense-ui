/**
 * Measuring. A component uses these when the question is not "how wide am I?" (a container query
 * answers that) but "does my content fit?", which depends on what the app put in it.
 */
import * as React from "react";
import { useLayout, type ElementRef } from "./hooks";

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
export function onFontsLoaded(callback: () => void): () => void {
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

/** Whether the scrollbars of this browser have to be drawn from their -webkit- parts to look like ours (see base.css). */
function drawsBars(): boolean {
  if (!CSS.supports("selector(::-webkit-scrollbar)")) return false;
  if (!CSS.supports("scrollbar-width", "thin")) return true;
  const probe = document.createElement("div");
  Object.assign(probe.style, { position: "absolute", visibility: "hidden", width: "50px", height: "50px", overflow: "scroll" });
  document.body.append(probe);
  const room = probe.offsetWidth - probe.clientWidth;
  probe.remove();
  return room > 0;
}
let measured = false;
/** Marks the document when its scrollbars take up room, so that they are drawn without arrows. Every part that others stand in calls it; the first one measures. */
export function useScrollbars() {
  useLayout(() => {
    if (measured) return;
    measured = true;
    if (drawsBars()) document.documentElement.setAttribute("data-adv-bars", "");
  }, []);
}
