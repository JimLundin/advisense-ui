import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { cx, overlayTitle, overlayDescription, closeCorner, backdrop, overlaySurface } from "../../recipes";
import { own, locked, type Locked, type PartProps } from "../../lock";
import { datesIn } from "../../content";
import { promised, useKeyboardRoom, useMergedRef } from "../../hooks";
import { useFirstField } from "../../focus";
import { useGrowth, useOpener, useSmoothHeight } from "../../motion";
import { FailedContext } from "../../contexts";
import { ModalPopups, OverlayFrame, SurfacePortal, useModalLayer } from "../../surface";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";

/** What opens a dialog fades out while it is open: it became the dialog. */
const opener = { "data-adv-opener": "" };

/* ---------- Dialog ---------- */

/** Root. A press on the backdrop closes the dialog, unless a list, menu or calendar was open in it: that press closes only the popup. */
export function Dialog<Payload>({ onOpenChange, ...rest }: BaseDialog.Root.Props<Payload>) {
  const layer = useModalLayer(onOpenChange);
  useOpener();
  return <ModalPopups value={layer.popups}><BaseDialog.Root {...own(rest)} onOpenChange={layer.onOpenChange} /></ModalPopups>;
}
/** Opens the dialog. Pass `render={<Button …/>}` to use one of our buttons as the trigger. */
export const DialogTrigger = locked<BaseDialog.Trigger.Props>(BaseDialog.Trigger, "DialogTrigger", opener);
/** Closes the dialog. Pass `render={<Button …/>}`. */
export const DialogClose = locked<BaseDialog.Close.Props>(BaseDialog.Close, "DialogClose");

export interface DialogContentProps extends Locked<BaseDialog.Popup.Props> {
  /** Width in the middle: "sm" 400px, "md" 520px (default), "lg" 720px. */
  size?: "sm" | "md" | "lg";
  /** Hides the corner close button (for dialogs that must be answered). */
  hideClose?: boolean;
  /** "center" (default): in the middle, and a sheet from the bottom on phones. "top": near the top at every size, 560px wide, for what one types in and that grows downwards, such as a search. */
  placement?: "center" | "top";
}
const dialogWidth = { sm: "adv:medium:max-w-100", md: "adv:medium:max-w-130", lg: "adv:medium:max-w-180" } as const;
/** Phones: a bottom sheet across the full width. From medium up: centred over the scrim. One component, two shapes. */
const centered = "adv:fixed adv:inset-x-0 adv:top-(--adv-seen-top,0px) adv:bottom-(--adv-under,0px) adv:z-(--adv-layer-overlay) adv:grid adv:grid-cols-[minmax(0,1fr)] adv:items-end adv:medium:place-items-center adv:medium:py-6 adv:medium:pr-[max(var(--adv-space-3),var(--adv-safe-right))] adv:medium:pl-[max(var(--adv-space-3),var(--adv-safe-left))]";
const dialogShape = cx("adv:relative adv:flex adv:w-full adv:flex-col adv:border adv:border-edge adv:overflow-clip adv:rounded-(--adv-shape-sheet) adv:max-medium:rounded-b-none adv:max-medium:border-x-0 adv:max-medium:border-b-0 adv:max-medium:max-h-[calc(var(--adv-seen,100dvh)*0.9)] adv:max-medium:pb-(--adv-safe-bottom) adv:medium:max-h-[calc(var(--adv-seen,100dvh)-3rem)]", overlaySurface,
  /* On a phone it lands on the edge of the screen, so it doesn't swing; on its way it is loose, with all its corners. */
  "adv:move-dialog adv:max-medium:[--adv-rise:100%] adv:max-medium:[--adv-rise-scale:1] adv:max-medium:[--adv-travel:var(--adv-motion-edge)] adv:max-medium:[--adv-travel-ease:var(--adv-motion-edge-ease)] adv:max-medium:data-starting-style:rounded-(--adv-shape-sheet) adv:max-medium:data-ending-style:rounded-(--adv-shape-sheet)");

/** Near the top at every size: what is typed in it stays above the keyboard, and it grows downwards. */
const atTop = "adv:fixed adv:inset-0 adv:z-(--adv-layer-overlay) adv:flex adv:items-start adv:justify-center adv:px-3 adv:pt-[12vh]";
const topShape = cx("adv:relative adv:w-full adv:max-w-140 adv:border adv:border-edge adv:overflow-clip adv:rounded-(--adv-shape-surface)", overlaySurface, "adv:move-dialog adv:[--adv-rise:-12px] adv:[--adv-rise-scale:0.94]");

