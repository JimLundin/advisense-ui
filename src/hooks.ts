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
