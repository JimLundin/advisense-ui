/** The lock on the look: what keeps an app's classes and styles out of every part, in the types and at runtime. */
import * as React from "react";

/**
 * Strips the styling hooks from a props type: apps choose variants and content, never the look. Base UI's `render`
 * prop is narrowed to an element (the function form could ignore the library's classes).
 */
export type Locked<T> = Omit<T, "className" | "style" | "render"> & (T extends { render?: unknown } ? { render?: React.ReactElement } : unknown);

/**
 * What an app may say about any part besides its own props: an id and `data-` attributes, for tests, analytics and links.
 * Parts that forward more than this take their element's attributes through Locked, which has both.
 */
export interface PartProps {
  id?: string;
  [data: `data-${string}`]: unknown;
}

/** Removes class and style from an element passed as `render`, so it can only choose the tag or the component. */
function bare(render: unknown): unknown {
  if (!React.isValidElement(render)) return undefined;
  const props = render.props as Record<string, unknown>;
  return "className" in props || "style" in props ? React.cloneElement(render, { className: undefined, style: undefined } as object) : render;
}

/**
 * The same lock at runtime. Every component passes the props it forwards through this, so a class or style that
 * reaches it anyway (plain JavaScript, a cast, a spread of untyped props, an element given as `render`) is dropped
 * instead of replacing the look. `also` names further styling hooks of a wrapped library (react-day-picker's
 * classNames, for example).
 */
export function own<T extends object>(props: T, also: readonly string[] = []): T {
  const out = { ...props } as Record<string, unknown>;
  delete out.className;
  delete out.style;
  if ("render" in out) { const r = bare(out.render); if (r === undefined) delete out.render; else out.render = r; }
  for (const key of also) delete out[key];
  return out as T;
}

/**
 * A Base UI part that the library re-exports without adding anything (a trigger, a close, a group): the same part
 * behind the lock. The ref is forwarded, so one trigger can still be rendered as another. `marks` tell the library's own styles which part it is.
 */
export function locked<P extends object>(Part: React.ElementType, name: string, marks?: Record<`data-adv-${string}`, string>) {
  const Wrapped = React.forwardRef<HTMLElement, Locked<P>>((props, ref) => React.createElement(Part, { ...own(props), ...marks, ref }));
  Wrapped.displayName = name;
  return Wrapped;
}
