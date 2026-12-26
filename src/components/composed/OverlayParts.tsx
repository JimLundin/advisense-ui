import * as React from "react";
import { cx, innerRhythm, actionRow, overlayColumn } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { blocks } from "../../content";
import { FailedContext, FooterPlaceContext, FormFillContext, OverlayFrameContext } from "../../contexts";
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
      <div data-adv-dialog-body className="adv:min-h-0 adv:flex-1 adv:overflow-y-auto adv:px-6 adv:py-4 adv:type-body-ui" {...own(rest)}>
        <div className={blocks(children, innerRhythm)}><OverlayFrameContext.Provider value={false}>{children}</OverlayFrameContext.Provider></div>
      </div>
    </div>
  );
}
/** What stands before the buttons of a dialog or sheet, on their level, and takes the width they leave. Where that is too little, and on a phone, it has a line of its own above them. */
export const overlayRowStart = "adv:h-(--adv-control-md) adv:min-w-0 adv:flex-[999_1_--spacing(48)] adv:items-end adv:pointer-coarse:h-(--adv-control-lg) adv:max-medium:basis-full adv:max-medium:justify-center";
/** The same, opened: it takes the place of the whole row. On a phone the buttons stay in sight under it. */
export const overlayRowOver = "adv:relative adv:w-full adv:medium:absolute adv:medium:inset-x-6 adv:medium:bottom-6 adv:medium:w-auto adv:medium:max-w-130";
/** Action row: buttons right-aligned, primary last. It keeps 24px above itself, whether a body or only the header comes before it. */
export function DialogFooter({ children, ...rest }: PartProps & { children: React.ReactNode }) {
  const failed = React.useContext(FailedContext);
  const place = React.useContext(FooterPlaceContext);
  return (
    <>
      {failed && <div className="adv:px-6 adv:pt-5"><Alert tone="error" title={failed} /></div>}
      <div className="adv:relative adv:flex adv:flex-wrap adv:items-center adv:gap-2 adv:p-6 adv:[[data-adv-dialog-middle]+&]:pt-2">
        {/* The pill that fills in the form comes here: it does something to the whole form, as the buttons do. No box of its own, so it takes no room while there is none. */}
        <span ref={place?.set} className="adv:contents" />
        {/* On phones each button has a line of its own, the last one on top. What is not a button keeps its size and comes before them. */}
        <div className={cx(actionRow, "adv:flex-auto adv:max-medium:basis-full adv:max-medium:flex-wrap-reverse adv:max-medium:[--adv-button-basis:100%] adv:max-medium:[&>:not(button,a,[data-adv-small=button])]:order-1 adv:medium:justify-end adv:medium:[:has(>[data-over])+&]:invisible")} {...own(rest)}>{children}</div>
      </div>
    </>
  );
}
