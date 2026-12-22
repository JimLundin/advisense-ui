import * as React from "react";
import { flatChildren, type Locked, own } from "../recipes";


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
    <div role="group" aria-label={label} className="adv:@container adv:w-full adv:min-w-0" {...own(rest)}>
      <div className="adv:flex adv:flex-wrap adv:items-center adv:gap-2">
        {search && <div className="adv:max-w-(--adv-pane-width) adv:min-w-0 adv:flex-[1_1_12rem] adv:@max-regular:max-w-none adv:@max-regular:basis-full">{search}</div>}
        {/* Never narrower than what is in it, so a ToggleGroup keeps its width where a Select takes the standard one. */}
        {flatChildren(children).map(({ key, node }) => (
          <div key={key} className="adv:max-w-full adv:min-w-min adv:has-[[data-adv-segmented]]:min-w-fit adv:flex-[0_0_10rem] adv:@max-regular:flex-[1_1_40%]">{node}</div>
        ))}
        {actions && <div className="adv:ml-auto adv:flex adv:flex-wrap adv:items-center adv:gap-2">{actions}</div>}
      </div>
    </div>
  );
}
