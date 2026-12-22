import * as React from "react";
import { cx, slot } from "../recipes";
import { useLayout } from "../hooks";
import { useStrings } from "../provider";
import { Button } from "./Button";


/* ---------- Split view (list and detail) ---------- */

export interface SplitViewProps {
  /** The list pane, usually a List. */
  list: React.ReactNode;
  /** The selected item. Leave empty when nothing is selected. */
  detail?: React.ReactNode;
  /** Shown in the detail pane when nothing is selected and both panes are visible. */
  placeholder?: React.ReactNode;
  /** Back from the detail to the list, on sizes that show one pane at a time. Usually clears the selection. */
  onBack: () => void;
  backLabel?: string;
  /** Accessible name of the list pane. */
  listLabel?: string;
}

/** The element that scrolls `el`: the window's own, or a scrolling box the split view was placed in. */
function scrollerOf(el: Element): Element {
  for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
    if (/auto|scroll/.test(getComputedStyle(up).overflowY)) return up;
  }
  return document.scrollingElement ?? document.documentElement;
}

/**
 * With one pane at a time, list and detail take turns in one scroller. Left alone, a detail opened from far down the
 * list starts far down too, and the way back leads to some other place in the list. So the detail starts at its top,
 * and the list returns to where it was. Side by side, each pane scrolls alone and keeps its own place; there only a
 * new detail (another `key` on the element) starts at its top.
 */
function usePanePlaces(open: boolean, detailKey: React.Key | null) {
  const root = React.useRef<HTMLDivElement>(null);
  const list = React.useRef<HTMLElement>(null);
  const detail = React.useRef<HTMLElement>(null);
  const place = React.useRef<number | undefined>(undefined);
  const was = React.useRef({ open, detailKey });
  /* Followed as it scrolls: once the detail is drawn, the list is gone and its place with it. */
  React.useEffect(() => {
    const follow = () => {
      if (!root.current || !list.current?.getClientRects().length) return;
      const alone = getComputedStyle(list.current).overflowY === "auto";
      place.current = (alone ? list.current : scrollerOf(root.current)).scrollTop;
    };
    follow();
    document.addEventListener("scroll", follow, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", follow, true);
  }, []);
  useLayout(() => {
    const before = was.current;
    was.current = { open, detailKey };
    if (before.open === open && before.detailKey === detailKey) return;
    if (!root.current || !list.current || !detail.current) return;
    const go = (el: Element, top: number) => el.scrollTo({ top, behavior: "instant" });
    if (open) go(detail.current, 0);
    const onePane = (open ? list : detail).current!.getClientRects().length === 0;
    if (!onePane) return;
    const scroller = scrollerOf(root.current);
    if (!open && place.current !== undefined) { go(scroller, place.current); return; }
    /* The top of the view, under the shell's bar; not further up, where an app may have put something above it. */
    const edge = parseFloat(getComputedStyle(root.current).scrollMarginTop) + (scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top);
    const over = root.current.getBoundingClientRect().top - edge;
    if (over < 0) go(scroller, scroller.scrollTop + over);
  }, [open, detailKey]);
  return { root, list, detail };
}

/**
 * List and detail. One pane at a time on phones and opened foldables (the detail gets a back button); side by side
 * from expanded up. The list pane is 360px and grows with the window to 480px, so titles get room on wide screens.
 * A Page in a pane starts at the pane's edge instead of centring, so the detail sits next to its list.
 * With one pane at a time the detail opens at its top and Back returns to the same place in the list. Give the detail
 * element a `key` (the item's id) so that another item starts afresh at its top when both panes show.
 * Place it directly in AppShell, not inside a Page: from expanded up it fills the window and each pane scrolls alone.
 */
export function SplitView({ list, detail, placeholder, onBack, backLabel, listLabel }: SplitViewProps) {
  const t = useStrings();
  const open = detail !== undefined && detail !== null && detail !== false;
  const panes = usePanePlaces(open, React.isValidElement(detail) ? detail.key : null);
  return (
    <div ref={panes.root} className={cx("adv:scroll-mt-[var(--adv-shell-top,0px)] adv:grid adv:min-w-0 adv:expanded:h-[calc(100dvh-var(--adv-shell-top,0px))] adv:expanded:grid-cols-[clamp(var(--adv-pane-width),28%,var(--adv-pane-width-max))_minmax(0,1fr)]")}>
      <section ref={panes.list} aria-label={listLabel} className={cx(slot, "adv:min-w-0 adv:expanded:overflow-y-auto adv:expanded:overscroll-contain adv:expanded:border-r adv:expanded:border-hairline", open && "adv:max-expanded:hidden")}>
        {list}
      </section>
      <section ref={panes.detail} className={cx(slot, "adv:min-w-0 adv:[--adv-page-margin:0px] adv:expanded:overflow-y-auto adv:expanded:overscroll-contain", !open && "adv:max-expanded:hidden")}>
        {open ? (
          <>
            <div className="adv:sticky adv:top-[var(--adv-shell-top,0px)] adv:z-(--adv-layer-sticky) adv:border-b adv:border-hairline adv:bg-surface adv:px-2 adv:py-1 adv:expanded:hidden">
              <Button variant="ghost" icon="arrow_back" onClick={onBack}>{backLabel ?? t.back}</Button>
            </div>
            {detail}
          </>
        ) : placeholder && <div className="adv:p-6">{placeholder}</div>}
      </section>
    </div>
  );
}

