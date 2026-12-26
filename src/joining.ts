/**
 * An open Question and the field of the MessageBar under it become one box where they meet.
 *
 * The Question is ordinary content of a Page and scrolls with it. The bar stays at the foot. What makes one box of the two is
 * only how close they are: `--adv-joined` goes from 0 to 1 over the last REACH pixels, on the card and on the bar, and the
 * classes of both draw every state in between. So it follows a finger, a wheel and a key in the same way, and back.
 *
 * The Page holds the Joining, the Questions in it say what they ask, and the MessageBar does the measuring and moving. In a
 * Page without a bar nothing joins, and a Question is answered in its own box.
 */
import * as React from "react";
import { useLayout, type ElementRef } from "./hooks";
import { scrollerOf } from "./measure";

/** What the bar has to know of a question that is open. */
export interface Asked {
  title: string;
  /** The name of the only option. It needs no choosing, so the button of the bar says it. */
  only?: string;
  /** There is something to choose from. */
  options: boolean;
  /** What is written is an answer. Without it, it is a message. */
  words: boolean;
  /** Something is chosen. */
  ready: boolean;
  sending: boolean;
  /** Sends what is chosen, or these words. False when it failed. Read it from `entries` at the press: a change of it alone is not announced. */
  answer: (text: string) => Promise<boolean>;
}
interface Entry { asked: Asked; card: HTMLElement }

interface State {
  /** There is a bar to join with. */
  bar: boolean;
  open: ReadonlyMap<string, Asked>;
  /** The question that lies against the field. */
  joined?: string;
  /** There is something in the field. It stays with the question it was begun for, or with none. */
  writing: boolean;
  held?: string;
  /** No question that can be joined is in sight: the one to go to, and whether it is further up. */
  next?: string;
  up: boolean;
  /** Questions in a narrower place than the bar (a side column, a box). They can't be one box with it. */
  apart: string;
}

/** Over how many pixels the two become one. */
const REACH = 56;
/** So near, the last bit is done for the person once they stop. */
const CATCH = 72;
/** From this share on (8px) they are drawn as one box, and not as two that near each other. */
const WHOLE = 0.85;
const mark = (el: HTMLElement, share: number) => { if (share > 0.02) el.setAttribute("data-adv-joined", share > WHOLE ? "whole" : ""); else el.removeAttribute("data-adv-joined"); };
/** The spring `edge` of tokens.json (npm run check compares them), played here because the place it goes to moves. It doesn't swing: the card must not pass the field. How far it has come after `t` seconds. */
const spring = (t: number) => { const w = (2 * Math.PI) / 0.29, x = 1 - (1 + w * t) * Math.exp(-w * t); return x > 0.998 ? 1 : x; };

export function createJoining() {
  const entries = new Map<string, Entry>();
  const listeners = new Set<() => void>();
  let state: State = { bar: false, open: new Map(), writing: false, up: false, apart: "" };
  /* Given by the bar while there is one. */
  let motion: { goTo: (id: string) => void; look: () => void } | undefined;
  const set = (next: Partial<State>) => {
    if ((Object.keys(next) as Array<keyof State>).every((key) => state[key] === next[key])) return;
    state = { ...state, ...next };
    for (const notify of listeners) notify();
  };
  return {
    entries,
    set,
    get: () => state,
    subscribe: (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; },
    connect: (next: typeof motion) => { motion = next; set({ bar: !!next, joined: undefined, next: undefined, apart: "" }); next?.look(); },
    ask: (id: string, asked: Asked, card: HTMLElement) => {
      const before = entries.get(id)?.asked;
      entries.set(id, { asked, card });
      const same = before && (["title", "only", "options", "words", "ready", "sending"] as const).every((key) => before[key] === asked[key]);
      if (!same) set({ open: new Map(Array.from(entries, ([key, entry]) => [key, entry.asked])) });
      if (!before) motion?.look();
    },
    close: (id: string) => {
      if (!entries.delete(id)) return;
      set({ open: new Map(Array.from(entries, ([key, entry]) => [key, entry.asked])) });
      motion?.look();
    },
    /** Scrolls a question to the field. */
    goTo: (id: string) => motion?.goTo(id),
    isApart: (id: string) => state.apart.split(" ").includes(id),
  };
}
export type Joining = ReturnType<typeof createJoining>;

/** The Joining of the Page a part is in. Null where there is none, and in what leaves the page (a dialog). */
export const JoiningContext = React.createContext<Joining | null>(null);

const never = () => () => {};
/** One value of the state, and a new render only when it changes. */
function useJoining<T extends string | boolean | undefined>(joining: Joining | null, read: (joining: Joining) => T): T | undefined {
  const get = () => (joining ? read(joining) : undefined);
  return React.useSyncExternalStore(joining?.subscribe ?? never, get, () => undefined);
}

/**
 * For a Question: `asked` is what it asks, undefined once it is answered. Says whether it is answered in the bar, and
 * whether the field holds words for it.
 */
