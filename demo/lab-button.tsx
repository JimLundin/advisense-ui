/** The way to the device lab's options from inside a demo. Only there while the lab shows the demo as the whole screen. */
import { Button } from "@advisense/ui";

/** The lab gives this name to the frame that fills the screen. */
export const LAB_FRAME = "advisense-lab";
/** What the button tells the lab. */
export const LAB_OPTIONS = "advisense-lab-options";

/** An element or nothing, not a component that draws nothing: a top bar given that would keep an empty group for it. */
export const labButton = window.name === LAB_FRAME && window.parent !== window
  ? <Button variant="ghost" icon="tune" aria-label="Lab options" onClick={() => window.parent.postMessage(LAB_OPTIONS, "*")} />
  : undefined;
