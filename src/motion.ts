/**
 * The half of the movements that has to measure: where something was, how tall it was, what was pressed. The rest is
 * in styles/motion.css. All of it goes through `run`, so there is one place for the speed and for less motion. Where a
 * browser has no Web Animations, or a test has no browser, things are where they belong at once.
 */
import * as React from "react";
import { useLayout, type ElementRef } from "./hooks";
import { onFontsLoaded, scrollerOf } from "./measure";

/** The springs of tokens.json. */
type Spring = "move" | "quick" | "open" | "edge";

/** Whether nothing may move: the reader asks for less motion, or there is nothing here that can. */
const still = () => typeof Element.prototype.animate !== "function" || typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches;

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(`--adv-${name}`).trim();
/** Time in ms, from a token. A minifier may have written it in seconds. */
const time = (name: string) => { const value = token(name); return parseFloat(value) * (/\dms$/.test(value) ? 1 : 1000) || 0; };

function run(el: Element, frames: Keyframe[], spring: Spring): Animation {
  return el.animate(frames, { duration: time(`motion-${spring}`), easing: token(`motion-${spring}-ease`) || "ease-out" });
}
const onItsWay = (a: Animation | undefined) => a !== undefined && a.playState !== "finished" && a.playState !== "idle";
const fadeIn = (el: Element, delay = 0) => { el.animate([{ opacity: 0 }, {}], { duration: time("duration-fast"), delay, easing: "ease-out", fill: "backwards" }); };

/** What the motion itself adds for a moment. It is not content: not read, not reached, not counted as a change. */
const PASSING = "data-adv-passing";
const passing = (node: Node) => node instanceof Element && node.hasAttribute(PASSING);
function pass(el: HTMLElement): void {
  el.setAttribute(PASSING, "");
  el.setAttribute("aria-hidden", "true");
  el.inert = true;
  /* Nothing on the page may find it, and a radio button in it may not answer for the ones that stay. */
  for (const part of [el, ...el.querySelectorAll("[id],[name]")]) { part.removeAttribute("id"); part.removeAttribute("name"); }
}
/** Styles that hold against the classes of a part, which are all important. */
const place = (el: HTMLElement, styles: Record<string, string>) => { for (const [name, value] of Object.entries(styles)) el.style.setProperty(name, value, "important"); };
/** Changes to the content, without what the motion did. */
const changes = (records: MutationRecord[]) => records.filter((r) => !(r.target as Element).closest(`[${PASSING}]`) && (r.type === "attributes" || [...r.addedNodes, ...r.removedNodes].some((n) => !passing(n))));

/** A ref that does something for as long as the element is there. `start` is called before the element is first painted, and returns how to stop. */
function useWhileHere<T extends HTMLElement>(start: (el: T) => () => void): React.RefCallback<T> {
  const stop = React.useRef<(() => void) | undefined>(undefined);
  const latest = React.useRef(start);
  return React.useCallback((el: T | null) => {
    stop.current?.();
    stop.current = el ? latest.current(el) : undefined;
  }, []);
}

/**
 * Looks at something that has just become shorter (or at what is in it) without the page noticing: for that moment the page is shorter
 * too, and someone at its end would be moved up at once. `tall` is the height it had. Returns how to put the page back, for when it has that height again.
 */
function unnoticed(el: HTMLElement, tall: number): () => void {
  const scroller = scrollerOf(el);
  /* With the height it had, nothing has moved yet. */
  const own = [el.style.getPropertyValue("height"), el.style.getPropertyPriority("height")] as const;
  place(el, { height: `${tall}px` });
  const top = scroller.scrollTop;
  el.style.setProperty("height", ...own);
  return () => { if (scroller.scrollTop < top) scroller.scrollTop = top; };
}

/* ---------- What was pressed ---------- */

let pressed: { el: Element; box: DOMRect; at: number } | undefined;
let listening = false;
/**
 * Remembers what was last pressed, with a pointer or a key. A dialog grows from there, also when the app opens it itself
 * from the press. Called by the roots of what grows, which are on the page before anything is pressed.
 */
export function useOpener(): void {
  React.useEffect(() => {
    if (listening) return;
    listening = true;
    /* A key forgets the last press: a shortcut is not a place. Enter and Space on a button come back as a click. */
    document.addEventListener("keydown", () => { pressed = undefined; }, true);
    document.addEventListener("click", (event) => {
      const el = event.target instanceof Element ? event.target.closest("button,a,[role]") : null;
      pressed = el ? { el, box: el.getBoundingClientRect(), at: event.timeStamp } : undefined;
    }, true);
  }, []);
}

