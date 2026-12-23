import * as React from "react";
import { cx, focusRing, longWords, motion, own, ownWidth, text, type PartProps } from "../recipes";
import { useControlled } from "../hooks";
import { useStrings } from "../provider";
import { Icon } from "./Icon";
import { Status, type StatusLevel } from "./Tag";

/** One square of the map: a step on each scale, from 1 (lowest) to 5 (highest). */
export interface RiskMapSquare {
  /** 1 to 5. */
  likelihood: number;
  /** 1 to 5. */
  impact: number;
}
/** One risk, or a number of risks that share a square. Other fields are left alone, so the app's own rows fit. */
export interface RiskMapEntry {
  /** 1 to 5. Without it the risk is counted as not rated, under the map. */
  likelihood?: number | null;
  /** 1 to 5. Without it the risk is counted as not rated, under the map. */
  impact?: number | null;
  /** How many risks this stands for, when the counting is done elsewhere. Default 1. */
  count?: number;
}

export interface RiskMapProps extends PartProps {
  /** The risks. The map counts them. */
  data: readonly RiskMapEntry[];
  /** The rating of a square, by the organisation's own rule. Use the same rule wherever the app shows a rating. */
  getLevel: (square: RiskMapSquare) => Extract<StatusLevel, "high" | "medium" | "low">;
  /** Accessible name. Default "Risk map". */
  label?: string;
  /** The names of the five steps of likelihood, lowest first. */
  likelihoodLabels?: readonly [string, string, string, string, string];
  /** The names of the five steps of impact, lowest first. */
  impactLabels?: readonly [string, string, string, string, string];
  /** The pressed square, when the app decides it. Null when none is. */
  value?: RiskMapSquare | null;
  /** The square that is pressed at the start. */
  defaultValue?: RiskMapSquare | null;
  /** Called with the pressed square, and with null when it is pressed again. Without it the map can only be read. */
  onValueChange?: (square: RiskMapSquare | null) => void;
}

const STEPS = [1, 2, 3, 4, 5] as const;
const sameSquare = (a: RiskMapSquare | null, b: RiskMapSquare) => a?.likelihood === b.likelihood && a.impact === b.impact;
const onScale = (step: number | null | undefined): step is number => STEPS.some((s) => s === step);

/** The colour of a rating, and the ink on it. */
const tone = {
  high: "adv:[--adv-risk:var(--adv-status-red)] adv:[--adv-risk-ink:var(--adv-white)]",
  medium: "adv:[--adv-risk:var(--adv-status-yellow)] adv:[--adv-risk-ink:var(--adv-black)]",
  low: "adv:[--adv-risk:var(--adv-status-green)] adv:[--adv-risk-ink:var(--adv-surface)]",
} as const;
/** The border only shows in high contrast, where the grounds are gone. */
const square = "adv:flex adv:h-(--adv-risk-square) adv:w-full adv:min-w-0 adv:flex-col adv:items-center adv:justify-center adv:rounded-(--adv-shape-item) adv:border adv:border-transparent adv:p-0";
const full = "adv:bg-(--adv-risk) adv:text-(--adv-risk-ink)";
/** No risks in it, or left out by the pressed square. */
const quiet = "adv:bg-[color-mix(in_srgb,var(--adv-risk)_var(--adv-risk-tint),transparent)] adv:text-ink";
/** The smallest squares have no room for a frame inside: it goes around them. */
const pressed = "adv:shadow-[0_0_0_2px_var(--adv-ink)] adv:@narrow:shadow-[inset_0_0_0_2px_var(--adv-ink),inset_0_0_0_4px_var(--adv-surface)] adv:fc-selected";

/*
 * The names of the steps need room. Likelihood stands beside its row, and above it in a phone-width place. Impact stands
 * under its column, and in one line under the map when the columns are narrower than the words.
 */
