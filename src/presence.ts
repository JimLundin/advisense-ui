/** Which shells and foot bars are on the page now, for the parts that are drawn away from them. */
import * as React from "react";
import { ShellRootContext } from "./contexts";
import { useLayout, type ElementRef } from "./hooks";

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

/** Announces a bar at the foot of the screen while it is mounted. ActionBar, MessageBar and what fills in a Form call it. `on`: it is one now. */
export function useRegisterBar(bar: ElementRef<HTMLElement>, on = true): void {
  useLayout(() => (on && bar.current ? bars.add(bar.current) : undefined), [bar, on]);
}

/** The bars at the foot of the screen that are on the page now, shown or not. */
export function useBars(): readonly HTMLElement[] {
  return React.useSyncExternalStore(bars.subscribe, bars.all, () => none);
}