/** How long after a press a dialog still belongs to it. */
const SOON = 1000;
/** The smallest a dialog starts, as a share of its width. */
const SMALLEST = 0.12;
/** Tells a dialog where to grow from and go back to (move-dialog in motion.css): what was pressed just now. */
export function useGrowth<T extends HTMLElement>(): React.RefCallback<T> {
  return useWhileHere<T>((el) => {
    const from = pressed && performance.now() - pressed.at < SOON && pressed.box.width > 0 ? pressed : undefined;
    if (!from) return () => {};
    const names = ["--adv-from-x", "--adv-from-y", "--adv-from-scale"] as const;
    const start = (box: DOMRect) => {
      /* Its own place, without the shift and the scale it starts with. */
      const frame = (el.offsetParent ?? document.body).getBoundingClientRect();
      const x = frame.left + el.offsetLeft + el.offsetWidth / 2;
      const y = frame.top + el.offsetTop + el.offsetHeight / 2;
      const values = [`${box.left + box.width / 2 - x}px`, `${box.top + box.height / 2 - y}px`, String(Math.max(SMALLEST, Math.min(1, box.width / el.offsetWidth)))];
      names.forEach((name, i) => el.style.setProperty(name, values[i]));
    };
    start(from.box);
    /* A window of another size has it elsewhere. If it has gone (the item of a menu), the dialog goes as one that nothing opened. */
    const again = () => {
      if (from.el.getClientRects().length) start(from.el.getBoundingClientRect());
      else for (const name of names) el.style.removeProperty(name);
    };
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  });
}

/* ---------- One thing in several shapes ---------- */

/**
 * A surface that is a pill at one moment and a box at the next: it goes from the size it had to the size it gets, and what it holds
 * now comes in. `key` names the shape. The surface may have no size of its own in its classes, and holds one child.
 */
export function useMorph<T extends HTMLElement>(key: string): ElementRef<T> {
  const ref = React.useRef<T>(null);
  const seen = React.useRef<{ width: number; height: number } | undefined>(undefined);
  const shape = React.useRef(key);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const size = new ResizeObserver(() => { seen.current = { width: el.offsetWidth, height: el.offsetHeight }; });
    size.observe(el);
    return () => size.disconnect();
  }, []);
  useLayout(() => {
    const el = ref.current, from = seen.current;
    if (shape.current === key) return;
    shape.current = key;
    const inner = el?.firstElementChild as HTMLElement | null | undefined;
    if (!el || !inner || !from) return;
    if (still()) { fadeIn(inner); return; }
    const back = unnoticed(el, from.height);
    const to = { width: el.offsetWidth, height: el.offsetHeight }, wide = inner.offsetWidth;
    /* What is in it has its place at once and is uncovered: it stands at the foot, in the middle. */
    place(inner, { position: "absolute", bottom: "0", left: "50%", width: `${wide}px`, translate: "-50% 0" });
    place(el, { overflow: "clip" });
    fadeIn(inner);
    const px = (b: typeof to) => ({ width: `${b.width}px`, height: `${b.height}px` });
    const moving = run(el, [px(from), px(to)], "open");
    back();
    const end = () => { moving.onfinish = null; moving.cancel(); for (const name of ["position", "bottom", "left", "width", "translate"]) inner.style.removeProperty(name); el.style.removeProperty("overflow"); };
    moving.onfinish = end;
    return end;
  }, [key]);
  return ref;
}

/** What was filled in comes in one after the other, from the top. `marks` are the signs beside their labels. */
export function arrive(marks: Element[]): void {
  if (still()) return;
  marks.forEach((mark, i) => {
    const field = mark.closest("[data-adv-field],fieldset,label");
    const parts = field?.matches("label") && !field.parentElement?.matches("[data-adv-field]") ? [field] : [...(field?.closest("[data-adv-field],fieldset")?.children ?? [])].slice(1);
    for (const part of parts) part.animate([{ opacity: 0, translate: "0 8px" }, {}], { duration: time("motion-move"), easing: token("motion-move-ease") || "ease-out", delay: Math.min(i * 60, 600), fill: "backwards" });
  });
}

/* ---------- Heights ---------- */

