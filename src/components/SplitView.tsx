import * as React from "react";
import { cx, slot } from "../recipes";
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
 * List and detail. One pane at a time on phones and opened foldables (the detail gets a back button); side by side
 * from expanded up, the list 360px wide.
 * Place it directly in AppShell, not inside a Page: from expanded up it fills the window and each pane scrolls alone.
 */
export function SplitView({ list, detail, placeholder, onBack, backLabel, listLabel }: SplitViewProps) {
  const t = useStrings();
  const open = detail !== undefined && detail !== null && detail !== false;
  return (
    <div className={cx("adv:grid adv:min-w-0 adv:expanded:h-[calc(100dvh-var(--adv-shell-top,0px))] adv:expanded:grid-cols-[var(--adv-pane-width)_minmax(0,1fr)]")}>
      <section aria-label={listLabel} className={cx(slot, "adv:min-w-0 adv:expanded:overflow-y-auto adv:expanded:overscroll-contain adv:expanded:border-r adv:expanded:border-hairline", open && "adv:max-expanded:hidden")}>
        {list}
      </section>
      <section className={cx(slot, "adv:min-w-0 adv:expanded:overflow-y-auto adv:expanded:overscroll-contain", !open && "adv:max-expanded:hidden")}>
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

