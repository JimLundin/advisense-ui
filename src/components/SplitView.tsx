import * as React from "react";
import { cx, slot } from "../recipes";
import { useFillHeight } from "../hooks";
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

/**
 * List and detail. Side by side when the view is at least 760px wide, one pane at a time below that (the detail gets a
 * back button). The list pane is 360px and grows with the view to 480px, so titles get room on wide screens.
 * Side by side, it is as tall as the room left in the window, and each pane scrolls alone: directly in AppShell, under
 * a banner, in a Tabs panel or in a Page, whose gutter it reaches across so that its rows line up with the title. A Page in a pane starts at the pane's edge instead of centring, so the
 * detail sits next to its list.
 */
export function SplitView({ list, detail, placeholder, onBack, backLabel, listLabel }: SplitViewProps) {
  const t = useStrings();
  const open = detail !== undefined && detail !== null && detail !== false;
  const [ref, height] = useFillHeight<HTMLDivElement>();
  const pane = "adv:min-w-0 adv:@panes/split:overflow-y-auto adv:@panes/split:overscroll-contain";
  return (
    <div className="adv:@container/split adv:mx-[calc(var(--adv-gutter,0px)*-1)] adv:min-w-0">
      <div ref={ref} style={height ? ({ "--adv-split-height": height } as React.CSSProperties) : undefined}
        className="adv:grid adv:min-w-0 adv:@panes/split:h-[max(var(--adv-pane-height-min),var(--adv-split-height,calc(100dvh-var(--adv-shell-top,0px))))] adv:@panes/split:grid-cols-[clamp(var(--adv-pane-width),28%,var(--adv-pane-width-max))_minmax(0,1fr)] adv:@panes/split:grid-rows-[minmax(0,1fr)]">
        <section aria-label={listLabel} className={cx(slot, pane, "adv:[--adv-row-gutter:var(--adv-gutter)] adv:@panes/split:border-r adv:@panes/split:border-hairline", open && "adv:@max-panes/split:hidden")}>
          {list}
        </section>
        <section className={cx(slot, pane, "adv:[--adv-page-margin:0px]", !open && "adv:@max-panes/split:hidden")}>
          {open ? (
            <>
              <div className="adv:sticky adv:top-[var(--adv-shell-top,0px)] adv:z-(--adv-layer-sticky) adv:border-b adv:border-hairline adv:bg-surface adv:px-2 adv:py-1 adv:@panes/split:hidden">
                <Button variant="ghost" icon="arrow_back" onClick={onBack}>{backLabel ?? t.back}</Button>
              </div>
              {detail}
            </>
          ) : placeholder && <div className="adv:p-6">{placeholder}</div>}
        </section>
      </div>
    </div>
  );
}
