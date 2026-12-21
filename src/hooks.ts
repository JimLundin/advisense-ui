/**
 * Shared measuring hooks. A component uses these when the question is not "how wide am I?" (a container query
 * answers that) but "does my content fit?", which depends on what the app put in it.
 */
import * as React from "react";

const useLayout = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * Whether a row's content fits on one line. Attach the ref to a non-wrapping flex row whose children don't shrink.
 * When the content overflows, `fits` turns false and the component shows its compact form; the width the content
 * needed is remembered, and `fits` turns true again once the row is at least that wide. `resetKey` restarts the
 * measurement when the content itself changes.
 */
export function useFits<T extends HTMLElement>(resetKey?: unknown): [React.RefObject<T>, boolean] {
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
    const check = () => {
      if (state.current) {
        if (el.scrollWidth > el.clientWidth + 1) {
          needed.current = el.scrollWidth;
          state.current = false;
          setFits(false);
        }
      } else if (el.clientWidth >= needed.current) {
        state.current = true;
        setFits(true);
        // The full row is back: make sure it really fits on the next frame.
        requestAnimationFrame(check);
      }
    };
    const observer = new ResizeObserver(check);
    observer.observe(el);
    check();
    return () => observer.disconnect();
  }, [resetKey]);
  return [ref, fits];
}

/** Which ends of a horizontally scrolling row have more content out of view. */
export type ScrollEdges = "none" | "start" | "end" | "both";

/** Tracks the hidden ends of a horizontal scroller, so it can fade the edge that has more behind it. */
export function useScrollEdges<T extends HTMLElement>(): [React.RefObject<T>, ScrollEdges] {
  const ref = React.useRef<T>(null);
  const [edges, setEdges] = React.useState<ScrollEdges>("none");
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
    for (const child of Array.from(el.children)) observer.observe(child);
    el.addEventListener("scroll", check, { passive: true });
    check();
    return () => { observer.disconnect(); el.removeEventListener("scroll", check); };
  }, []);
  return [ref, edges];
}
