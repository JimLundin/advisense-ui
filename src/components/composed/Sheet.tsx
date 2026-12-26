import * as React from "react";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { cx, overlayTitle, overlayDescription, closeCorner, backdrop, overlayColumn, overlaySurface } from "../../recipes";
import { own, locked, type Locked } from "../../lock";
import { datesIn } from "../../content";
import { useKeyboardRoom, useMergedRef } from "../../hooks";
import { useFirstField } from "../../focus";
import { useSmoothHeight } from "../../motion";
import { ModalPopups, OverlayFrame, SurfacePortal, useModalLayer } from "../../surface";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";

/* ---------- Sheet (side panel / bottom drawer, swipe to dismiss) ---------- */

export type SheetSide = "right" | "left" | "bottom" | "top";
/* Against the edges of the screen, so the panel keeps its content clear of the camera, the status bar and the home indicator. */
const sheetPlace: Record<SheetSide, string> = {
  right: "adv:border-l adv:border-edge adv:rounded-l-(--adv-shape-sheet) adv:top-(--adv-seen-top,0px) adv:right-0 adv:h-(--adv-seen,100dvh) adv:w-[min(480px,100vw)] adv:[--adv-out:100%_0] adv:pt-(--adv-safe-top) adv:pr-(--adv-safe-right) adv:pb-(--adv-safe-bottom)",
  left: "adv:border-r adv:border-edge adv:rounded-r-(--adv-shape-sheet) adv:top-(--adv-seen-top,0px) adv:left-0 adv:h-(--adv-seen,100dvh) adv:w-[min(480px,100vw)] adv:[--adv-out:-100%_0] adv:pt-(--adv-safe-top) adv:pl-(--adv-safe-left) adv:pb-(--adv-safe-bottom)",
  bottom: "adv:border-t adv:border-edge adv:rounded-t-(--adv-shape-sheet) adv:bottom-(--adv-under,0px) adv:inset-x-0 adv:max-h-[calc(var(--adv-seen,100dvh)*0.85)] adv:[--adv-out:0_100%] adv:pr-(--adv-safe-right) adv:pl-(--adv-safe-left) adv:pb-(--adv-safe-bottom)",
  top: "adv:border-b adv:border-edge adv:rounded-b-(--adv-shape-sheet) adv:top-(--adv-seen-top,0px) adv:inset-x-0 adv:max-h-[calc(var(--adv-seen,100dvh)*0.85)] adv:[--adv-out:0_-100%] adv:pt-(--adv-safe-top) adv:pr-(--adv-safe-right) adv:pl-(--adv-safe-left)",
};
const swipe: Record<SheetSide, "right" | "left" | "down" | "up"> = { right: "right", left: "left", bottom: "down", top: "up" };
const SheetSideContext = React.createContext<SheetSide>("right");

export interface SheetProps extends Omit<BaseDrawer.Root.Props, "swipeDirection"> {
  /** Edge the sheet slides from. Default "right"; "bottom" is the mobile drawer. */
  side?: SheetSide;
}
/** Root of a sheet. Swipe toward its edge to dismiss. As with a Dialog, a press on the backdrop closes an open popup first. */
export function Sheet({ side = "right", onOpenChange, ...rest }: SheetProps) {
  const layer = useModalLayer(onOpenChange);
  return (
    <SheetSideContext.Provider value={side}>
      <ModalPopups value={layer.popups}>
        <BaseDrawer.Root swipeDirection={swipe[side]} {...own(rest)} onOpenChange={layer.onOpenChange} />
      </ModalPopups>
    </SheetSideContext.Provider>
  );
}
/** Opens the sheet. Pass `render={<Button …/>}`. */
export const SheetTrigger = locked<BaseDrawer.Trigger.Props>(BaseDrawer.Trigger, "SheetTrigger");
/** Closes the sheet. Pass `render={<Button …/>}`. */
export const SheetClose = locked<BaseDrawer.Close.Props>(BaseDrawer.Close, "SheetClose");

/** The panel: full height at the side, or up to 85% of the screen at the top or bottom. */
export function SheetContent({ children, ref: appRef, ...rest }: Locked<BaseDrawer.Popup.Props>) {
  const [popup, firstField] = useFirstField();
  const ref = useMergedRef<HTMLDivElement>(useSmoothHeight<HTMLDivElement>(), popup, appRef);
  const t = useStrings();
  const side = React.useContext(SheetSideContext);
  return (
    <SurfacePortal part={BaseDrawer.Portal}>
      <BaseDrawer.Backdrop className={backdrop} />
      <BaseDrawer.Viewport ref={useKeyboardRoom<HTMLDivElement>()} className="adv:fixed adv:inset-0 adv:z-(--adv-layer-overlay) adv:pointer-events-none">
        <BaseDrawer.Popup className={cx("adv:pointer-events-auto adv:fixed adv:flex adv:flex-col adv:move-sheet", overlaySurface, sheetPlace[side])} initialFocus={firstField} {...own(rest)} ref={ref}>
          {side === "bottom" && <span aria-hidden className="adv:mx-auto adv:mt-3 adv:h-1 adv:w-10 adv:flex-none adv:rounded-pill adv:bg-hairline" />}
          <BaseDrawer.Content className={overlayColumn}>
            <OverlayFrame>{children}</OverlayFrame>
            <span className={closeCorner}>
              <BaseDrawer.Close render={<Button variant="ghost" size="sm" icon="close" aria-label={t.close} />} />
            </span>
          </BaseDrawer.Content>
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </SurfacePortal>
  );
}
/** The sheet's title, and its accessible name. Every sheet needs one. */
export function SheetTitle(props: Locked<BaseDrawer.Title.Props>) {
  return <BaseDrawer.Title className={overlayTitle} {...own(props)} />;
}
/** One or two lines under the title. */
export function SheetDescription(props: Locked<BaseDrawer.Description.Props>) {
  return <BaseDrawer.Description className={overlayDescription} {...own(props)}>{datesIn(props.children)}</BaseDrawer.Description>;
}