/** Goes from one height to another, cutting off what doesn't fit yet. */
function toHeight(el: HTMLElement, from: number, to: number, foot = false): Animation {
  el.style.overflowY = "clip";
  el.setAttribute("data-adv-resizing", "");
  /* What stands on a foot has something against its upper side that follows by scrolling: whole pixels, and never past the end. */
  if (foot) {
    el.style.height = "round(var(--adv-tall), 1px)";
    /* The browser may lay out the page once between the end of the movement and the news of it. Without a height it was shorter then, and stayed scrolled up. */
    el.style.setProperty("--adv-tall", `${to}px`);
  }
  const moving = foot ? run(el, [{ "--adv-tall": `${from}px` }, { "--adv-tall": `${to}px` }], "edge") : run(el, [{ height: `${from}px` }, { height: `${to}px` }], "move");
  moving.onfinish = () => atHeight(el, moving);
  return moving;
}
/** Ends that, and leaves the surface at the height of its content. */
function atHeight(el: HTMLElement, moving: Animation | undefined): void {
  moving?.cancel();
  el.style.removeProperty("overflow-y");
  el.style.removeProperty("height");
  el.style.removeProperty("--adv-tall");
  el.removeAttribute("data-adv-resizing");
}

/** What a surface held until now, fading out before what it holds instead comes in, so that it is not empty at once. It is the part React has let go of. */
function fadeOver(el: HTMLElement, old: HTMLElement): void {
  const inside = getComputedStyle(el);
  pass(old);
  /* A name, a field or a message may not be there twice, not for a moment either. */
  old.removeAttribute("id");
  for (const part of old.querySelectorAll("[id], [role=status]")) { part.removeAttribute("id"); part.removeAttribute("role"); }
  for (const field of old.querySelectorAll("input, textarea, select")) field.remove();
  place(old, { position: "absolute", top: inside.paddingTop, left: inside.paddingLeft, right: inside.paddingRight, margin: "0" });
  el.append(old);
  const leaving = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: time("duration-appear"), easing: "ease-out", fill: "forwards" });
  leaving.onfinish = () => old.remove();
}

/** More parts than this are not one change but another content. */
const MANY = 20;
/**
 * A surface goes to its new height when parts of its content come or go, instead of jumping, and what is new in it fades
 * in. Attach the ref to the surface; it must not have a height of its own. Text that grows as it is typed is left alone.
 * `foot`: it stands on its lower edge, with something lying against the upper one. `swaps`: it can hold one thing and then
 * another, and the first fades out over the second.
 */
export function useSmoothHeight<T extends HTMLElement>({ foot = false, swaps = false } = {}): React.RefCallback<T> {
  return useWhileHere<T>((el) => {
    if (typeof ResizeObserver === "undefined") return () => {};
    /* The height one sees now, halfway through a movement too: another change starts from there. */
    let seen = el.offsetHeight;
    let moving: Animation | undefined;
    let way = { from: 0, to: 0 };
    const size = new ResizeObserver(() => { seen = el.offsetHeight; });
    size.observe(el);
    const content = new MutationObserver((records) => {
      const real = changes(records);
      if (!real.length || still()) return;
      const from = seen;
      const wasMoving = onItsWay(moving);
      const gone = moving?.currentTime ?? 0;
      if (wasMoving) atHeight(el, moving);
      /* What stands on a foot is moved by the page itself. */
      const back = foot ? undefined : unnoticed(el, from);
      const to = el.offsetHeight;
      /* Content that keeps changing without another height (a recording, a counter) doesn't hold it up. */
      if (wasMoving && Math.abs(way.to - to) < 1) { moving = toHeight(el, way.from, to, foot); moving.currentTime = gone; return; }
      if (Math.abs(from - to) < 2) return;
      const fresh = real.flatMap((r) => (r.type === "attributes" ? [r.target] : [...r.addedNodes])).filter((n): n is HTMLElement => n instanceof HTMLElement && !passing(n) && n.getClientRects().length > 0);
      const old = real.find((r) => r.target === el && r.removedNodes.length === 1 && r.removedNodes[0] instanceof HTMLElement && !r.removedNodes[0].isConnected)?.removedNodes[0];
      const instead = swaps && fresh.length > 0 && old;
      if (instead) fadeOver(el, old as HTMLElement);
      /* Two texts are never read through each other: the new one waits until the old one is gone. */
      if (!wasMoving && fresh.length <= MANY) fresh.forEach((part) => fadeIn(part, instead ? time("duration-appear") : 0));
      way = { from, to };
      moving = toHeight(el, from, to, foot);
      back?.();
    });
    content.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "data-adv-folded"] });
    return () => { size.disconnect(); content.disconnect(); };
  });
}

/* ---------- Rows ---------- */

/**
 * The rows of a list go to their new places when one comes, goes or moves. A new row fades in, and one that left fades out
 * where it stood. Attach the ref to the list, which has to be positioned (`relative`).
 */
