import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cx, focusRing, motion, noScrollbar, text, segmentedScroll, segmentedTrack, segmentedMark, segmentedItem, segmentedOn, scrollFade, rhythm } from "../../recipes";
import { own, type Locked } from "../../lock";
import { blocks } from "../../content";
import { useMergedRef } from "../../hooks";
import { useChosenInView, useSlidingMark } from "../../motion";
import { useScrollEdges } from "../../measure";
import { pressLabel, useReveal } from "../../focus";

/* ---------- Tabs ---------- */

type TabsVariant = "underline" | "segmented";
const TabsVariantContext = React.createContext<TabsVariant>("underline");

export interface TabsProps extends Locked<BaseTabs.Root.Props> {
  /** "underline" (default) for page sections; "segmented" for switching views of the same data. */
  variant?: TabsVariant;
}

/** Tabs: arrow keys move between tabs and show the tab they land on; each tab owns a panel. Compose TabsList, TabsTrigger and TabsContent. */
export function Tabs({ variant = "underline", ...rest }: TabsProps) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <BaseTabs.Root className="adv:flex adv:flex-col adv:gap-4" {...own(rest)} />
    </TabsVariantContext.Provider>
  );
}

const tabsList: Record<TabsVariant, string> = {
  underline: "adv:move-marks adv:flex adv:w-fit adv:min-w-full adv:gap-(--adv-tab-gap) adv:border-b adv:border-tab-rule",
  segmented: segmentedTrack,
};
const tabsMark: Record<TabsVariant, string> = {
  underline: "adv:sliding-mark adv:rounded-(--adv-shape-item) adv:border-b-2 adv:border-tab-line adv:bg-tab-on adv:shadow-(--adv-shadow-segment) adv:fc-underline",
  segmented: segmentedMark,
};
/**
 * Around a row that scrolls sideways. A scroller cuts off the focus ring, so the padding leaves room for it. Tabs that
 * all fit are in no scroller, and their ring stands free.
 */
const underlineScroll = cx(noScrollbar, "adv:-my-1 adv:min-w-0 adv:overflow-x-auto adv:overscroll-x-contain adv:p-1");
const tabsTrigger: Record<TabsVariant, string> = {
  underline: cx(text.action, focusRing, motion,
    "adv:-mb-px adv:flex-none adv:cursor-pointer adv:whitespace-nowrap adv:text-left adv:pointer-coarse:min-h-(--adv-control-lg) adv:pointer-coarse:min-w-(--adv-control-lg) adv:border-0 adv:border-b-2 adv:border-transparent adv:fc-underline-off adv:rounded-(--adv-shape-item) adv:px-(--adv-tab-pad) adv:pt-2.5 adv:pb-(--adv-tab-foot) adv:text-ink-muted adv:hover:text-ink",
    "adv:data-active:border-tab-line adv:data-active:bg-tab-on adv:data-active:shadow-(--adv-shadow-segment) adv:data-active:text-ink adv:data-active:fc-underline adv:data-disabled:cursor-not-allowed adv:data-disabled:text-ink-muted"),
  segmented: cx(segmentedItem, segmentedOn),
};

/**
 * The row of tabs. Give it an aria-label. When the tabs don't fit their slot the row scrolls sideways and fades at
 * the end that has more tabs behind it. The chosen tab is always brought into view.
 */
export function TabsList({ ref: appRef, ...rest }: Locked<BaseTabs.List.Props>) {
  const v = React.useContext(TabsVariantContext);
  const mark = useMergedRef<HTMLDivElement>(useSlidingMark<HTMLDivElement>(tabsMark[v]), appRef);
  const [scroller, edges, measured] = useScrollEdges<HTMLDivElement>();
  const ref = useMergedRef<HTMLDivElement>(scroller, useChosenInView<HTMLDivElement>());
  return <div ref={ref} data-adv-segmented={v === "segmented" ? "" : undefined} className={cx(v === "segmented" ? segmentedScroll : measured && edges === "none" ? "adv:min-w-0" : underlineScroll, scrollFade[edges])}><BaseTabs.List activateOnFocus className={tabsList[v]} {...own(rest)} ref={mark} /></div>;
}

/** One tab. `value` links it to the TabsContent with the same value. */
export function TabsTrigger(props: Locked<BaseTabs.Tab.Props>) {
  const v = React.useContext(TabsVariantContext);
  return <BaseTabs.Tab className={tabsTrigger[v]} {...own(props)} />;
}

/** The panel shown for the tab with the same value. Blocks in it are spaced as in a Page, or as in the Section or dialog the tabs are in. It stays mounted while hidden, so what was typed in it is kept; `keepMounted={false}` opts out. */
export function TabsContent({ ref: appRef, children, ...rest }: Locked<BaseTabs.Panel.Props>) {
  const reveal = useReveal<HTMLDivElement>(pressLabel);
  const ref = useMergedRef<HTMLDivElement>(reveal, appRef);
  return <BaseTabs.Panel keepMounted className={cx(focusRing, "adv:type-body-ui adv:text-ink")} {...own(rest)} ref={ref}><div className={blocks(children, rhythm)}>{children}</div></BaseTabs.Panel>;
}
