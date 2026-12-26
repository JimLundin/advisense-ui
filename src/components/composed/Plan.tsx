import * as React from "react";
import { workOver, type WorkState } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { useStrings } from "../../provider";
import { Timeline, TimelineItem } from "./Timeline";
import { WorkLine } from "./WorkLine";

/** One step of a Plan. */
export interface PlanStep {
  /** Keeps a step the same one when its title changes. Without it, the title does. */
  id?: string;
  /** What is done in it, in the person's words: "Read the contracts". */
  title: string;
  /** How far it has come. Default "suggested": nobody has agreed to it yet. */
  state?: WorkState;
  /** One line about it as it is now: what will be done, what is being done, or what came out. */
  description?: string;
  /** What went in and what came out, folded behind the title: Facts, a CodeBlock, a FileDiff. */
  details?: React.ReactNode;
}

export interface PlanProps extends PartProps {
  /** What the steps are for: "Plan", "Check of the register". When it is over it can say what was done: "Read 14 contracts and wrote 3 findings". */
  label: string;
  /** The steps, in the order they are done. How far the whole has come follows from them. */
  steps: PlanStep[];
  /** When the work began. Shows how long it has taken, counting every second. */
  since?: Date;
  /** How many seconds it took, once it is over. In place of `since`. */
  seconds?: number;
  /** What a person can do about it: a small Button that tries again or goes on. Agreeing to it is a Question. */
  actions?: React.ReactNode;
  /** Whether the steps show from the start. Default: until the work is done. When it is done they fold by themselves. */
  defaultOpen?: boolean;
}

/** How far the whole has come. What needs a person comes first, then what is going on. */
function stateOf(states: WorkState[]): WorkState {
  for (const state of ["asking", "running", "failed", "stopped"] as const) if (states.includes(state)) return state;
  if (states.every(workOver)) return states.includes("flagged") ? "flagged" : "done";
  /* Between two steps it goes on. */
  return states.some(workOver) ? "running" : states.includes("waiting") ? "waiting" : "suggested";
}

const over = (state: WorkState) => state === "done" || state === "flagged";

/**
 * The steps of a piece of work, the same ones from the suggestion to the end. A person agrees to them, and they start where they stand:
 * each gets its sign and its colour as it is done, and what it gave under its title. When all is done they fold to one line.
 */
export function Plan({ label, steps, defaultOpen, ...rest }: PlanProps) {
  const { plan: t, state: words } = useStrings();
  const states = steps.map((step) => step.state ?? "suggested");
  const state = stateOf(states);
  const [open, setOpen] = React.useState(defaultOpen ?? !over(state));
  const [before, setBefore] = React.useState(state);
  if (before !== state) {
    setBefore(state);
    /* What came out comes first, and the line says if there is something to check. What failed or was stopped stays open. */
    if (over(state)) setOpen(false);
  }
  const count = steps.length;
  const active = states.indexOf(state);
  const at = (active < 0 ? Math.min(states.filter(workOver).length, count - 1) : active) + 1;
  const now = steps[at - 1];
  const many = (of: WorkState) => states.filter((one) => one === of).length;
  const under = {
    suggested: () => t.suggested(count), waiting: () => t.steps(count), skipped: () => t.steps(count),
    running: () => t.at(at, count), asking: () => `${t.at(at, count)} · ${words.asking}`,
    failed: () => t.failedAt(at, count), stopped: () => t.stoppedAt(at, count),
    done: () => [t.steps(count), many("skipped") && t.skipped(many("skipped"))].filter(Boolean).join(" · "),
    flagged: () => [t.steps(count), t.flagged(many("flagged")), many("skipped") && t.skipped(many("skipped"))].filter(Boolean).join(" · "),
  }[state]();
  const going = state === "running";
  return (
    /* One thing turns at a time: the step while one sees it, else the line. */
    <WorkLine overSteps label={label} state={state} said={[label, under, going && now?.title].filter(Boolean).join(", ")} description={going && !open && now ? `${under} · ${now.description ?? now.title}` : under}
      sign={state === "suggested" || state === "waiting" || (going && open) ? "checklist" : undefined} open={open} onOpenChange={setOpen} {...own(rest)}>
      <Timeline label={label}>
        {steps.map(({ id, title, description, details }, i) => <TimelineItem key={id ?? title} title={title} state={states[i]} details={details}>{description}</TimelineItem>)}
      </Timeline>
    </WorkLine>
  );
}