export function useMovingRows<T extends HTMLElement>(): React.RefCallback<T> {
  return useWhileHere<T>((list) => {
    if (typeof ResizeObserver === "undefined") return () => {};
    const rows = () => [...list.children].filter((c): c is HTMLElement => c instanceof HTMLElement && !passing(c));
    let places = new Map<HTMLElement, number>();
    let seen = 0;
    const note = () => { places = new Map(rows().map((row) => [row, row.offsetTop])); };
    const look = () => { seen = list.offsetHeight; note(); };
    const moves = new WeakMap<Element, Animation>();
    let moving: Animation | undefined;
    look();
    const content = new MutationObserver((records) => {
      if (!changes(records).length) return;
      const before = places;
      const from = seen;
      if (onItsWay(moving)) atHeight(list, moving);
      const back = unnoticed(list, from);
      note();
      const to = list.offsetHeight;
      const kept = [...places.keys()].some((row) => before.has(row));
      /* Another content, or the first: it is simply there. */
      if (still() || !kept) return;
      const top = list.getBoundingClientRect().top;
      const inSight = (y: number) => top + y > -innerHeight / 2 && top + y < innerHeight * 1.5;
      for (const [row, now] of places) {
        const was = before.get(row);
        if (was === undefined) { if (inSight(now)) fadeIn(row); continue; }
        const shift = onItsWay(moves.get(row)) ? new DOMMatrix(getComputedStyle(row).transform).m42 : 0;
        moves.get(row)?.cancel();
        const by = was + shift - now;
        if (Math.abs(by) > 0.5 && (inSight(now) || inSight(was + shift))) moves.set(row, run(row, [{ transform: `translateY(${by}px)` }, { transform: "none" }], "move"));
      }
      for (const node of new Set(records.flatMap((r) => [...r.removedNodes]))) {
        const was = node instanceof HTMLElement && !node.isConnected ? before.get(node) : undefined;
        if (was === undefined || !inSight(was)) continue;
        /* React is done with it, so it can be shown for one moment more. First in the list, where it is nobody's last row. */
        const row = node as HTMLElement;
        pass(row);
        place(row, { position: "absolute", left: "0", right: "0", top: `${was}px`, margin: "0" });
        list.prepend(row);
        run(row, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.96 }], "quick").onfinish = () => row.remove();
      }
      if (Math.abs(from - to) >= 2 && Math.abs(from - to) < innerHeight) { moving = toHeight(list, from, to); back(); }
    });
    content.observe(list, { childList: true });
    const size = new ResizeObserver(look);
    size.observe(list);
    return () => { content.disconnect(); size.disconnect(); };
  });
}

/* ---------- Something between the blocks of a page ---------- */

/** What makes and gives back its own room: an Alert, the message under a Field. */
const ROOM = "data-adv-room";
/**
 * An Alert that comes or goes, or the message under a field, pushes what is below it down or lets it up smoothly, instead of
 * moving the page away from under the finger that pressed. Attach the ref to the Page. The room is made with a margin, so
 * everything below follows by itself, in whatever it stands. Dialogs do it for themselves (useSmoothHeight).
 */
export function useRooms<T extends HTMLElement>(): React.RefCallback<T> {
  return useWhileHere<T>((page) => {
    const isRoom = (node: Node): node is HTMLElement => node instanceof HTMLElement && node.hasAttribute(ROOM) && !passing(node);
    /** From no room at all, with the space to the next block, to all of it. */
    const room = (el: HTMLElement): Keyframe[] | undefined => {
      const around = getComputedStyle(el.parentElement!);
      /* In a row it takes no room of its own from what is below. */
      if (!el.offsetHeight || (around.display.endsWith("flex") && around.flexDirection.startsWith("row"))) return;
      const gap = around.display.endsWith("flex") || around.display.endsWith("grid") ? parseFloat(around.rowGap) || 0 : 0;
      return [{ marginBottom: `${-el.offsetHeight - gap}px`, clipPath: "inset(0 -9px 100% -9px)", opacity: 0 }, { marginBottom: getComputedStyle(el).marginBottom, clipPath: "inset(0 -9px 0% -9px)", opacity: 1 }];
    };
    const content = new MutationObserver((records) => {
      const mine = records.filter((r) => [...r.addedNodes, ...r.removedNodes].some(isRoom));
      if (!mine.length || still()) return;
      for (const r of mine) {
        /* One message instead of another is no change of place. */
        const swapped = mine.some((o) => o.target === r.target && o !== r && (o.addedNodes.length > 0) !== (r.addedNodes.length > 0));
        if (swapped || !r.target.isConnected) continue;
        for (const el of r.addedNodes) {
          const frames = isRoom(el) && el.isConnected ? room(el) : undefined;
          if (frames) run(el as HTMLElement, frames, "edge");
        }
        /* It was between two others, or beside one, and they are still there: it went, and not the page around it. */
        const before = r.previousSibling, after = r.nextSibling;
        if (r.addedNodes.length || !(before ?? after) || (before && before.parentNode !== r.target) || (after && after.parentNode !== r.target)) continue;
        for (const el of r.removedNodes) {
          if (!isRoom(el) || el.isConnected) continue;
          /* React is done with it, so it can be shown for one moment more, where it was. */
          pass(el);
          el.removeAttribute("role");
          r.target.insertBefore(el, after);
          const frames = room(el);
          if (frames) run(el, frames.reverse(), "edge").onfinish = () => el.remove(); else el.remove();
        }
      }
    });
    content.observe(page, { childList: true, subtree: true });
    return () => content.disconnect();
  });
}

