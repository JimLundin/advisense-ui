import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cx, focusRing, motion, text, type Locked, segmentedScroll, segmentedTrack, segmentedItem, segmentedOn, own, scrollFade, blocks, rhythm } from "../recipes";
import { pressLabel, useReveal, useScrollEdges, useMergedRef } from "../hooks";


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
  underline: "adv:flex adv:gap-6 adv:overflow-x-auto adv:overscroll-x-contain adv:border-b adv:border-hairline adv:[scrollbar-width:none]",
  segmented: segmentedTrack,
};
const tabsTrigger: Record<TabsVariant, string> = {
  underline: cx(text.action, focusRing, motion,
    "adv:-mb-px adv:flex-none adv:cursor-pointer adv:whitespace-nowrap adv:text-left adv:pointer-coarse:min-h-(--adv-control-lg) adv:pointer-coarse:min-w-(--adv-control-lg) adv:border-0 adv:border-b-2 adv:border-transparent adv:fc-underline-off adv:px-0 adv:pt-2.5 adv:pb-3 adv:text-ink-muted adv:hover:text-ink",
    "adv:data-active:border-ink adv:data-active:text-ink adv:data-active:fc-underline adv:data-disabled:cursor-not-allowed adv:data-disabled:text-ink-muted"),
  segmented: cx(segmentedItem, segmentedOn),
};

/**
 * The row of tabs. Give it an aria-label. When the tabs don't fit their slot the row scrolls sideways and fades at
 * the end that has more tabs behind it.
 */
export function TabsList({ ref: appRef, ...props }: Locked<BaseTabs.List.Props>) {
  const v = React.useContext(TabsVariantContext);
  const [ref, edges] = useScrollEdges<HTMLDivElement>();
  const merged = useMergedRef<HTMLDivElement>(ref, appRef as React.Ref<HTMLDivElement> | undefined);
  /* Segmented: the scroller goes around the pill-shaped track, which keeps its outline. */
  if (v === "segmented") return <div ref={ref} data-adv-segmented className={cx(segmentedScroll, scrollFade[edges])}><BaseTabs.List activateOnFocus className={tabsList[v]} {...own(props)} ref={appRef} /></div>;
  return <BaseTabs.List activateOnFocus className={cx(tabsList[v], scrollFade[edges])} {...own(props)} ref={merged} />;
}

/** One tab. `value` links it to the TabsContent with the same value. */
export function TabsTrigger(props: Locked<BaseTabs.Tab.Props>) {
  const v = React.useContext(TabsVariantContext);
  return <BaseTabs.Tab className={tabsTrigger[v]} {...own(props)} />;
}

/** The panel shown for the tab with the same value. Blocks in it are spaced as in a Page. It stays mounted while hidden, so what was typed in it is kept; `keepMounted={false}` opts out. */
export function TabsContent({ ref: appRef, children, ...rest }: Locked<BaseTabs.Panel.Props>) {
  const reveal = useReveal<HTMLDivElement>(pressLabel);
  const ref = useMergedRef<HTMLDivElement>(reveal, appRef as React.Ref<HTMLDivElement> | undefined);
  return <BaseTabs.Panel keepMounted className={cx(focusRing, "adv:type-body-ui adv:text-ink")} {...own(rest)} ref={ref}><div className={blocks(children, rhythm)}>{children}</div></BaseTabs.Panel>;
}

