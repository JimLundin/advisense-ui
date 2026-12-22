import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cx, focusRing, motion, text, touchTarget, type Locked, own, ownWidth, blocks, innerRhythm } from "../recipes";
import { pressLabel, useMergedRef, useReveal } from "../hooks";
import { Icon } from "./Icon";

/** Height transition shared by Accordion and Collapsible panels (Base UI measures the height). */
const panelMotion = cx(
  "adv:overflow-hidden adv:transition-[height] adv:duration-(--adv-duration-base) adv:ease-out adv:motion-reduce:transition-none",
  "adv:data-starting-style:h-0 adv:data-ending-style:h-0 adv:[&[hidden]:not([hidden='until-found'])]:hidden",
);

/* ---------- Accordion ---------- */

/** Stacked sections that open one at a time (or several, with `multiple`). Hairline rules between rows. */
export function Accordion(props: Locked<BaseAccordion.Root.Props>) {
  return <BaseAccordion.Root className="adv:flex adv:w-full adv:flex-col adv:border-t adv:border-ink" {...own(props)} />;
}

/** One section: an AccordionTrigger and an AccordionContent. Give it a `value` to open it from the app. */
export function AccordionItem(props: Locked<BaseAccordion.Item.Props>) {
  return <BaseAccordion.Item className="adv:border-b adv:border-hairline" {...own(props)} />;
}

/** The row heading. Renders an h3 with the toggle button inside. */
export const AccordionTrigger = React.forwardRef<HTMLElement, Locked<BaseAccordion.Trigger.Props>>(function AccordionTrigger({ children, ...rest }, ref) {
  return (
    <BaseAccordion.Header className="adv:m-0">
      <BaseAccordion.Trigger ref={ref} className={cx(focusRing, motion,
        "adv:group adv:flex adv:w-full adv:cursor-pointer adv:items-center adv:justify-between adv:gap-4 adv:px-0 adv:py-4 adv:text-left adv:type-headline-xs adv:text-ink adv:hover:text-ink-muted adv:data-disabled:cursor-not-allowed adv:data-disabled:text-ink-muted")} {...own(rest)}>
        {children}
        <span className="adv:flex adv:flex-none adv:transition-transform adv:duration-(--adv-duration-base) adv:group-data-panel-open:rotate-45 adv:motion-reduce:transition-none"><Icon name="add" /></span>
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
});

/** The section's content. It stays mounted while closed, so what was typed in it is kept; `keepMounted={false}` opts out. Blocks in it are spaced as in a Section. */
export function AccordionContent({ ref: appRef, children, ...rest }: Locked<BaseAccordion.Panel.Props>) {
  const ref = useMergedRef<HTMLDivElement>(useReveal<HTMLDivElement>(pressLabel), appRef as React.Ref<HTMLDivElement> | undefined);
  return (
    <BaseAccordion.Panel keepMounted className={cx(panelMotion, "adv:h-(--accordion-panel-height)")} {...own(rest)} ref={ref}>
      <div className={cx("adv:pb-5 adv:type-body-ui adv:text-ink", blocks(children, innerRhythm))}>{children}</div>
    </BaseAccordion.Panel>
  );
}

/* ---------- Collapsible ---------- */

/** Where the trigger of a Collapsible announces itself, so that its panel can be opened from within (useReveal). */
const TriggerContext = React.createContext<React.MutableRefObject<HTMLElement | null>>({ current: null });

/** One part that opens and closes, without the rules of an Accordion. Holds a CollapsibleTrigger and a CollapsibleContent. */
export const Collapsible = React.forwardRef<HTMLDivElement, Locked<BaseCollapsible.Root.Props>>(function Collapsible(props, ref) {
  const trigger = React.useRef<HTMLElement | null>(null);
  return <TriggerContext.Provider value={trigger}><BaseCollapsible.Root {...own(props)} ref={ref} /></TriggerContext.Provider>;
});

/** Text trigger with a chevron that turns when open. Pass `render={<Button …/>}` for a button trigger. */
export const CollapsibleTrigger = React.forwardRef<HTMLButtonElement, Locked<BaseCollapsible.Trigger.Props>>(function CollapsibleTrigger({ children, ...rest }, appRef) {
  const ref = useMergedRef<HTMLButtonElement>(React.useContext(TriggerContext) as React.Ref<HTMLButtonElement>, appRef);
  if (rest.render) return <BaseCollapsible.Trigger ref={ref} {...own(rest)}>{children}</BaseCollapsible.Trigger>;
  return (
    <BaseCollapsible.Trigger ref={ref} className={cx(focusRing, text.action, touchTarget, ownWidth, "adv:group adv:inline-flex adv:cursor-pointer adv:items-center adv:gap-1 adv:text-ink")} {...own(rest)}>
      <span className="adv:flex adv:transition-transform adv:duration-(--adv-duration-fast) adv:group-data-panel-open:rotate-90 adv:motion-reduce:transition-none"><Icon name="chevron_right" /></span>
      {children}
    </BaseCollapsible.Trigger>
  );
});

/** The part that opens and closes. Kept mounted, as AccordionContent. */
export function CollapsibleContent({ ref: appRef, ...rest }: Locked<BaseCollapsible.Panel.Props>) {
  const trigger = React.useContext(TriggerContext);
  const ref = useMergedRef<HTMLDivElement>(useReveal<HTMLDivElement>(() => trigger.current?.click()), appRef as React.Ref<HTMLDivElement> | undefined);
  return <BaseCollapsible.Panel keepMounted className={cx(panelMotion, "adv:h-(--collapsible-panel-height)")} {...own(rest)} ref={ref} />;
}