/* ---------- A conversation ---------- */

/** An open Question that is answered in the box of a MessageBar. */
const JOINS = "[data-adv-joins]";
/**
 * What is said in a conversation comes up from the box, and what is above it makes room, instead of everything being somewhere else at
 * once. A Question that goes when it is answered goes down into the box it lay against. `foot` is the MessageBar, the last part of its
 * Page. Used after what keeps the conversation at its end: this looks at where the page is once that is done.
 */
export function useConversation(foot: ElementRef<HTMLElement>): void {
  React.useEffect(() => {
    const bar = foot.current, page = bar?.parentElement;
    if (!bar || !page || typeof ResizeObserver === "undefined") return;
    let scroller = scrollerOf(bar);
    const parts = () => [...page.children].filter((c): c is HTMLElement => c instanceof HTMLElement && c !== bar && !passing(c));
    /* Where each part stands in the page, and how far the page is scrolled: as last seen. Not measured while someone scrolls. */
    let places = new Map<HTMLElement, { top: number; height: number }>(), scrolled = 0, tall = 0;
    let waiting: { frame: number; places: typeof places; scrolled: number } | undefined;
    const moves = new WeakMap<Element, Animation>();
    /* What comes from further down makes no room there: else the page could be scrolled past its end, and the box would leave its place. */
    let away = 0;
    const holdEnd = (moving: Animation) => {
      away += 1;
      page.style.setProperty("overflow-y", "clip", "important");
      const done = () => { away -= 1; if (away === 0) page.style.removeProperty("overflow-y"); };
      moving.finished.then(done, done);
    };
    const look = () => {
      scroller = scrollerOf(bar);
      places = new Map(parts().map((part) => [part, { top: part.offsetTop, height: part.offsetHeight }]));
      scrolled = scroller.scrollTop;
      tall = page.offsetHeight;
    };
    const go = () => {
      const before = waiting!;
      cancelAnimationFrame(before.frame);
      waiting = undefined;
      look();
      const kept = [...places.keys()].filter((part) => before.places.has(part));
      const fresh = [...places.keys()].filter((part) => !before.places.has(part));
      /* Another conversation, or the first: it is simply there. */
      if (!kept.length || !bar.getClientRects().length || fresh.length > MANY) return;
      const view = scroller.clientHeight;
      /* From the place in the page to the place on the screen. */
      const now = (page.offsetParent ?? document.body).getBoundingClientRect().top - (page.offsetParent === scroller ? scrolled : 0);
      const inSight = ({ top, height }: { top: number; height: number }, shift = 0) => now + top + shift < innerHeight && now + top + height + shift > 0;
      const slide = (part: HTMLElement, by: number) => {
        moves.get(part)?.cancel();
        const moving = run(part, [{ transform: `translateY(${by}px)` }, { transform: "none" }], "edge");
        moves.set(part, moving);
        holdEnd(moving);
      };
      let last = 0;
      const shifts = new Map<HTMLElement, number>();
      for (const [part, at] of places) {
        const was = before.places.get(part);
        if (was) last = was.top - before.scrolled - (at.top - scrolled);
        shifts.set(part, last);
      }
      const calm = still();
      for (const [part, by] of shifts) {
        const at = places.get(part)!;
        const isNew = !before.places.has(part);
        if (isNew && inSight(at)) fadeIn(part);
        /* A Question that lies against the box is measured by its place (joining.ts). Further than one can see is not a way one can follow. */
        if (calm || part.matches(JOINS) || part.querySelector(JOINS) || Math.abs(by) > view) continue;
        const from = by + (onItsWay(moves.get(part)) ? new DOMMatrix(getComputedStyle(part).transform).m42 : 0);
        const way = isNew && Math.abs(from) < RISE ? RISE : from;
        if (Math.abs(way) > 0.5 && (inSight(at) || inSight(at, way))) slide(part, way);
      }
    };
    const content = new MutationObserver((records) => {
      const mine = records.flatMap((r) => [...r.addedNodes, ...r.removedNodes]).filter((n) => n instanceof HTMLElement && !passing(n) && !n.hasAttribute(ROOM));
      if (!mine.length) return;
      for (const node of mine) if (!node.isConnected) intoBox(node as HTMLElement, bar);
      /* The page is put at its end once it has its new height. Where that stays the same, nobody does. */
      waiting ??= { places, scrolled, frame: requestAnimationFrame(() => { if (waiting && page.offsetHeight === tall) go(); }) };
    });
    look();
    content.observe(page, { childList: true });
    const size = new ResizeObserver(() => { if (waiting) go(); else look(); });
    size.observe(page);
    const follow = (event: Event) => { if ((event.target === document ? document.documentElement : event.target) === scroller) scrolled = scroller.scrollTop; };
    document.addEventListener("scroll", follow, { capture: true, passive: true });
    return () => { if (waiting) cancelAnimationFrame(waiting.frame); content.disconnect(); size.disconnect(); document.removeEventListener("scroll", follow, true); };
  }, [foot]);
}
/** How far something new comes up where nothing had to make room for it. */
const RISE = 16;

