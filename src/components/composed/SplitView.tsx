import * as React from "react";
import { cx, slot } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { useLayout, useMergedRef } from "../../hooks";
import { EdgeRowsContext } from "../../contexts";
import { useViews } from "../../motion";
import { scrollerOf, useFillHeight } from "../../measure";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";

/* ---------- Split view (list and detail) ---------- */

export interface SplitViewProps extends PartProps {
  /** The list pane, usually a List. */
  list: React.ReactNode;
  /** The selected item. Leave empty when nothing is selected. */
  detail?: React.ReactNode;
  /** Shown in the detail pane when nothing is selected and both panes are visible. */
  placeholder?: React.ReactNode;
  /** Back from the detail to the list, on sizes that show one pane at a time. Usually clears the selection. */
  onBack: () => void;
  /** Text of the button back to the list, shown when only one pane fits. Default: the provider's "Back". */
  backLabel?: string;
  /** Accessible name of the list pane. */
  listLabel?: string;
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
  /* Where the view stands now, whichever pane shows: once the other one is drawn, a shorter one has moved it. */
  const latest = React.useRef(0);
  const was = React.useRef({ open, detailKey });
  const views = useViews(root, list, detail);
  /* Followed as it scrolls: once the detail is drawn, the list is gone and its place with it. */
  React.useEffect(() => {
    const follow = () => {
      if (!root.current || !list.current) return;
      latest.current = scrollerOf(root.current).scrollTop;
      /* On its way out of sight (useViews) it is not where a person left it. */
      if (list.current.inert || !list.current.getClientRects().length) return;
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
    views.settle();
    const go = (el: Element, top: number) => el.scrollTo({ top, behavior: "instant" });
    if (open) go(detail.current, 0);
    const onePane = (open ? list : detail).current!.getClientRects().length === 0;
    if (!onePane) return;
    const scroller = scrollerOf(root.current);
    if (before.open !== open) {
      const edge = scroller === document.documentElement ? 0 : scroller.getBoundingClientRect().top;
      views.changed(open, { top: root.current.getBoundingClientRect().top + scroller.scrollTop - latest.current, view: scroller.clientHeight, edge });
    }
    if (!open && place.current !== undefined) { go(scroller, place.current); return; }
    /* The top of the view, under the shell's bar; not further up, where an app may have put something above it. */
    const edge = parseFloat(getComputedStyle(root.current).scrollMarginTop) + (scroller === document.documentElement ? 0 : scroller.getBoundingClientRect().top);
    const over = root.current.getBoundingClientRect().top - edge;
    if (over < 0) go(scroller, scroller.scrollTop + over);
  }, [open, detailKey, views]);
  return { root, list, detail };
}

/**
 * List and detail. Side by side when the view is at least 760px wide, one pane at a time below that (the detail gets a
 * back button). The list pane is 360px and grows with the view to 480px, so titles get room on wide screens.
 * Side by side, it is as tall as the room left in the window, and each pane scrolls alone: directly in AppShell, under
 * a banner, in a Tabs panel or in a Page, whose gutter it reaches across so that its rows line up with the title. A Page in a pane starts at the pane's edge instead of centring, so the
 * detail sits next to its list.
 * With one pane at a time the detail opens at its top and Back returns to the same place in the list. Give the detail
 * element a `key` (the item's id) so that another item starts afresh at its top when both panes show.
 */
export function SplitView({ list, detail, placeholder, onBack, backLabel, listLabel, ...rest }: SplitViewProps) {
  const t = useStrings();
  const open = detail !== undefined && detail !== null && detail !== false;
  const [fill, height] = useFillHeight<HTMLDivElement>();
  const panes = usePanePlaces(open, React.isValidElement(detail) ? detail.key : null);
  const root = useMergedRef<HTMLDivElement>(fill, panes.root);
  /* relative: what a part inside hides for screen readers is placed out of the flow, and must count in the pane, not in the page. */
  const pane = "adv:@panes/split:relative adv:min-w-0 adv:@panes/split:overflow-y-auto adv:@panes/split:overscroll-contain adv:print:overflow-visible";
  return (
    <div className="adv:@container/split adv:ml-[calc(var(--adv-gutter-left,0px)*-1)] adv:mr-[calc(var(--adv-gutter-right,0px)*-1)] adv:w-[calc(100%+var(--adv-gutter-left,0px)+var(--adv-gutter-right,0px))] adv:flex-none" {...own(rest)}>
      <div ref={root} style={height ? ({ "--adv-split-height": height } as React.CSSProperties) : undefined}
        className="adv:scroll-mt-[var(--adv-shell-top,0px)] adv:grid adv:min-w-0 adv:@panes/split:h-[max(var(--adv-pane-height-min),var(--adv-split-height,calc(100dvh-var(--adv-shell-top,0px))))] adv:@panes/split:grid-cols-[clamp(var(--adv-pane-width),28%,var(--adv-pane-width-max))_minmax(0,1fr)] adv:@panes/split:grid-rows-[minmax(0,1fr)] adv:print:h-auto adv:print:grid-rows-[auto]">
        <section ref={panes.list} aria-label={listLabel} className={cx(slot, pane, "adv:[--adv-row-gutter:var(--adv-gutter-left)] adv:@max-panes/split:[--adv-end-gutter:var(--adv-gutter-right)] adv:@panes/split:[--adv-edge-right:0px] adv:@panes/split:border-r adv:@panes/split:border-hairline", open && "adv:@max-panes/split:hidden")}>
          <EdgeRowsContext.Provider value={true}>{list}</EdgeRowsContext.Provider>
        </section>
        <section ref={panes.detail} className={cx(slot, pane, "adv:@panes/split:[--adv-fill:max(var(--adv-pane-height-min),var(--adv-split-height,0px))] adv:[--adv-back-height:calc(var(--adv-control-md)+var(--adv-space-1)+1px)] adv:pointer-coarse:[--adv-back-height:calc(var(--adv-control-lg)+var(--adv-space-1)+1px)] adv:@max-panes/split:[--adv-fill:calc(100dvh-var(--adv-shell-top,0px)-var(--adv-shell-bottom,0px)-var(--adv-back-height))] adv:@max-panes/split:has-[[data-adv-message-bar]]:mb-[calc(var(--adv-gutter-block,0px)*-1)] adv:[--adv-page-margin:0px] adv:[--adv-end-gutter:var(--adv-gutter-right)] adv:@panes/split:[--adv-edge-left:0px]", !open && "adv:@max-panes/split:hidden")}>
          {/* With a key, so that nothing of it is used again for the placeholder: useViews shows it on its way out. */}
          {open ? (
            <React.Fragment key="detail">
              <div className="adv:sticky adv:top-[var(--adv-shell-top,0px)] adv:z-(--adv-back-layer) adv:short:z-(--adv-layer-sticky) adv:border-b adv:border-top-line adv:bg-top adv:pr-2 adv:pl-[max(var(--adv-back-side),var(--adv-edge-left))] adv:py-1 adv:screen-only adv:@panes/split:hidden">
                <div className="adv:relative adv:w-fit adv:max-w-full adv:rounded-(--adv-shape-action) adv:bg-bar adv:glass adv:rim adv:shadow-(--adv-shadow-bar)">
                  <Button variant="ghost" icon="arrow_back" onClick={onBack}>{backLabel ?? t.back}</Button>
                </div>
              </div>
              <EdgeRowsContext.Provider value={false}>{detail}</EdgeRowsContext.Provider>
            </React.Fragment>
          ) : placeholder && <div className="adv:grid adv:h-full adv:place-items-center adv:p-6">{placeholder}</div>}
        </section>
      </div>
    </div>
  );
}
