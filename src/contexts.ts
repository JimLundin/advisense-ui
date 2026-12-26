/** What a place tells the parts in it, so that a part never asks what it is in. */
import * as React from "react";
import type { ElementRef } from "./hooks";

/**
 * The element of the AppShell a component is inside, if any. Parts that leave the page through a portal but still
 * belong to the frame (toasts) read the shell's insets and theme from it instead of guessing them.
 */
export const ShellRootContext = React.createContext<HTMLElement | null>(null);

/** Where the Home of these apps is, if the AppShell around a part has `apps`. */
export const HomeContext = React.createContext<string | undefined>(undefined);

/** True inside a Field. Parts that behave differently there (a checkbox with its own label) read it. */
export const InFieldContext = React.createContext(false);

/**
 * True where rows reach the edges of their place and bring the gutter themselves: straight in AppShell or in the list pane
 * of a SplitView. False everywhere else, where the place has an edge of its own (a Page, a Section, a dialog) and the
 * text of a row lines up with it. The place decides, so a List never asks what it is in.
 */
export const EdgeRowsContext = React.createContext(false);

/** A box to write in (Textarea, MessageBar), as a control placed in it sees it: Dictation writes in it and follows its size. */
export interface TextBox {
  box: ElementRef<HTMLTextAreaElement>;
  /** Nothing can be written now. */
  off: boolean;
  /** Tells the box what the control in it needs: its place while someone speaks ("busy"), a line for a message ("problem"). */
  onDictation: (state: DictationState) => void;
  /** Called with the whole text once something was said and written in it: for a box where that is the end of it (FormFill). */
  onSaid?: (text: string) => void;
  /** The microphone was what opened the box: it listens from the start. */
  begins?: boolean;
  /** Called once a recording was thrown away, or a problem put aside. */
  onDiscarded?: () => void;
}
export type DictationState = "ready" | "busy" | "problem";
export const TextBoxContext = React.createContext<TextBox | null>(null);

/** True around the text box of a MessageBar: a Textarea there has no box of its own and grows with its text. */
export const InBarContext = React.createContext(false);

/** True above the box of a MessageBar while there is something in it to send. Answers put their buttons away then. */
export const UnsentContext = React.createContext(false);

/** True inside a ButtonGroup: each Button joins its neighbours. */
export const JoinedContext = React.createContext(false);

/** True in the row of a Pagination: a Button with a sign or two is as wide as it is high, and the one that is current is filled. */
export const PagesContext = React.createContext(false);

/**
 * True directly inside the frame of a dialog or sheet (beside its header, body and footer), false again in the body.
 * A Form there wraps the body and the footer, so it has to pass the frame's height on to them.
 */
export const OverlayFrameContext = React.createContext(false);

/** What a Form around a dialog's body and footer gives to the body: the pill that fills it in, which goes on to the footer when there is one. */
export const FormFillContext = React.createContext<React.ReactNode>(null);

/** The place a dialog's footer keeps for the pill that fills in the form, beside its buttons. Null outside a dialog, `el` null while there is no footer. */
export const FooterPlaceContext = React.createContext<{ el: HTMLElement | null; set: (el: HTMLElement | null) => void } | null>(null);

/** What went wrong with the answer to an AlertDialog. Its footer says so above the buttons. */
export const FailedContext = React.createContext<string | undefined>(undefined);
