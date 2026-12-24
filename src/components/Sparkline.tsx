import * as React from "react";
import { own, type PartProps } from "../recipes";

export interface SparklineProps extends PartProps {
  /** The values from the oldest to the newest, one for each day, week or other step. `null` where a step has no value: the line then has a gap, which is not the same as 0. */
  values: ReadonlyArray<number | null>;
  /** The point of the line in a sentence, for those who can't see it: "Open findings fell from 31 to 17 in eight weeks". Required. */
  summary: string;
  /** The value at the foot. Left unset, it is the lowest of `values`. Set it together with `max` when lines are to be compared, as in the rows of a table. */
  min?: number;
  /** The value at the top. Left unset, it is the highest of `values`. */
  max?: number;
}

/** The drawing has a size of its own, which the page then stretches: a hundred wide and a hundred high. */
const SIZE = 100;
/** Whole hundredths are finer than any screen, and keep the markup of a long table short. */
const place = (n: number) => Math.round(n * 100) / 100;

/**
 * The course of one figure as a small line, with a dot on the newest value. It has no axes and no names, so it stands beside
 * the figure it belongs to: in a Stat, a table cell or a list row. It is as wide as its place and as high as a line of text; a
 * Stat gives it more height.
 */
export function Sparkline({ values, summary, min, max, ...rest }: SparklineProps) {
  const known = values.flatMap((v, i) => (typeof v === "number" && Number.isFinite(v) ? [{ v, i }] : []));
  /* A value outside the scale the app gave widens the scale: it must not be drawn over what stands beside the line. */
  const low = Math.min(min ?? Infinity, ...known.map((p) => p.v));
  const high = Math.max(max ?? -Infinity, ...known.map((p) => p.v));
  const x = (i: number) => (values.length > 1 ? place((i / (values.length - 1)) * SIZE) : SIZE);
  /* A figure that never changed has no scale. Its line runs through the middle. */
  const y = (v: number) => (high > low ? place((1 - (v - low) / (high - low)) * SIZE) : SIZE / 2);
  /* A value after a gap starts a new piece. A value between two gaps is a piece without length, which the round ends draw as a point. */
  const line = known.map((p, n) => `${n > 0 && known[n - 1].i === p.i - 1 ? "L" : `M${x(p.i)} ${y(p.v)}L`}${x(p.i)} ${y(p.v)}`).join("");
  const newest = known[known.length - 1];
  return (
    /* The room around the drawing is half the dot, so the dot is whole above, below and at the end. The line starts where the text above it does. */
    <span role="img" aria-label={summary} className="adv:block adv:h-(--adv-line-height,1lh) adv:w-full adv:min-w-20 adv:py-1 adv:pr-1 adv:pl-px adv:text-chosen" {...own(rest)}>
      <span className="adv:relative adv:block adv:size-full">
        <svg aria-hidden viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none" className="adv:absolute adv:inset-0 adv:size-full adv:overflow-visible">
          <path d={line} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {/* Drawn as a border, which print and forced colours keep. Not in the SVG: there it would be stretched with the line. */}
        {newest && <span className="adv:absolute adv:-translate-1/2 adv:rounded-full adv:border-4 adv:border-current" style={{ left: `${x(newest.i)}%`, top: `${y(newest.v)}%` }} />}
      </span>
    </span>
  );
}
