import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cx, type Locked, backdrop, overlaySurface, popup, positioner, popMotion, selected, text, own } from "../recipes";
import { Heading } from "./Typography";
import { Button } from "./Button";

/* Shared positioning props for every anchored popup (popover, hover card, tooltip, menus, select). */
export interface PlacementProps {
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** Distance from the trigger in px. Default 8. */
  sideOffset?: number;
}

/* ---------- Dialog layout parts, shared by Dialog, AlertDialog and Sheet ---------- */

/** Title row of a dialog or sheet: title and description stacked. */
export function DialogHeader({ children }: { children: React.ReactNode }) {
  return <div className="adv:flex adv:flex-col adv:gap-2 adv:px-6 adv:pt-6 adv:pr-14">{children}</div>;
}
/** Scrollable body of a dialog or sheet. */
export function DialogBody({ children }: { children: React.ReactNode }) {
  return <div className="adv:min-h-0 adv:flex-1 adv:overflow-y-auto adv:px-6 adv:py-4 adv:type-body-ui">{children}</div>;
}
/** Action row: buttons right-aligned, primary last. */
export function DialogFooter({ children }: { children: React.ReactNode }) {
  return <div className="adv:flex adv:flex-col-reverse adv:gap-2 adv:px-6 adv:pb-6 adv:*:w-full adv:medium:flex-row adv:medium:flex-wrap adv:medium:justify-end adv:medium:*:w-auto">{children}</div>;
}

const titleClass = "adv:m-0 adv:type-headline-xs adv:text-ink";
const descriptionClass = cx(text.muted, "adv:m-0 adv:type-body-sm");
const closeCorner = "adv:absolute adv:top-4 adv:right-4";

/* ---------- Dialog ---------- */

export const Dialog = BaseDialog.Root;
/** Opens the dialog. Pass `render={<Button …/>}` to use one of our buttons as the trigger. */
export const DialogTrigger = BaseDialog.Trigger as React.ComponentType<Locked<BaseDialog.Trigger.Props>>;
/** Closes the dialog. Pass `render={<Button …/>}`. */
export const DialogClose = BaseDialog.Close as React.ComponentType<Locked<BaseDialog.Close.Props>>;

export interface DialogContentProps extends Locked<BaseDialog.Popup.Props> {
  /** Width: "sm" 400px, "md" 520px (default), "lg" 720px. */
  size?: "sm" | "md" | "lg";
  /** Hides the corner close button (for dialogs that must be answered). */
  hideClose?: boolean;
}
const dialogWidth = { sm: "adv:medium:max-w-100", md: "adv:medium:max-w-130", lg: "adv:medium:max-w-180" } as const;
/** Phones: a bottom sheet across the full width. From sm up: centred over the scrim. One component, two shapes. */
const centered = "adv:fixed adv:inset-0 adv:z-50 adv:grid adv:items-end adv:medium:place-items-center adv:medium:p-6";
const dialogShape = cx("adv:relative adv:flex adv:w-full adv:flex-col adv:border adv:border-hairline adv:max-medium:border-x-0 adv:max-medium:border-b-0 adv:max-medium:max-h-[90dvh] adv:max-medium:pb-[env(safe-area-inset-bottom)] adv:medium:max-h-[calc(100dvh-3rem)]", overlaySurface,
  popMotion, "adv:max-medium:data-starting-style:translate-y-full adv:max-medium:data-ending-style:translate-y-full adv:medium:data-starting-style:translate-y-2 adv:medium:data-ending-style:translate-y-2");

