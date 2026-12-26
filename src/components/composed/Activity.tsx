import * as React from "react";
import { type WorkState } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { WorkLine } from "./WorkLine";

export interface ActivityProps extends PartProps {
  /** What is being done now: "Reading 14 documents". When it is over, what was done: "Read 14 documents". Announced to screen readers when it changes. */
  label: string;
  /** What exactly, in quiet text: the file, the search, the command. May change often; it is not announced. */
  description?: string;
  /** How far it has come. Default "running". */
  state?: WorkState;
  /** Material Symbols name for the kind of work, once it is done. Without it, a tick. */
  icon?: string;
  /** When the work began. Shows how long it has taken, counting every second. */
  since?: Date;
  /** How many seconds it took, once it is over. In place of `since`. */
  seconds?: number;
  /** What a person can do about it: a small Button that stops it. */
  actions?: React.ReactNode;
  /** What it consists of: a Timeline of its steps, or a Text. The line then opens and closes it. */
  children?: React.ReactNode;
  /** Whether what it consists of shows from the start. */
  defaultOpen?: boolean;
}

/**
 * One piece of work: what is being done, for how long, and a way to stop it. It can't say how far it has come; Progress does
 * that. When the work is over it can stay, as one quiet line about what was done, with the steps inside.
 */
export function Activity({ label, ...rest }: ActivityProps) {
  return <WorkLine label={label} said={label} {...own(rest)} />;
}
