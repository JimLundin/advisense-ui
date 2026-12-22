import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { cx, type Locked, overlayTitle, overlayDescription, closeCorner, backdrop, overlaySurface, popMotion, own, locked, blocks, innerRhythm } from "../recipes";
import { ModalPopups, SurfacePortal, useModalLayer } from "../surface";
import { useStrings } from "../provider";
import { OverlayFrameContext } from "../hooks";
import { Button } from "./Button";

/* ---------- Dialog layout parts, shared by Dialog, AlertDialog and Sheet ---------- */

/** Title row of a dialog or sheet: title and description stacked. */
export function DialogHeader({ children }: { children: React.ReactNode }) {
  return <div className="adv:flex adv:flex-col adv:gap-2 adv:px-6 adv:pt-6 adv:pr-14">{children}</div>;
}
/** Scrollable body of a dialog or sheet. Blocks in it are spaced as in a Section. */
export function DialogBody({ children }: { children: React.ReactNode }) {
  return <div data-adv-dialog-body className="adv:min-h-0 adv:flex-1 adv:overflow-y-auto adv:px-6 adv:py-4 adv:type-body-ui"><div className={blocks(children, innerRhythm)}><OverlayFrameContext.Provider value={false}>{children}</OverlayFrameContext.Provider></div></div>;
}
/** Action row: buttons right-aligned, primary last. It keeps 24px above itself, whether a body or only the header comes before it. */
export function DialogFooter({ children }: { children: React.ReactNode }) {
  return <div className="adv:flex adv:flex-col-reverse adv:gap-2 adv:px-6 adv:pt-6 adv:pb-6 adv:[[data-adv-dialog-body]+&]:pt-2 adv:*:w-full adv:medium:flex-row adv:medium:flex-wrap adv:medium:justify-end adv:medium:*:w-auto">{children}</div>;
}


/* ---------- Dialog ---------- */

/** Root. A press on the backdrop closes the dialog, unless a list, menu or calendar was open in it: that press closes only the popup. */
export function Dialog<Payload>({ onOpenChange, ...rest }: BaseDialog.Root.Props<Payload>) {
  const layer = useModalLayer(onOpenChange);
  return <ModalPopups value={layer.popups}><BaseDialog.Root {...own(rest)} onOpenChange={layer.onOpenChange} /></ModalPopups>;
}
/** Opens the dialog. Pass `render={<Button …/>}` to use one of our buttons as the trigger. */
export const DialogTrigger = locked<BaseDialog.Trigger.Props>(BaseDialog.Trigger, "DialogTrigger");
/** Closes the dialog. Pass `render={<Button …/>}`. */
export const DialogClose = locked<BaseDialog.Close.Props>(BaseDialog.Close, "DialogClose");

export interface DialogContentProps extends Locked<BaseDialog.Popup.Props> {
  /** Width: "sm" 400px, "md" 520px (default), "lg" 720px. */
  size?: "sm" | "md" | "lg";
  /** Hides the corner close button (for dialogs that must be answered). */
  hideClose?: boolean;
}
const dialogWidth = { sm: "adv:medium:max-w-100", md: "adv:medium:max-w-130", lg: "adv:medium:max-w-180" } as const;
/** Phones: a bottom sheet across the full width. From sm up: centred over the scrim. One component, two shapes. */
const centered = "adv:fixed adv:inset-0 adv:z-(--adv-layer-overlay) adv:grid adv:items-end adv:medium:place-items-center adv:medium:py-6 adv:medium:pr-[max(var(--adv-space-3),var(--adv-safe-right))] adv:medium:pl-[max(var(--adv-space-3),var(--adv-safe-left))]";
const dialogShape = cx("adv:relative adv:flex adv:w-full adv:flex-col adv:border adv:border-hairline adv:max-medium:border-x-0 adv:max-medium:border-b-0 adv:max-medium:max-h-[90dvh] adv:max-medium:pb-(--adv-safe-bottom) adv:medium:max-h-[calc(100dvh-3rem)]", overlaySurface,
  popMotion, "adv:max-medium:data-starting-style:translate-y-full adv:max-medium:data-ending-style:translate-y-full adv:medium:data-starting-style:translate-y-2 adv:medium:data-ending-style:translate-y-2");

/** The modal surface: square, flat, over a scrim; focus is trapped and returned. */
export function DialogContent({ size = "md", hideClose, children, ...rest }: DialogContentProps) {
  const t = useStrings();
  return (
    <SurfacePortal part={BaseDialog.Portal}>
      <BaseDialog.Backdrop className={backdrop} />
      <BaseDialog.Viewport className={centered}>
        <BaseDialog.Popup className={cx(dialogShape, dialogWidth[size])} {...own(rest)}>
          <OverlayFrameContext.Provider value>{children}</OverlayFrameContext.Provider>
          {!hideClose && (
            <span className={closeCorner}>
              <BaseDialog.Close render={<Button variant="ghost" size="sm" icon="close" aria-label={t.close} />} />
            </span>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </SurfacePortal>
  );
}
/** The dialog's title, and its accessible name. Every dialog needs one. */
export function DialogTitle(props: Locked<BaseDialog.Title.Props>) {
  return <BaseDialog.Title className={overlayTitle} {...own(props)} />;
}
/** One or two lines under the title; screen readers read it when the dialog opens. */
export function DialogDescription(props: Locked<BaseDialog.Description.Props>) {
  return <BaseDialog.Description className={overlayDescription} {...own(props)} />;
}

/* ---------- Alert dialog ---------- */

/** Root of a dialog that must be answered. A press outside does not close it. */
export const AlertDialog = BaseAlertDialog.Root;
/** Opens the dialog. Pass `render={<Button …/>}`. */
export const AlertDialogTrigger = locked<BaseAlertDialog.Trigger.Props>(BaseAlertDialog.Trigger, "AlertDialogTrigger");

/** A dialog that interrupts to confirm a consequential action. No corner close: the person must choose. */
export function AlertDialogContent({ children, ...rest }: Locked<BaseAlertDialog.Popup.Props>) {
  return (
    <SurfacePortal part={BaseAlertDialog.Portal}>
      <BaseAlertDialog.Backdrop className={backdrop} />
      <BaseAlertDialog.Viewport className={centered}>
        <BaseAlertDialog.Popup className={cx(dialogShape, "adv:medium:max-w-110")} {...own(rest)}>
          <OverlayFrameContext.Provider value>{children}</OverlayFrameContext.Provider>
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Viewport>
    </SurfacePortal>
  );
}
/** The question, and the dialog's accessible name. */
export function AlertDialogTitle(props: Locked<BaseAlertDialog.Title.Props>) {
  return <BaseAlertDialog.Title className={overlayTitle} {...own(props)} />;
}
/** What happens if the person goes on. */
export function AlertDialogDescription(props: Locked<BaseAlertDialog.Description.Props>) {
  return <BaseAlertDialog.Description className={overlayDescription} {...own(props)} />;
}
/** Secondary button that closes the alert dialog. */
export function AlertDialogCancel({ children }: { children?: string }) {
  const t = useStrings();
  return <BaseAlertDialog.Close render={<Button variant="secondary" />}>{children ?? t.cancel}</BaseAlertDialog.Close>;
}
export interface AlertDialogActionProps {
  children: string;
  /** Runs the action. The dialog closes by itself. */
  onClick?: () => void;
}

/** Primary button that runs the action, then closes. */
export function AlertDialogAction({ children, onClick }: AlertDialogActionProps) {
  return <BaseAlertDialog.Close render={<Button variant="primary" />} onClick={onClick}>{children}</BaseAlertDialog.Close>;
}

