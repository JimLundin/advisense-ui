import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cx, overlayTitle, overlayDescription, popup, popupFits, looseParts, positioner, popMotion } from "../../recipes";
import { own, locked, type Locked } from "../../lock";
import { datesIn } from "../../content";
import { ModalPopups, SurfacePortal, useModalLayer } from "../../surface";

/* Shared positioning props for every anchored popup (popover, hover card, tooltip, menus, select). */
export interface PlacementProps {
  /** Side of the trigger it opens on. It moves to another side when there is no room. */
  side?: "top" | "bottom" | "left" | "right";
  /** How it lines up with the trigger along that side. */
  align?: "start" | "center" | "end";
  /** Distance from the trigger in px. Default 8. */
  sideOffset?: number;
}

/* ---------- Popover ---------- */

/** The lists and calendars open inside a popover. Its content registers them, so that the popover itself stays out of it. */
const PopoverLayerContext = React.createContext<Set<HTMLElement> | null>(null);

/** Root. As with a Dialog, a press outside closes a list or calendar opened inside it first, and the popover next. */
export function Popover<Payload>({ onOpenChange, ...rest }: BasePopover.Root.Props<Payload>) {
  const layer = useModalLayer(onOpenChange);
  return <PopoverLayerContext.Provider value={layer.popups}><BasePopover.Root {...own(rest)} onOpenChange={layer.onOpenChange} /></PopoverLayerContext.Provider>;
}
/** Opens the popover. Pass `render={<Button …/>}`. */
export const PopoverTrigger = locked<BasePopover.Trigger.Props>(BasePopover.Trigger, "PopoverTrigger");
/** Closes the popover. Pass `render={<Button …/>}`. */
export const PopoverClose = locked<BasePopover.Close.Props>(BasePopover.Close, "PopoverClose");

export interface PopoverContentProps extends PlacementProps, Locked<BasePopover.Popup.Props> {
  /** Width: "md" 288px (default), with space around the content. "content": as wide as what is in it, which brings its own space, such as a Calendar. */
  size?: "md" | "content";
}
const popoverSize = { md: cx(looseParts, "adv:w-72 adv:p-4 adv:type-body-sm"), content: "adv:min-w-0 adv:max-w-(--available-width)" } as const;
/** Anchored panel for short, non-modal content: a filter form, a small explanation, quick settings. */
export function PopoverContent({ side = "bottom", align = "center", sideOffset = 8, size = "md", children, ...rest }: PopoverContentProps) {
  const popups = React.useContext(PopoverLayerContext);
  return (
    <SurfacePortal popup part={BasePopover.Portal}>
      <BasePopover.Positioner className={positioner} side={side} align={align} sideOffset={sideOffset} collisionPadding={size === "content" ? 8 : undefined}>
        <BasePopover.Popup className={cx(popup, popupFits, popoverSize[size])} {...own(rest)}><ModalPopups value={popups}>{children}</ModalPopups></BasePopover.Popup>
      </BasePopover.Positioner>
    </SurfacePortal>
  );
}
/** The panel's title, and its accessible name. */
export function PopoverTitle(props: Locked<BasePopover.Title.Props>) {
  return <BasePopover.Title className={cx(overlayTitle, "adv:mb-1")} {...own(props)} />;
}
/** Text under the title. */
export function PopoverDescription(props: Locked<BasePopover.Description.Props>) {
  return <BasePopover.Description className={overlayDescription} {...own(props)}>{datesIn(props.children)}</BasePopover.Description>;
}

/* ---------- Hover card ---------- */

/** Root: holds a HoverCardTrigger and a HoverCardContent. */
export const HoverCard = BasePreviewCard.Root;
/** The link or name that shows the card on hover and keyboard focus. */
export const HoverCardTrigger = locked<BasePreviewCard.Trigger.Props>(BasePreviewCard.Trigger, "HoverCardTrigger");
export interface HoverCardContentProps extends PlacementProps, Locked<BasePreviewCard.Popup.Props> {}
/** Preview of a linked person, article or entity, shown on hover and focus. */
export function HoverCardContent({ side = "bottom", align = "center", sideOffset = 8, children, ...rest }: HoverCardContentProps) {
  return (
    <SurfacePortal part={BasePreviewCard.Portal}>
      <BasePreviewCard.Positioner className={positioner} side={side} align={align} sideOffset={sideOffset}>
        <BasePreviewCard.Popup className={cx(popup, popupFits, looseParts, "adv:w-80 adv:p-4 adv:type-body-sm")} {...own(rest)}>{children}</BasePreviewCard.Popup>
      </BasePreviewCard.Positioner>
    </SurfacePortal>
  );
}

/* ---------- Tooltip ---------- */

/** Put once near the app root: tooltips then open instantly when moving between triggers. */
export const TooltipProvider = BaseTooltip.Provider;
/** Root: holds a TooltipTrigger and a TooltipContent. */
export const Tooltip = BaseTooltip.Root;
/** The element the tooltip describes. Pass `render={<Button …/>}`. */
export const TooltipTrigger = locked<BaseTooltip.Trigger.Props>(BaseTooltip.Trigger, "TooltipTrigger");
export interface TooltipContentProps extends PlacementProps, Locked<BaseTooltip.Popup.Props> {}
/** Black mono label. One short line, no interactive content. */
export function TooltipContent({ side = "top", align = "center", sideOffset = 6, ...rest }: TooltipContentProps) {
  return (
    <SurfacePortal part={BaseTooltip.Portal}>
      <BaseTooltip.Positioner className={positioner} side={side} align={align} sideOffset={sideOffset}>
        <BaseTooltip.Popup className={cx("adv:bg-ink adv:text-surface adv:fc-selected adv:type-label adv:z-(--adv-layer-overlay) adv:rounded-(--adv-shape-item) adv:px-2.5 adv:py-1.5 adv:origin-(--transform-origin)", popMotion)} {...own(rest)} />
      </BaseTooltip.Positioner>
    </SurfacePortal>
  );
}
