import * as React from "react";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cx, focusRing, type Locked, own } from "../recipes";

/* ---------- Scroll area ---------- */

export interface ScrollAreaProps extends Locked<BaseScrollArea.Root.Props> {
  /** Max height of the scrolling box, e.g. 320 (px). Without it the area fills its parent. */
  maxHeight?: number;
}

/** Scroll container with a thin ink scrollbar that appears on hover and while scrolling. */
export function ScrollArea({ maxHeight, children, ...rest }: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root className="adv:relative adv:flex adv:min-h-0 adv:w-full adv:flex-col" {...own(rest)}>
      <BaseScrollArea.Viewport className={cx(focusRing, "adv:min-h-0 adv:flex-1 adv:overscroll-contain")} style={maxHeight ? { maxHeight } : undefined}>
        <BaseScrollArea.Content>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      {(["vertical", "horizontal"] as const).map((o) => (
        <BaseScrollArea.Scrollbar key={o} orientation={o}
          className="adv:flex adv:p-0.5 adv:opacity-0 adv:transition-opacity adv:duration-(--adv-duration-fast) adv:data-hovering:opacity-100 adv:data-scrolling:opacity-100 adv:data-[orientation=vertical]:w-2 adv:data-[orientation=horizontal]:h-2 adv:motion-reduce:transition-none">
          <BaseScrollArea.Thumb className="adv:w-full adv:rounded-pill adv:bg-ink-muted adv:fc-mark" />
        </BaseScrollArea.Scrollbar>
      ))}
    </BaseScrollArea.Root>
  );
}

/* ---------- Separator ---------- */

/** Hairline rule between groups of content. Vertical in toolbars. */
export function Separator(props: Locked<BaseSeparator.Props>) {
  return <BaseSeparator className="adv:shrink-0 adv:bg-hairline adv:data-[orientation=horizontal]:h-px adv:data-[orientation=horizontal]:w-full adv:data-[orientation=vertical]:w-px adv:data-[orientation=vertical]:self-stretch" {...own(props)} />;
}