const namedRow = "adv:grid adv:grid-cols-5 adv:gap-1 adv:@narrow:grid-cols-[--spacing(28)_repeat(5,minmax(0,1fr))]";
const numberedRow = "adv:grid adv:grid-cols-[--spacing(5)_repeat(5,minmax(0,1fr))] adv:gap-1";

/** The name of a scale, with an arrow the way it grows. */
function Axis({ icon, children }: { icon: string; children: string }) {
  return <span className={cx(text.eyebrow, "adv:flex adv:items-center adv:gap-1")}>{children}<Icon name={icon} size={16} /></span>;
}

/**
 * Risks counted by likelihood and impact, five steps each, in squares coloured by rating. With onValueChange a square
 * can be pressed, to show only its risks in a list beside the map. The list is the app's.
 */
export function RiskMap({ data, getLevel, label, likelihoodLabels, impactLabels, value: valueProp, defaultValue = null, onValueChange, ...rest }: RiskMapProps) {
  const t = useStrings();
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  /* One Tab stop for the map, as in a calendar: the arrow keys go from square to square. */
  const [place, setPlace] = React.useState<RiskMapSquare | null>(null);
  const grid = React.useRef<HTMLDivElement>(null);
  const canPress = onValueChange !== undefined;

  const counts = new Map<string, number>();
  const key = (s: RiskMapSquare) => `${s.likelihood}-${s.impact}`;
  let unrated = 0;
  for (const { likelihood, impact, count = 1 } of data) {
    if (onScale(likelihood) && onScale(impact)) counts.set(key({ likelihood, impact }), (counts.get(key({ likelihood, impact })) ?? 0) + count);
    else unrated += count;
  }
  const countIn = (s: RiskMapSquare) => counts.get(key(s)) ?? 0;
  const rows = [...STEPS].reverse();
  /* Tab lands on the pressed square, or else on the worst one with risks in it. */
  const worst = rows.flatMap((likelihood) => STEPS.map((impact) => ({ likelihood, impact }))).filter(countIn).sort((a, b) => b.likelihood * b.impact - a.likelihood * a.impact)[0];
  const stop = place ?? value ?? worst ?? { likelihood: 5, impact: 5 };

  const step = (event: React.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const [up, right] = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1], Home: [0, -5], End: [0, 5] }[event.key] ?? [0, 0];
    if (!up && !right) return;
    event.preventDefault();
    const within = (n: number) => Math.min(5, Math.max(1, n));
    const next = { likelihood: within(stop.likelihood + up), impact: within(stop.impact + right) };
    /* Safari's engine shows no ring for a key that follows a mouse press, unless it is told to. */
    const ring: FocusOptions & { focusVisible?: boolean } = { focusVisible: true };
    grid.current?.querySelector<HTMLElement>(`[data-adv-square="${key(next)}"]`)?.focus(ring);
  };

  const named = (name: string, at: number, labels?: readonly string[]) => [name, at, labels?.[at - 1]].filter(Boolean).join(" ");
  const row = likelihoodLabels ? namedRow : numberedRow;
  return (
    <div className="adv:@container adv:w-full adv:max-w-180 adv:min-w-0 adv:break-inside-avoid adv:text-ink" {...own(rest)}>
      <div className="adv:flex adv:flex-col adv:gap-2 adv:[--adv-risk-square:var(--adv-control-lg)] adv:@regular:[--adv-risk-square:--spacing(16)]">
        <Axis icon="arrow_upward">{t.likelihood}</Axis>
        <div ref={grid} role={canPress ? "grid" : "table"} aria-label={label ?? t.riskMap} onKeyDown={canPress ? step : undefined} className="adv:flex adv:flex-col adv:gap-1">
          {rows.map((likelihood) => (
            <div key={likelihood} role="row" className={row}>
              <span role="rowheader" className={cx(text.meta, longWords, "adv:flex adv:min-w-0 adv:gap-1.5", likelihoodLabels ? "adv:col-span-5 adv:pt-1 adv:@narrow:col-span-1 adv:@narrow:self-center adv:@narrow:pt-0 adv:@narrow:pr-2" : "adv:self-center")}>
                <span>{likelihood}</span>{likelihoodLabels && <span className="adv:min-w-0">{likelihoodLabels[likelihood - 1]}</span>}
              </span>
              {STEPS.map((impact) => {
                const here = { likelihood, impact };
                const count = countIn(here);
                const level = getLevel(here);
                const on = sameSquare(value, here);
                const look = cx(square, tone[level], count > 0 && (!value || on) ? full : quiet, on && pressed);
                const short = count.toLocaleString(t.locale, count < 1000 ? undefined : { notation: "compact" });
                const content = count > 0 && <>
                  <span className="adv:type-headline-xs">{short}</span>{" "}
                  <span className="adv:max-w-full adv:truncate adv:type-info">{t.rating[level]}</span>
                </>;
                /* The name starts with the words that are seen, so that it can be spoken as it is read. */
                const name = [count > 0 ? `${short} ${t.rating[level]}` : `${t.riskCount(0)}, ${t.rating[level]}`, count >= 1000 && t.riskCount(count), named(t.likelihood, likelihood, likelihoodLabels), named(t.impact, impact, impactLabels)].filter(Boolean).join(", ");
                return (
                  <div key={impact} role={canPress ? "gridcell" : "cell"} className="adv:min-w-0">
                    {canPress ? (
                      /* A pressed square can always be released, also when its last risk has gone. */
                      <button type="button" data-adv-square={key(here)} aria-label={name} aria-pressed={on} aria-disabled={count === 0 && !on ? true : undefined} tabIndex={sameSquare(stop, here) ? 0 : -1}
                        onFocus={() => setPlace(here)} onClick={() => { if (on || count > 0) setValue(on ? null : here); }}
                        className={cx(look, focusRing, motion, "adv:focus-visible:relative adv:focus-visible:z-(--adv-layer-focus)", (on || count > 0) && "adv:cursor-pointer", count > 0 && !on && "adv:hover:shadow-[inset_0_0_0_2px_var(--adv-ink)]")}>{content}</button>
                    ) : <div className={look}><span className="adv:sr-only">{name}</span>{content && <span aria-hidden className="adv:contents">{content}</span>}</div>}
                  </div>
                );
              })}
            </div>
          ))}
          <div role="row" className={row}>
            <span role="presentation" className={likelihoodLabels ? "adv:hidden adv:@narrow:block" : undefined} />
            {STEPS.map((impact) => (
              <span key={impact} role="columnheader" className={cx(text.meta, longWords, "adv:flex adv:min-w-0 adv:flex-col adv:items-center adv:text-center")}>
                <span>{impact}</span>{impactLabels && <span className="adv:max-w-full adv:@max-regular:sr-only">{impactLabels[impact - 1]}</span>}
              </span>
            ))}
          </div>
        </div>
        <div className={cx("adv:flex adv:flex-col adv:gap-1", likelihoodLabels ? "adv:@narrow:pl-29" : "adv:pl-6")}>
          <Axis icon="arrow_forward">{t.impact}</Axis>
          {impactLabels && <span aria-hidden className={cx(text.meta, "adv:flex adv:flex-wrap adv:gap-x-3 adv:@regular:hidden")}>{STEPS.map((impact) => <span key={impact}>{impact} {impactLabels[impact - 1]}</span>)}</span>}
          <div className={cx(ownWidth, "adv:flex adv:flex-wrap adv:gap-x-4 adv:gap-y-1 adv:pt-1")}>{(["high", "medium", "low"] as const).map((level) => <Status key={level} level={level} />)}</div>
          {unrated > 0 && <p className={text.help}>{t.notRated(unrated)}</p>}
        </div>
      </div>
    </div>
  );
}
