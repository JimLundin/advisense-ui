import * as React from "react";
import { actionRow, cx, quietEnd } from "../../recipes";
import { own, type Locked } from "../../lock";
import { flatChildren } from "../../content";

/* ---------- Toolbar ---------- */

export interface ToolbarProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** What the controls are for ("Filter documents"). Read by screen readers. */
  label: string;
  /** The search field: it takes the room that is left, and a line of its own in a narrow place. */
  search?: React.ReactNode;
  /** Actions on the whole collection (Export, New), at the end of the row. */
  actions?: React.ReactNode;
  /** The filters: Select, Combobox, DatePicker, ToggleGroup. Give each its own `aria-label`. */
  children?: React.ReactNode;
}

/**
 * Search, filters and actions on one line above a list or table. Form controls fill the width they are given, which
 * suits a form; here each gets a place of its own, so they share a line and wrap in pairs when the toolbar is narrow.
 */
export function Toolbar({ label, search, actions, children, ...rest }: ToolbarProps) {
  return (
    <div role="group" aria-label={label} className="adv:[container-type:var(--adv-toolbar-measure,inline-size)] adv:w-full adv:min-w-0" {...own(rest)}>
      <div className={actionRow}>
        {search && <div className="adv:max-w-(--adv-pane-width) adv:min-w-0 adv:flex-[1_1_12rem] adv:@max-columns:max-w-none adv:@max-regular:basis-full">{search}</div>}
        {/* Never narrower than what is in it. A ToggleGroup is as wide as its options, where a Select takes the standard width. */}
        {flatChildren(children).map(({ key, node }) => (
          <div key={key} className="adv:max-w-full adv:min-w-min adv:has-[[data-adv-segmented]]:min-w-0 adv:flex-[0_0_10rem] adv:@max-regular:flex-[1_1_40%] adv:has-[>[data-adv-segmented]]:basis-auto adv:has-[>:is([role=status],[role=alert],[aria-live]):empty]:absolute">{node}</div>
        ))}
        {/* Buttons that come and go with a selection (DataTable) don't push down what one selects in: the line is there and as tall as them from the start. */}
        {actions && <div className={cx("adv:ml-auto adv:justify-end adv:has-[>[data-adv-steady]]:min-h-(--adv-control-sm) adv:pointer-coarse:has-[>[data-adv-steady]]:min-h-(--adv-control-lg) adv:@max-regular:has-[>[data-adv-steady]]:basis-full", actionRow, quietEnd)}>{actions}</div>}
      </div>
    </div>
  );
}
