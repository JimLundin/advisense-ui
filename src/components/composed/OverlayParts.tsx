import * as React from "react";
import { cx, innerRhythm, actionRow, overlayColumn } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { blocks } from "../../content";
import { FailedContext, FormFillContext, OverlayFrameContext } from "../../contexts";
import { Alert } from "./Alert";

/* ---------- The parts inside a dialog or a sheet: Dialog, AlertDialog and Sheet share them ---------- */

/** Title row of a dialog or sheet: title and description stacked. */
export function DialogHeader({ children, ...rest }: PartProps & { children: React.ReactNode }) {
  return <div className="adv:flex adv:flex-col adv:gap-2 adv:px-6 adv:pt-6 adv:pr-14" {...own(rest)}>{children}</div>;
}
/** Scrollable body of a dialog or sheet. Blocks in it are spaced as in a Section. */
export function DialogBody({ children, ...rest }: PartProps & { children: React.ReactNode }) {
  const fill = React.useContext(FormFillContext);
  return (
    /* The frame is there without a pill too: one can come later, and the fields must not be mounted afresh for it. */
    <div data-adv-dialog-middle className={overlayColumn}>
      {fill}
      {/* It ends above the pill, so that no field is under it. In a low window the pill floats over the end of it (FormFill), and it keeps that room free at its end. */}
      <div data-adv-dialog-body className={cx("adv:min-h-0 adv:flex-1 adv:overflow-y-auto adv:px-6 adv:pt-4 adv:type-body-ui", fill ? "adv:pb-1 adv:[[data-over]~&]:pb-20" : "adv:pb-4")} {...own(rest)}>
        <div className={blocks(children, innerRhythm)}><OverlayFrameContext.Provider value={false}>{children}</OverlayFrameContext.Provider></div>
      </div>
    </div>
  );
}
/** Action row: buttons right-aligned, primary last. It keeps 24px above itself, whether a body or only the header comes before it. */
export function DialogFooter({ children, ...rest }: PartProps & { children: React.ReactNode }) {
  const failed = React.useContext(FailedContext);
  return (
    <>
      {failed && <div className="adv:px-6 adv:pt-5"><Alert tone="error" title={failed} /></div>}
      {/* On phones each button has a line of its own, the last one on top. What is not a button keeps its size and comes before them. */}
      <div className={cx(actionRow, "adv:p-6 adv:[[data-adv-dialog-middle]+&]:pt-2 adv:max-medium:flex-wrap-reverse adv:max-medium:[--adv-button-basis:100%] adv:max-medium:[&>:not(button,a,[data-adv-small=button])]:order-1 adv:medium:justify-end")} {...own(rest)}>{children}</div>
    </>
  );
}