export function useAsked(id: string, card: ElementRef<HTMLElement>, asked: Asked | undefined) {
  const joining = React.useContext(JoiningContext);
  const joins = useJoining(joining, (all) => all.get().bar && !all.isApart(id)) === true && !!asked;
  const held = useJoining(joining, (all) => all.get().held === id) === true;
  useLayout(() => {
    if (!joining || !card.current) return;
    if (asked) joining.ask(id, asked, card.current); else joining.close(id);
  });
  useLayout(() => () => joining?.close(id), [joining, id]);
  return { joins, held, goTo: () => joining?.goTo(id) };
}

const nothing: State = createJoining().get();
/** For the MessageBar: what is open, and what lies against the field. */
export function useOpenQuestions() {
  const joining = React.useContext(JoiningContext);
  const state = React.useSyncExternalStore(joining?.subscribe ?? never, () => joining?.get() ?? nothing, () => nothing);
  return [joining, state] as const;
}

/**
 * For the MessageBar: joins the questions of the Page with it while `on`. `leaveEnd` tells the part that keeps a conversation
 * at its newest message to let go, since the page now goes to a question.
 */
export function useJoin(joining: Joining | null, bar: ElementRef<HTMLElement>, on: boolean, leaveEnd: () => void) {
  const leave = React.useRef(leaveEnd);
  leave.current = leaveEnd;
  useLayout(() => {
    const foot = bar.current, place = foot?.parentElement;
    if (!joining || !on || !foot || !place) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const shown = new WeakMap<HTMLElement, number>();
    let scroller = scrollerOf(foot);
    let frame = 0, going = 0, timer = 0, lift = 0, touching = false, top = scroller.scrollTop, way = 0;
    /* The box may have changed its height since the last look, and a card that lay against it has to follow. */
    let tall = foot.getBoundingClientRect().height, rest = 0, seen = scroller.scrollTop;

    const gapOf = (card: HTMLElement) => foot.getBoundingClientRect().top - card.getBoundingClientRect().bottom;
    const open = () => [...joining.entries].filter(([id]) => !joining.isApart(id));
    const isOpen = (id: string | undefined) => id !== undefined && joining.entries.has(id);
    const scrollTo = (to: number) => scroller.scrollTo({ top: to, behavior: "instant" });
    /** Near the start of the page there is nothing to scroll back to. Then the conversation itself moves down. */
    const raise = (to: number) => {
      lift = to;
      if (to) place.style.setProperty("--adv-lift", `${to}px`); else place.style.removeProperty("--adv-lift");
    };
    /** Moves the content of the page down (or up, below 0) by so much. */
    const shift = (by: number) => {
      const to = scroller.scrollTop - by;
      if (to < 0) raise(lift - to);
      scrollTo(Math.max(0, to));
    };
    const stop = () => { cancelAnimationFrame(going); going = 0; };
    /** Runs the spring until it is there, or until someone touches the page. */
    const travel = (step: (share: number) => void) => {
      stop();
      if (calm.matches) { step(1); look(); return; }
      const began = performance.now();
      const next = (now: number) => {
        const share = spring(Math.max(0, now - began) / 1000);
        step(share);
        going = share < 1 ? requestAnimationFrame(next) : 0;
        look();
      };
      going = requestAnimationFrame(next);
    };
    const goTo = (id: string) => {
      const card = joining.entries.get(id)?.card;
      if (!card?.getClientRects().length) return;
      const from = gapOf(card);
      if (Math.abs(from) < 1) return;
      leave.current();
      /* By what is still to go, not by a place in the page: something above may change size on the way. */
      travel((share) => shift(gapOf(card) - from * (1 - share)));
    };
    /** Takes the room at the start of the page away again. */
    const lower = () => {
      if (!lift || going) return;
      if (scroller.scrollTop >= lift) { const to = scroller.scrollTop - lift; raise(0); scrollTo(to); return; }
      const from = lift;
      travel((share) => raise(from * (1 - share)));
    };

    const paint = () => {
      frame = 0;
      /* In another tab or pane nothing can be measured. */
      if (!foot.getClientRects().length) return;
      const box = foot.querySelector<HTMLElement>("[data-adv-write-box]")!.getBoundingClientRect();
      const apart = [...joining.entries].filter(([, { card }]) => { const r = card.getBoundingClientRect(); return Math.abs(r.left - box.left) > 2 || Math.abs(r.right - box.right) > 2; }).map(([id]) => id).join(" ");
      joining.set({ apart });
      const { writing, held, joined: before } = joining.get();
      const now = foot.getBoundingClientRect().height;
      const grows = now !== tall;
      /* Not when the page was scrolled in the meantime: then the card is where someone put it. */
      let last = seen;
      if (grows && !going && isOpen(before) && scroller.scrollTop === seen) { shift(gapOf(joining.entries.get(before!)!.card) - rest); last = scroller.scrollTop; }
      tall = now;
      let most = 0, joined: string | undefined, moving = false;
      for (const [id, { card }] of joining.entries) {
        /* Words for one question, or for none, are not to be taken for an answer to another that comes by. */
        const can = !joining.isApart(id) && (!writing || held === id);
        const want = can ? Math.max(0, 1 - Math.abs(gapOf(card)) / REACH) : 0;
        const share = ease(card, want);
        if (share !== want) moving = true;
        most = Math.max(most, share);
        /* While the box changes size step by step, what is lost to whole pixels must not add up. */
        if (want > 0.6) { joined = id; if (scroller.scrollTop !== last || id !== before) rest = going ? 0 : gapOf(card); }
      }
      for (const card of leaving) { if (ease(card, 0) > 0) moving = true; else leaving.delete(card); most = Math.max(most, shown.get(card) ?? 0); }
      foot.style.setProperty("--adv-joined", String(most));
      mark(foot, most);
      /* What is left between them, a part of a pixel at rest. The box draws the shadow and the line at the sides over it. */
      foot.style.setProperty("--adv-joined-gap", `${joined === undefined ? 0 : gapOf(joining.entries.get(joined)!.card)}px`);
      const view = scroller === document.documentElement ? 0 : scroller.getBoundingClientRect().top;
      const all = open().map(([id, { card }]) => ({ id, r: card.getBoundingClientRect() })).filter(({ r }) => r.height > 0).sort((a, b) => a.r.top - b.r.top);
      /* Where the bar itself is out of sight (a page in a longer page) there is no one to lead anywhere. */
      const away = box.bottom < view || box.top > innerHeight;
      const inSight = away || joined !== undefined || all.some(({ r }) => r.top < box.top - 64 && r.bottom > view + 120);
      const below = all.find(({ r }) => r.bottom > box.top);
      const next = inSight ? undefined : (below ?? all[all.length - 1])?.id;
      joining.set({ joined, next, up: next !== undefined && !below });
      if (isOpen(before) !== (before !== undefined)) lower();
      seen = scroller.scrollTop;
      if (moving) look();
    };
    /* What scrolling does is followed at once. What an answer does (the box lets go) takes a moment. */
    const leaving = new Set<HTMLElement>();
    const ease = (card: HTMLElement, want: number) => {
      const before = shown.get(card) ?? want;
      const share = Math.abs(want - before) < 0.02 || calm.matches || !leaving.has(card) ? want : before * 0.6;
      shown.set(card, share);
      card.style.setProperty("--adv-joined", String(share));
      mark(card, share);
      return share;
    };
    const look = () => { frame ||= requestAnimationFrame(paint); };
    /** The last bit is done for the person, if they were on their way there. Never while they write, and never when they were leaving. */
    const settle = () => {
      if (touching || going) return;
      if (lift && joining.get().joined === undefined) { lower(); return; }
      if (joining.get().writing) return;
      for (const [id, { card }] of open()) {
        const gap = gapOf(card);
        if (Math.abs(gap) >= 1 && Math.abs(gap) < CATCH && Math.sign(way) === -Math.sign(gap)) { goTo(id); return; }
      }
    };
    const later = () => { clearTimeout(timer); timer = window.setTimeout(settle, 140); };
    const onScroll = (event: Event) => {
      if ((event.target === document ? document.documentElement : event.target) !== scroller) return;
      if (scroller.scrollTop !== top) way = scroller.scrollTop - top;
      top = scroller.scrollTop;
      look();
      if (!going) later();
    };
    const press = () => { touching = true; stop(); clearTimeout(timer); };
    const letGo = () => { touching = false; later(); };
    const resized = () => { scroller = scrollerOf(foot); top = scroller.scrollTop; look(); };
    /* At once and not in the next frame: a box that grows step by step would stand over the card by one step. */
    const size = new ResizeObserver(() => { resized(); cancelAnimationFrame(frame); paint(); });
    size.observe(place);
    size.observe(foot);
    const passive = { capture: true, passive: true } as const;
    document.addEventListener("scroll", onScroll, passive);
    document.addEventListener("wheel", stop, passive);
    document.addEventListener("touchstart", press, passive);
    document.addEventListener("touchend", letGo, passive);
    document.addEventListener("touchcancel", letGo, passive);
    window.addEventListener("resize", resized);
    /* A card that is answered folds or goes, and lets go of the field on its way. */
    let cards = new Set<HTMLElement>();
    const forget = joining.subscribe(() => {
      const now = new Set(Array.from(joining.entries.values(), ({ card }) => card));
      for (const card of cards) if (!now.has(card) && card.isConnected) leaving.add(card);
      for (const card of now) leaving.delete(card);
      cards = now;
      look();
    });
    joining.connect({ goTo, look: paint });
    return () => {
      forget();
      joining.connect(undefined);
      stop();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      size.disconnect();
      raise(0);
      for (const card of [...cards, ...leaving]) { card.style.removeProperty("--adv-joined"); card.removeAttribute("data-adv-joined"); }
      foot.style.removeProperty("--adv-joined");
      foot.style.removeProperty("--adv-joined-gap");
      foot.removeAttribute("data-adv-joined");
      document.removeEventListener("scroll", onScroll, passive);
      document.removeEventListener("wheel", stop, passive);
      document.removeEventListener("touchstart", press, passive);
      document.removeEventListener("touchend", letGo, passive);
      document.removeEventListener("touchcancel", letGo, passive);
      window.removeEventListener("resize", resized);
    };
  }, [joining, bar, on]);
}