/** The modal surface: square, flat, over a scrim; focus is trapped and returned. */
export function DialogContent({ size = "md", placement = "center", hideClose, children, ref: appRef, ...rest }: DialogContentProps) {
  const t = useStrings();
  const [popup, firstField] = useFirstField();
  const ref = useMergedRef<HTMLDivElement>(useGrowth<HTMLDivElement>(), useSmoothHeight<HTMLDivElement>(), popup, appRef);
  return (
    <SurfacePortal part={BaseDialog.Portal}>
      <BaseDialog.Backdrop className={backdrop} />
      <BaseDialog.Viewport ref={useKeyboardRoom<HTMLDivElement>()} className={placement === "top" ? atTop : centered}>
        <BaseDialog.Popup className={placement === "top" ? topShape : cx(dialogShape, dialogWidth[size])} initialFocus={firstField} {...own(rest)} ref={ref}>
          <OverlayFrame>{children}</OverlayFrame>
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
  return <BaseDialog.Description className={overlayDescription} {...own(props)}>{datesIn(props.children)}</BaseDialog.Description>;
}

/* ---------- Alert dialog ---------- */

/** The root's side of an answer that takes time: whether the dialog has to stay open, and how to close it afterwards. */
interface AlertRoot { waiting: React.MutableRefObject<boolean>; close: () => void }
const AlertRootContext = React.createContext<AlertRoot | null>(null);
/** The answer itself lives with the open dialog, so the next time it opens it starts afresh. */
interface Answer { waiting: boolean; failed?: string; run: (work: PromiseLike<unknown>, failedText: string) => void }
const AnswerContext = React.createContext<Answer | null>(null);

/** Root of a dialog that must be answered. A press outside does not close it, and nothing a person does closes it while its action is at work. */
export function AlertDialog<Payload>({ onOpenChange, actionsRef, ...rest }: BaseAlertDialog.Root.Props<Payload>) {
  useOpener();
  const inner = React.useRef<BaseAlertDialog.Root.Actions | null>(null);
  const actions = actionsRef ?? inner;
  const waiting = React.useRef(false);
  const root = React.useMemo<AlertRoot>(() => ({ waiting, close: () => actions.current?.close() }), [actions]);
  return (
    <AlertRootContext.Provider value={root}>
      <BaseAlertDialog.Root {...own(rest)} actionsRef={actions} onOpenChange={(open, details) => {
        if (!open && waiting.current && details.reason !== "imperative-action") details.cancel();
        else onOpenChange?.(open, details);
      }} />
    </AlertRootContext.Provider>
  );
}
/** Mounted with the open dialog. If the app closes it before the work is done, the result has nothing left to close. */
function AnswerFrame({ children }: { children: React.ReactNode }) {
  const root = React.useContext(AlertRootContext);
  const [state, setState] = React.useState<{ waiting: boolean; failed?: string }>({ waiting: false });
  const here = React.useRef(false);
  React.useEffect(() => {
    here.current = true;
    return () => { here.current = false; if (root) root.waiting.current = false; };
  }, [root]);
  const run = (work: PromiseLike<unknown>, failedText: string) => {
    const settle = (failed?: string) => {
      if (!here.current || !root) return;
      root.waiting.current = false;
      setState({ waiting: false, failed });
      if (failed === undefined) root.close();
    };
    if (root) root.waiting.current = true;
    setState({ waiting: true });
    work.then(() => settle(), () => settle(failedText));
  };
  return <AnswerContext.Provider value={{ ...state, run }}><FailedContext.Provider value={state.failed}>{children}</FailedContext.Provider></AnswerContext.Provider>;
}
/** Opens the dialog. Pass `render={<Button …/>}`. */
export const AlertDialogTrigger = locked<BaseAlertDialog.Trigger.Props>(BaseAlertDialog.Trigger, "AlertDialogTrigger", opener);

/** A dialog that interrupts to confirm a consequential action. No corner close: the person must choose. */
export function AlertDialogContent({ children, ref: appRef, ...rest }: Locked<BaseAlertDialog.Popup.Props>) {
  const ref = useMergedRef<HTMLDivElement>(useGrowth<HTMLDivElement>(), useSmoothHeight<HTMLDivElement>(), appRef);
  return (
    <SurfacePortal part={BaseAlertDialog.Portal}>
      <BaseAlertDialog.Backdrop className={backdrop} />
      <BaseAlertDialog.Viewport ref={useKeyboardRoom<HTMLDivElement>()} className={centered}>
        <BaseAlertDialog.Popup className={cx(dialogShape, "adv:medium:max-w-110")} {...own(rest)} ref={ref}>
          <OverlayFrame><AnswerFrame>{children}</AnswerFrame></OverlayFrame>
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
  return <BaseAlertDialog.Description className={overlayDescription} {...own(props)}>{datesIn(props.children)}</BaseAlertDialog.Description>;
}
/** Secondary button that closes the alert dialog. Off while the action is at work. */
export function AlertDialogCancel({ children, ...rest }: PartProps & { children?: string }) {
  const t = useStrings();
  return <BaseAlertDialog.Close disabled={React.useContext(AnswerContext)?.waiting} render={<Button variant="secondary" />} {...own(rest)}>{children ?? t.cancel}</BaseAlertDialog.Close>;
}
export interface AlertDialogActionProps extends PartProps {
  children: string;
  /** Runs the action, then the dialog closes. Return a promise and the dialog stays open, with the button busy, until the work is done. */
  onClick?: (() => void) | (() => PromiseLike<unknown>);
  /** What the person reads when that promise fails: what did not happen, and what they can do. Default: the provider's "That did not work. Try again." */
  errorText?: string;
}

/** Primary button that runs the action, then closes. If the action fails, the dialog stays open and says so, and the person can try again or cancel. */
export function AlertDialogAction({ children, onClick, errorText, ...rest }: AlertDialogActionProps) {
  const t = useStrings();
  const answer = React.useContext(AnswerContext);
  return (
    <BaseAlertDialog.Close render={<Button variant="primary" loading={answer?.waiting} />} {...own(rest)} onClick={(event) => {
      const work = answer?.waiting ? undefined : promised(onClick?.());
      if (work || answer?.waiting) event.preventBaseUIHandler();
      if (work) answer?.run(work, errorText ?? t.failed);
    }}>{children}</BaseAlertDialog.Close>
  );
}