/** A question that has gone, shown for one moment more: it goes down behind the box it was one with. React is done with it. */
function intoBox(card: HTMLElement, bar: HTMLElement): void {
  /* It has begun to let go by now (joining.ts): one that lay against the box is at 0.6. */
  if (!card.matches(JOINS) || !(Number(card.style.getPropertyValue("--adv-joined")) > 0.5) || still()) return;
  const box = bar.querySelector<HTMLElement>("[data-adv-write-box]");
  if (!box) return;
  pass(card);
  for (const part of card.querySelectorAll("[role=status]")) part.removeAttribute("role");
  for (const field of card.querySelectorAll("input")) field.remove();
  const outer = bar.getBoundingClientRect(), inner = box.getBoundingClientRect();
  /* A window that ends where the box begins. The shadow at the sides and above is in it. */
  const window_ = document.createElement("div");
  pass(window_);
  place(window_, { position: "absolute", left: `${inner.left - outer.left}px`, width: `${inner.width}px`, bottom: `${outer.bottom - inner.top}px`, "clip-path": "inset(-40px -40px 0)", "pointer-events": "none" });
  place(card, { margin: "0" });
  window_.append(card);
  bar.append(window_);
  for (const part of card.children) part.animate([{ opacity: 1 }, { opacity: 0 }], { duration: time("duration-appear"), easing: "ease-out", fill: "forwards" });
  run(card, [{ transform: "none" }, { transform: "translateY(100%)" }], "edge").onfinish = () => window_.remove();
}

/* ---------- The mark of a choice ---------- */

/**
 * In a row of choices, the mark slides from the old choice to the new one. Attach the ref to the row (move-marks), and give the
 * classes that draw the mark. The choices keep their own mark; this one is there only on the way.
 */