/** The modal surface: square, flat, over a scrim; focus is trapped and returned. */
export function DialogContent({ size = "md", hideClose, children, ...rest }: DialogContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop className={backdrop} />
      <BaseDialog.Viewport className={centered}>
        <BaseDialog.Popup className={cx(dialogShape, dialogWidth[size])} {...own(rest)}>
          {children}
          {!hideClose && (
            <span className={closeCorner}>
              <BaseDialog.Close render={<Button variant="ghost" size="sm" icon="close" aria-label="Close" />} />
            </span>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}
export function DialogTitle(props: Locked<BaseDialog.Title.Props>) {
  return <BaseDialog.Title className={titleClass} {...own(props)} />;
}
export function DialogDescription(props: Locked<BaseDialog.Description.Props>) {
  return <BaseDialog.Description className={descriptionClass} {...own(props)} />;
}

/* ---------- Alert dialog ---------- */

export const AlertDialog = BaseAlertDialog.Root;
export const AlertDialogTrigger = BaseAlertDialog.Trigger as React.ComponentType<Locked<BaseAlertDialog.Trigger.Props>>;

/** A dialog that interrupts to confirm a consequential action. No corner close: the person must choose. */
export function AlertDialogContent({ children, ...rest }: Locked<BaseAlertDialog.Popup.Props>) {
  return (
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop className={backdrop} />
      <BaseAlertDialog.Viewport className={centered}>
        <BaseAlertDialog.Popup className={cx(dialogShape, "adv:medium:max-w-110")} {...own(rest)}>
          {children}
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Viewport>
    </BaseAlertDialog.Portal>
  );
}
export function AlertDialogTitle(props: Locked<BaseAlertDialog.Title.Props>) {
  return <BaseAlertDialog.Title className={titleClass} {...own(props)} />;
}
export function AlertDialogDescription(props: Locked<BaseAlertDialog.Description.Props>) {
  return <BaseAlertDialog.Description className={descriptionClass} {...own(props)} />;
}
/** Secondary button that closes the alert dialog. */
export function AlertDialogCancel({ children = "Cancel" }: { children?: string }) {
  return <BaseAlertDialog.Close render={<Button variant="secondary" />}>{children}</BaseAlertDialog.Close>;
}
/** Primary button that runs the action, then closes. */
export function AlertDialogAction({ children, onClick }: { children: string; onClick?: () => void }) {
  return <BaseAlertDialog.Close render={<Button variant="primary" />} onClick={onClick}>{children}</BaseAlertDialog.Close>;
}

/* ---------- Sheet (side panel / bottom drawer, swipe to dismiss) ---------- */

export type SheetSide = "right" | "left" | "bottom" | "top";
const sheetPlace: Record<SheetSide, string> = {
  right: "adv:border-l adv:border-hairline adv:top-0 adv:right-0 adv:h-dvh adv:w-[min(480px,100vw)] adv:data-starting-style:translate-x-full adv:data-ending-style:translate-x-full",
  left: "adv:border-r adv:border-hairline adv:top-0 adv:left-0 adv:h-dvh adv:w-[min(480px,100vw)] adv:data-starting-style:-translate-x-full adv:data-ending-style:-translate-x-full",
  bottom: "adv:border-t adv:border-hairline adv:bottom-0 adv:inset-x-0 adv:max-h-[85dvh] adv:data-starting-style:translate-y-full adv:data-ending-style:translate-y-full",
  top: "adv:border-b adv:border-hairline adv:top-0 adv:inset-x-0 adv:max-h-[85dvh] adv:data-starting-style:-translate-y-full adv:data-ending-style:-translate-y-full",
};
const swipe: Record<SheetSide, "right" | "left" | "down" | "up"> = { right: "right", left: "left", bottom: "down", top: "up" };
const SheetSideContext = React.createContext<SheetSide>("right");

export interface SheetProps extends Omit<BaseDrawer.Root.Props, "swipeDirection"> {
  /** Edge the sheet slides from. Default "right"; "bottom" is the mobile drawer. */
  side?: SheetSide;
}
/** Root of a sheet. Swipe toward its edge to dismiss. */
export function Sheet({ side = "right", ...rest }: SheetProps) {
  return (
    <SheetSideContext.Provider value={side}>
      <BaseDrawer.Root swipeDirection={swipe[side]} {...own(rest)} />
    </SheetSideContext.Provider>
  );
}
export const SheetTrigger = BaseDrawer.Trigger as React.ComponentType<Locked<BaseDrawer.Trigger.Props>>;
export const SheetClose = BaseDrawer.Close as React.ComponentType<Locked<BaseDrawer.Close.Props>>;

/** The panel: full height at the side, or up to 85% of the screen at the top or bottom. */
export function SheetContent({ children, ...rest }: Locked<BaseDrawer.Popup.Props>) {
  const side = React.useContext(SheetSideContext);
  return (
    <BaseDrawer.Portal>
      <BaseDrawer.Backdrop className={backdrop} />
      <BaseDrawer.Viewport className="adv:fixed adv:inset-0 adv:z-50 adv:pointer-events-none">
        <BaseDrawer.Popup className={cx("adv:pointer-events-auto adv:fixed adv:flex adv:flex-col adv:transition-transform adv:duration-300 adv:ease-out adv:motion-reduce:transition-none", overlaySurface, sheetPlace[side])} {...own(rest)}>
          {side === "bottom" && <span aria-hidden className="adv:mx-auto adv:mt-3 adv:h-1 adv:w-10 adv:flex-none adv:rounded-pill adv:bg-hairline" />}
          <BaseDrawer.Content className="adv:relative adv:flex adv:min-h-0 adv:flex-1 adv:flex-col">
            {children}
            <span className={closeCorner}>
              <BaseDrawer.Close render={<Button variant="ghost" size="sm" icon="close" aria-label="Close" />} />
            </span>
          </BaseDrawer.Content>
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
}
export function SheetTitle(props: Locked<BaseDrawer.Title.Props>) {
  return <BaseDrawer.Title className={titleClass} {...own(props)} />;
}
export function SheetDescription(props: Locked<BaseDrawer.Description.Props>) {
  return <BaseDrawer.Description className={descriptionClass} {...own(props)} />;
}

/* ---------- Popover ---------- */

export const Popover = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger as React.ComponentType<Locked<BasePopover.Trigger.Props>>;
export const PopoverClose = BasePopover.Close as React.ComponentType<Locked<BasePopover.Close.Props>>;

export interface PopoverContentProps extends PlacementProps, Locked<BasePopover.Popup.Props> {}
/** Anchored panel for short, non-modal content: a filter form, a small explanation, quick settings. */
export function PopoverContent({ side = "bottom", align = "center", sideOffset = 8, children, ...rest }: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner className={positioner} side={side} align={align} sideOffset={sideOffset}>
        <BasePopover.Popup className={cx(popup, "adv:w-72 adv:p-4 adv:type-body-sm")} {...own(rest)}>{children}</BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
export function PopoverTitle(props: Locked<BasePopover.Title.Props>) {
  return <BasePopover.Title className={cx(titleClass, "adv:mb-1 adv:type-body-ui adv:font-bold")} {...own(props)} />;
}
export function PopoverDescription(props: Locked<BasePopover.Description.Props>) {
  return <BasePopover.Description className={descriptionClass} {...own(props)} />;
}

/* ---------- Hover card ---------- */

export const HoverCard = BasePreviewCard.Root;
export const HoverCardTrigger = BasePreviewCard.Trigger as React.ComponentType<Locked<BasePreviewCard.Trigger.Props>>;
export interface HoverCardContentProps extends PlacementProps, Locked<BasePreviewCard.Popup.Props> {}
/** Preview of a linked person, article or entity, shown on hover and focus. */
export function HoverCardContent({ side = "bottom", align = "center", sideOffset = 8, children, ...rest }: HoverCardContentProps) {
  return (
    <BasePreviewCard.Portal>
      <BasePreviewCard.Positioner className={positioner} side={side} align={align} sideOffset={sideOffset}>
        <BasePreviewCard.Popup className={cx(popup, "adv:w-80 adv:p-4 adv:type-body-sm")} {...own(rest)}>{children}</BasePreviewCard.Popup>
      </BasePreviewCard.Positioner>
    </BasePreviewCard.Portal>
  );
}

/* ---------- Tooltip ---------- */

/** Put once near the app root: tooltips then open instantly when moving between triggers. */
export const TooltipProvider = BaseTooltip.Provider;
export const Tooltip = BaseTooltip.Root;
/** The element the tooltip describes. Pass `render={<Button …/>}`. */
export const TooltipTrigger = BaseTooltip.Trigger as React.ComponentType<Locked<BaseTooltip.Trigger.Props>>;
export interface TooltipContentProps extends PlacementProps, Locked<BaseTooltip.Popup.Props> {}
/** Black mono label. One short line, no interactive content. */
export function TooltipContent({ side = "top", align = "center", sideOffset = 6, ...rest }: TooltipContentProps) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner className={positioner} side={side} align={align} sideOffset={sideOffset}>
        <BaseTooltip.Popup className={cx(selected, "adv:type-label adv:z-50 adv:px-2.5 adv:py-1.5 adv:origin-(--transform-origin)", popMotion)} {...own(rest)} />
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}