export function useSlidingMark<T extends HTMLElement>(look: string): React.RefCallback<T> {
  return useWhileHere<T>((row) => {
    const chosen = () => [...row.querySelectorAll<HTMLElement>(":scope>[data-pressed],:scope>[data-active]")];
    const box = (el: HTMLElement) => ({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
    let last = chosen();
    let mark: { el: HTMLElement; moving: Animation } | undefined;
    const end = () => {
      if (!mark) return;
      mark.el.remove();
      mark = undefined;
      /* The new choice has its own mark again at once: it doesn't fade in where one already stands. */
      const items = [...row.children] as HTMLElement[];
      for (const item of items) item.style.setProperty("transition", "none", "important");
      row.removeAttribute("data-adv-sliding");
      void row.offsetWidth;
      for (const item of items) item.style.removeProperty("transition");
    };
    const change = new MutationObserver(() => {
      const now = chosen();
      const [old] = last;
      const [next] = now;
      if (now.length === 1 && last.length === 1 && old === next) return;
      const single = now.length === 1 && last.length === 1 && old.isConnected;
      last = now;
      if (!single || still() || !next.offsetWidth) { end(); return; }
      const from = mark ? { left: mark.el.offsetLeft, top: mark.el.offsetTop, width: mark.el.offsetWidth, height: mark.el.offsetHeight } : box(old);
      if (mark) { mark.moving.onfinish = null; mark.moving.cancel(); }
      const el = mark?.el ?? document.createElement("span");
      if (!mark) { el.className = look; pass(el); row.prepend(el); row.setAttribute("data-adv-sliding", ""); }
      const px = (b: ReturnType<typeof box>) => ({ left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
      const moving = run(el, [px(from), px(box(next))], "quick");
      moving.onfinish = end;
      mark = { el, moving };
    });
    change.observe(row, { subtree: true, attributes: true, attributeFilter: ["data-pressed", "data-active"] });
    return () => { change.disconnect(); end(); };
  });
}

/** What stays between the chosen one and an end of the row: past the fade there, with a piece of the next one in view. */
const CLEAR = 48;
/**
 * The chosen one of a row that scrolls sideways is in view: from the start, when the row gets another width, and when another is
 * chosen. Attach the ref to the scroller; the row of choices is what is in it. One that is in view already doesn't move, and a row
 * that a person has scrolled is left alone until the next choice.
 */
export function useChosenInView<T extends HTMLElement>(): React.RefCallback<T> {
  return useWhileHere<T>((scroller) => {
    const chosen = () => [...scroller.querySelectorAll<HTMLElement>(":scope>*>[data-pressed],:scope>*>[data-active]")];
    let last: HTMLElement[] = [];
    const show = (el: HTMLElement | undefined, smooth: boolean) => {
      if (!el || scroller.scrollWidth <= scroller.clientWidth) return;
      const place = scroller.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      const room = Math.max(0, Math.min(CLEAR, (place.width - box.width) / 2));
      const before = box.left - place.left - room;
      const after = box.right - place.right + room;
      const by = before < 0 ? before : after > 0 ? after : 0;
      if (by) scroller.scrollBy({ left: by, behavior: smooth && !still() ? "smooth" : "instant" });
    };
    const again = () => { last = chosen(); show(last[0], false); };
    const change = new MutationObserver(() => {
      const now = chosen();
      const next = now.find((el) => !last.includes(el));
      const first = !last.length;
      last = now;
      show(next, !first);
    });
    change.observe(scroller, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-pressed", "data-active"] });
    /* It is also called when a row that was hidden is shown. */
    let width = 0;
    const size = new ResizeObserver(() => { if (scroller.clientWidth !== width) { width = scroller.clientWidth; again(); } });
    size.observe(scroller);
    const forget = onFontsLoaded(again);
    again();
    return () => { change.disconnect(); size.disconnect(); forget(); };
  });
}

/* ---------- Into something, and back ---------- */

/** When a browser last showed a way back with a movement of its own, as Safari does for a swipe from the edge of the screen. */
let shown = -Infinity;
let following = false;
function followHistory(): void {
  if (following) return;
  following = true;
  window.addEventListener("popstate", (event) => { if ((event as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition) shown = performance.now(); }, true);
}

/** How far the view behind moves aside, as a share of its width. */
const ASIDE = 28;

export interface Views {
  /** Before a change is measured: puts everything where it belongs. */
  settle: () => void;
  /** The view changed: `into` something or back. `before` is where the views stood on the screen, and how tall the window on them is. */
  changed: (into: boolean, before: { top: number; view: number; edge: number }) => void;
}
/**
 * Two views that take turns in one place, the one behind always on the page and the other's content coming and going. The one
 * in front comes in from the right over the one behind, which moves a little aside, and leaves the same way. What leaves stands
 * for that moment in a window of its own, as far down as it was, so the page neither jumps nor gets longer.
 */
export function useViews(root: ElementRef<HTMLElement>, behind: ElementRef<HTMLElement>, front: ElementRef<HTMLElement>): Views {
  const state = React.useRef<{ into: boolean; before: Parameters<Views["changed"]>[1] } | undefined>(undefined);
  const moving = React.useRef<{ reached: () => number; end: () => void } | undefined>(undefined);
  /** How far in the front view was when a movement was cut short: 0 to 1. */
  const reached = React.useRef<number | undefined>(undefined);
  const views = React.useRef<Views>({
    settle: () => {
      reached.current = moving.current?.reached();
      moving.current?.end();
    },
    changed: (into, before) => { state.current = { into, before }; },
  });
  useLayout(() => {
    const frame = root.current;
    const front_ = front.current;
    if (!frame || !front_) return;
    followHistory();
    const content = new MutationObserver((records) => {
      const change = state.current;
      const back = behind.current;
      state.current = undefined;
      if (!change || !back || still() || performance.now() - shown < 100) return;
      const { into, before } = change;
      let leaving: HTMLElement = back;
      const undo: Array<() => void> = [];
      if (!into) {
        const nodes = records.flatMap((r) => [...r.removedNodes]).filter((n) => !n.isConnected);
        if (!nodes.length) return;
        leaving = document.createElement("div");
        leaving.className = front_.className;
        leaving.append(...nodes);
        pass(leaving);
        frame.append(leaving);
        undo.push(() => leaving.remove());
      } else {
        back.inert = true;
        undo.push(() => { back.inert = false; });
      }
      const set = (el: HTMLElement, values: Record<string, string>) => {
        place(el, values);
        undo.push(() => { for (const name of Object.keys(values)) el.style.removeProperty(name); });
      };
      set(frame, { position: "relative", "overflow-x": "clip" });
      const top = before.edge - frame.getBoundingClientRect().top;
      set(leaving, { display: "block", position: "absolute", left: "0", right: "0", top: `${top}px`, height: `${before.view}px`, overflow: "hidden", "pointer-events": "none" });
      /* What was above it, as a part and not as padding: a sticky bar in it would stand clear of that. */
      const above = document.createElement("div");
      above.setAttribute(PASSING, "");
      above.style.height = `${Math.max(0, before.top - before.edge)}px`;
      leaving.prepend(above);
      undo.push(() => above.remove());
      leaving.scrollTop = Math.max(0, before.edge - before.top);
      /* It went on under the bar at the top, which had a cover for that. The page is at its start again and the cover gone, so it ends there by itself. */
      const bar = parseFloat(getComputedStyle(frame).scrollMarginTop) || 0;
      if (bar && before.top < before.edge) set(leaving, { "mask-image": `linear-gradient(transparent ${bar - 28}px, black ${bar}px)` });
      const over = into ? front_ : leaving;
      const under = into ? leaving : back;
      set(over, { "z-index": "1", ...(into ? { position: "relative" } : {}) });
      const start = reached.current ?? (into ? 0 : 1);
      const stop = into ? 1 : 0;
      /* The one behind is cut off where the one in front begins: neither has a ground of its own. */
      const overAt = (p: number) => ({ transform: `translateX(${(1 - p) * 100}%)` });
      const underAt = (p: number) => ({ transform: `translateX(${-ASIDE * p}%)`, clipPath: `inset(-9999px ${(100 - ASIDE) * p}% -9999px -999px)` });
      const a = run(over, [overAt(start), overAt(stop)], "edge");
      const b = run(under, [underAt(start), underAt(stop)], "edge");
      const end = () => { moving.current = undefined; a.onfinish = null; a.cancel(); b.cancel(); for (const f of undo.reverse()) f(); };
      a.onfinish = end;
      /* Asked of the movement and not of the view, which may be out of sight by then. */
      moving.current = { reached: () => start + (stop - start) * (a.effect?.getComputedTiming().progress ?? 1), end };
    });
    content.observe(front_, { childList: true });
    return () => { content.disconnect(); moving.current?.end(); };
  }, [root, behind, front]);
  return views.current;
}

/* ---------- The side column ---------- */

/**
 * The side column of AppShell folds into the rail and back. Its edge travels, and what is in it is uncovered or covered in its
 * place. The page has its new width at once, so no text breaks anew on the way, and goes along with the edge. Call the
 * function just before the change.
 */
export function useFoldingColumn(root: HTMLElement | null, folded: boolean): () => void {
  const from = React.useRef<{ width: number; left: number } | undefined>(undefined);
  const going = React.useRef<Animation[]>([]);
  const parts = () => [...(root?.querySelectorAll<HTMLElement>("[data-adv-side]") ?? [])].filter((el) => el.closest("[data-adv-shell]") === root && el.getClientRects().length > 0);
  const main = () => root?.querySelector<HTMLElement>("main");
  /* What a page starts with: where it is centred, it goes only half as far as the edge. */
  const left = () => (main()?.querySelector("[data-adv-page] > *") ?? main())?.getBoundingClientRect().left ?? 0;
  useLayout(() => {
    const was = from.current;
    from.current = undefined;
    if (!was || !root) return;
    /* What was on its way starts again from where it stood. */
    for (const a of going.current) { a.onfinish = null; a.cancel(); }
    going.current = [];
    root.style.removeProperty("overflow-x");
    const page = main(), column = parts();
    if (still() || !page || !column.length) return;
    const width = column[0].offsetWidth;
    /* The page stands beside its place for a moment: that must not make the window scroll sideways. */
    place(root, { "overflow-x": "clip" });
    going.current = column.map((el) => run(el, [{ minWidth: `${was.width}px`, maxWidth: `${was.width}px` }, { minWidth: `${width}px`, maxWidth: `${width}px` }], "edge"));
    const moving = run(page, [{ translate: `${was.left - left()}px` }, { translate: "0px" }], "edge");
    moving.onfinish = () => { going.current = []; root.style.removeProperty("overflow-x"); };
    going.current.push(moving);
    for (const el of column) for (const part of el.firstElementChild?.children ?? []) if (!part.contains(document.activeElement)) fadeIn(part);
  }, [folded, root]);
  return () => { const column = parts()[0]; if (column) from.current = { width: column.getBoundingClientRect().width, left: left() }; };
}
