import * as React from "react";
import { createPortal } from "react-dom";
import {
  ResponsiveContainer, BarChart, Bar, BarStack, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, usePlotArea,
  XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, type TooltipContentProps, type PieLabelRenderProps,
} from "recharts";
import { cx, focusRingEdge, text } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { useControlled, useLayout, type ElementRef } from "../../hooks";
import { Pressable, useStrings } from "../../provider";
import type { StatusLevel } from "./Tag";

/**
 * Charts on Recharts, with every visual decision fixed here: the data palette (tokens: data-*), mono axis labels,
 * hairline grid, square tooltip. Apps choose the chart type, data and series; never colours or fonts.
 */

/**
 * Series colours in order. One family per chart, as in the guide (page 10): blues or greens. Only a chart with more than
 * four series goes on into the other family.
 */
const families = {
  blue: ["--adv-data-blue", "--adv-data-sky", "--adv-data-periwinkle", "--adv-data-aqua"],
  green: ["--adv-data-green", "--adv-data-pale-lime", "--adv-data-sage", "--adv-data-lime"],
} as const;
type ChartTone = keyof typeof families;
const colour = (tone: ChartTone, i: number) => {
  const palette = [...families[tone], ...families[tone === "blue" ? "green" : "blue"]];
  return `var(${palette[i % palette.length]})`;
};
const statusColour = { critical: "var(--adv-status-ink)", high: "var(--adv-status-red)", medium: "var(--adv-status-yellow)", low: "var(--adv-status-green)", info: "var(--adv-status-blue)" } as const;

export interface ChartSeries {
  /** Field of each data row. */
  key: string;
  /** Legend and tooltip label. */
  label: string;
  /** The series is a risk rating or a status: its level, as on Status. It takes that colour from the status palette. */
  level?: Exclude<StatusLevel, "none">;
}

/** One category of a chart: a field for the category and one per series. */
export type ChartRow = Record<string, string | number>;

export interface ChartProps extends PartProps {
  /** Colour family: "blue" (default) or "green", to go with the accent of the page. */
  tone?: "blue" | "green";
  /** Kind of chart. */
  type: "bar" | "line" | "area" | "pie";
  /** Rows: one per category (x value), with a field per series. */
  data: ChartRow[];
  /** Category field (x axis; slice name for pie). */
  xKey: string;
  /** Up to 8. A pie uses the first series only, and writes each slice's share on it. */
  series: ChartSeries[];
  /** Bar and area: stack the series. */
  stacked?: boolean;
  /** Bar: horizontal bars. Left unset, bars turn horizontal by themselves when the chart is narrower than container-narrow (384px) or standing bars would be too thin to see. */
  horizontal?: boolean;
  /** Pixel height. Default 280. Horizontal bars take more when they need it to stay visible. Width always fills the parent. */
  height?: number;
  /** Formats values on the axis and in the tooltip, e.g. (v) => `${v}%`. */
  format?: (v: number) => string;
  /** Bar: address of what a category stands for, such as the alerts of one rule. Its name, its bars and the room around them are then one link. */
  getRowHref?: (row: ChartRow) => string | undefined;
  /** Bar: the pressed category (its value in `xKey`), when the app decides it. Null when none is. */
  value?: string | number | null;
  /** Bar: the category that is pressed at the start. */
  defaultValue?: string | number | null;
  /** Bar: called with the pressed category, and with null when it is pressed again, to filter what stands beside the chart. To lead to a page, use `getRowHref`. */
  onValueChange?: (value: string | number | null) => void;
  /**
   * Accessible summary of what the chart shows: the point of it, in a sentence. Required. The drawing is exposed as
   * one image with this name, and the values follow it as a table that only screen readers see.
   */
  summary: string;
}

const axis = { stroke: "var(--adv-ink)", tick: { fill: "var(--adv-ink)", fontFamily: "var(--adv-font-label)", fontSize: 12, fontWeight: 600 }, tickLine: false };

/** Series colour key. The colour arrives as a variable, so the square's look stays in the stylesheet. */
const swatch = "adv:block adv:size-2.5 adv:rounded-(--adv-shape-swatch) adv:bg-(--adv-swatch) adv:fc-keep";

function ChartTooltip({ active, payload, label, format }: Partial<TooltipContentProps<number, string>> & { format: (v: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="adv:min-w-36 adv:border adv:border-edge adv:rounded-(--adv-shape-control) adv:bg-float adv:glass adv:px-3 adv:py-2 adv:text-ink adv:shadow-(--adv-shadow-overlay)">
      {label != null && <p className={cx(text.eyebrow, "adv:mb-1.5")}>{String(label)}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="adv:m-0 adv:flex adv:items-center adv:gap-2 adv:type-body-sm">
          <span aria-hidden className={cx(swatch, "adv:flex-none")} style={{ "--adv-swatch": (p.payload?.fill as string) ?? p.color } as React.CSSProperties} />
          <span className="adv:flex-1">{p.name}</span>
          <span className="adv:type-label adv:tabular-nums">{format(Number(p.value))}</span>
        </p>
      ))}
    </div>
  );
}

function Legend({ items, colours }: { items: string[]; colours: string[] }) {
  return (
    <ul className="adv:m-0 adv:flex adv:list-none adv:flex-wrap adv:gap-x-4 adv:gap-y-1 adv:p-0" aria-hidden>
      {items.map((l, i) => (
        <li key={i} className={cx(text.meta, "adv:flex adv:items-center adv:gap-1.5")}>
          <span className={swatch} style={{ "--adv-swatch": colours[i] } as React.CSSProperties} />{l}
        </li>
      ))}
    </ul>
  );
}

/**
 * Width of the chart, and the tokens that SVG can't query itself: the width under which bars turn (container-narrow), the
 * corners of a bar (shape-column) and the room that a finger needs (control-lg), or 0 for a mouse.
 */
function useWidth<T extends HTMLElement>(): [ElementRef<T>, number, number, number, number] {
  const ref = React.useRef<T>(null);
  const [width, setWidth] = React.useState(0);
  const [limit, setLimit] = React.useState(0);
  const [corner, setCorner] = React.useState(0);
  const [finger, setFinger] = React.useState(0);
  useLayout(() => {
    const el = ref.current;
    if (!el) return;
    const token = (name: string) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;
    setLimit(token("--adv-container-narrow"));
    setCorner(token("--adv-shape-column"));
    setFinger(matchMedia("(pointer: coarse)").matches ? token("--adv-control-lg") : 0);
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width, limit, corner, finger];
}

/* ---------- Room for labels and bars ---------- */

/** Width of one character of an axis label (12px mono), and the height of one of its lines. */
const CHAR = 7.2;
const LINE = 15;
/** Thinnest bar that still reads as one, its separating line included. */
const MIN_BAR = 5;
/** Least room for a category that a mouse can press. */
const MIN_PRESS = 24;
const BAR_GAP = 4;
/** Most characters of a slanted or shortened name. The whole name is in the tooltip and the table. */
const MAX_NAME = 18;
/** With more categories than this, a bar for each on a line of its own makes a chart taller than a screen. */
const MAX_ROWS = 24;

const cut = (name: string, chars: number) => (name.length > chars ? `${name.slice(0, Math.max(chars - 1, 1)).trimEnd()}…` : name);
/** Breaks a name between words into lines of at most `chars` characters. A longer word is cut. */
function wrap(name: string, chars: number): string[] {
  const lines: string[] = [];
  for (const word of name.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= chars) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(cut(word, chars));
  }
  return lines;
}
/** How the names of the categories fit under a chart: on lines of their own, slanted as in the guide, or only some of them. */
type NameFit = { kind: "wrap"; chars: number; lines: number } | { kind: "slant"; chars: number } | { kind: "skip"; every: number };
function fitNames(names: string[], band: number, eachMatters: boolean): NameFit {
  const chars = Math.floor((band - 8) / CHAR);
  const longestWord = Math.max(0, ...names.flatMap((n) => n.split(/\s+/).map((w) => w.length)));
  const lines = Math.max(1, ...names.map((n) => wrap(n, chars).length));
  if (longestWord <= chars && lines <= 3) return { kind: "wrap", chars, lines };
  if (eachMatters && band >= LINE + 2) return { kind: "slant", chars: MAX_NAME };
  const longest = Math.min(MAX_NAME, Math.max(1, ...names.map((n) => n.length)));
  return { kind: "skip", every: Math.max(1, Math.ceil((longest * CHAR + 8) / Math.max(band, 1))) };
}

interface TickProps { x?: number | string; y?: number | string; payload?: { value: unknown }; linked?: (name: string) => boolean }
/** The name of a category that is a link is underlined, as a link in a text is. */
const nameStyle = (name: string, linked?: (name: string) => boolean) => ({ ...axis.tick, ...(linked?.(name) && { textDecoration: "underline", style: { textUnderlineOffset: 3 } }) });
/** A category name under the chart. */
function NameBelow({ x = 0, y = 0, payload, linked, fit }: TickProps & { fit: NameFit }) {
  const name = String(payload?.value ?? "");
  if (fit.kind === "slant") return <text transform={`translate(${Number(x) + 4} ${Number(y) + 6}) rotate(-40)`} textAnchor="end" {...nameStyle(name, linked)}>{cut(name, fit.chars)}</text>;
  const lines = fit.kind === "wrap" ? wrap(name, fit.chars) : [cut(name, MAX_NAME)];
  return <text x={x} y={Number(y) + 13} textAnchor="middle" {...nameStyle(name, linked)}>{lines.map((l, i) => <tspan key={i} x={x} dy={i ? LINE : 0}>{l}</tspan>)}</text>;
}
/** A category name beside a horizontal bar. */
function NameBeside({ x = 0, y = 0, payload, linked, chars }: TickProps & { chars: number }) {
  const name = String(payload?.value ?? "");
  const lines = wrap(name, chars);
  return <text x={x} y={Number(y) + 4 - ((lines.length - 1) * LINE) / 2} textAnchor="end" {...nameStyle(name, linked)}>{lines.map((l, i) => <tspan key={i} x={x} dy={i ? LINE : 0}>{l}</tspan>)}</text>;
}

/** The share of a slice, on the slice; a slice too thin for the figure has it just outside. */
function Share({ cx: x = 0, cy: y = 0, midAngle = 0, outerRadius = 0, percent = 0 }: PieLabelRenderProps) {
  const inside = percent >= 0.08;
  const r = Number(outerRadius) * (inside ? 0.68 : 1) + (inside ? 0 : 14);
  const angle = (-Number(midAngle) * Math.PI) / 180;
  return (
    <text x={Number(x) + r * Math.cos(angle)} y={Number(y) + r * Math.sin(angle)} textAnchor="middle" dominantBaseline="central" {...axis.tick} fill={inside ? "var(--adv-on-accent)" : axis.tick.fill}>
      {`${Math.round(percent * 100)}%`}
    </text>
  );
}

/* ---------- Pressing a category ---------- */

interface PicksProps {
  /** The place over the drawing. The drawing itself is one image to a screen reader, so nothing in it can be a link. */
  place: HTMLElement | null;
  horizontal: boolean;
  children: React.ReactNode;
}
/**
 * One target for each category, as large as its share of the chart, with its name. It is drawn from within the chart, which
 * knows where the bars stand; so the pointer still moves over the chart too, and the tooltip works as without it.
 */
function Picks({ place, horizontal, children }: PicksProps) {
  const plot = usePlotArea();
  if (!place || !plot) return null;
  const share = `repeat(${React.Children.count(children)}, minmax(0, 1fr))`;
  return createPortal(
    <ul className="adv:absolute adv:m-0 adv:grid adv:list-none adv:p-0" style={horizontal
      ? { left: 0, right: 0, top: plot.y, height: plot.height, gridTemplateRows: share }
      : { top: 0, bottom: 0, left: plot.x, width: plot.width, gridTemplateColumns: share }}>{children}</ul>, place);
}

/** A chart in the Advisense data palette, with a legend above it. */
export function Chart({ type, tone = "blue", data, xKey, series, stacked, horizontal: horizontalProp, height: heightProp = 280, format: formatProp, getRowHref, value: valueProp, defaultValue = null, onValueChange, summary, ...rest }: ChartProps) {
  const t = useStrings();
  const format = formatProp ?? ((v: number) => v.toLocaleString(t.locale));
  const [box, width, narrow, corner, finger] = useWidth<HTMLDivElement>();
  const [place, setPlace] = React.useState<HTMLDivElement | null>(null);
  const [value, setValue] = useControlled<string | number | null>(valueProp, defaultValue, onValueChange);
  const canPress = type === "bar" && (getRowHref !== undefined || onValueChange !== undefined);
  const seriesColour = (s: ChartSeries, i: number) => (s.level ? statusColour[s.level] : colour(tone, i));
  /* Counts get whole ticks: "1.5 risks" is not a value the data can have. */
  const whole = data.every((row) => series.every((s) => typeof row[s.key] !== "number" || Number.isInteger(row[s.key])));

  /* What there is room for. The labels are mono, so their width follows from their length. */
  const names = data.map((row) => String(row[xKey]));
  const totals = data.flatMap((row) => { const v = series.map((s) => Number(row[s.key]) || 0); return stacked ? [v.reduce((a, b) => a + b, 0)] : v; });
  const valueWidth = Math.max(...[0, ...totals].map((v) => format(whole ? Math.round(v) : Number(v.toPrecision(2))).length)) * CHAR;
  const band = Math.max(width - valueWidth - 24, 1) / Math.max(data.length, 1);
  const barsPerName = stacked ? 1 : series.length;
  const thick = (gap: number) => (band * 0.8 - gap * (barsPerName - 1)) / barsPerName;
  const barGap = thick(BAR_GAP) < 2 * MIN_BAR ? 0 : BAR_GAP;
  /* What can be pressed is as wide as a finger needs, or else the bars lie down, where each has a row of that height. */
  const press = canPress ? Math.max(finger, MIN_PRESS) : 0;
  const horizontal = horizontalProp ?? (width > 0 && data.length <= MAX_ROWS && (width < narrow || thick(barGap) < MIN_BAR || band < press));
  const hrefs = canPress ? data.map((row) => getRowHref?.(row)) : [];
  const linked = (name: string) => hrefs[names.indexOf(name)] !== undefined;
  const fit = fitNames(names, band, type === "bar");
  const slantHeight = Math.min(MAX_NAME, Math.max(0, ...names.map((n) => n.length))) * CHAR * Math.sin((40 * Math.PI) / 180) + 2 * LINE;
  const below = { dataKey: xKey, ...axis, tick: <NameBelow fit={fit} linked={linked} />, interval: fit.kind === "skip" ? fit.every - 1 : 0, height: fit.kind === "slant" ? slantHeight : fit.kind === "wrap" ? (fit.lines + 1) * LINE + 3 : 2 * LINE };
  /* A slanted name starts to the left of its bar, so the first ones may need room beside the value axis. */
  const slantLeft = fit.kind === "slant" ? Math.max(0, ...names.map((n, i) => Math.min(n.length, MAX_NAME) * CHAR * Math.cos((40 * Math.PI) / 180) - (i + 0.5) * band - valueWidth)) : 0;
  const besideChars = Math.max(6, Math.floor(Math.min(width * 0.4, MAX_NAME * CHAR) / CHAR));
  const beside = names.map((n) => wrap(n, besideChars));
  const besideWidth = Math.max(0, ...beside.flat().map((l) => l.length)) * CHAR + 10;
  const rowHeight = Math.max(press, barsPerName * 2 * MIN_BAR / 0.8, Math.max(1, ...beside.map((l) => l.length)) * LINE + 4);
  const height = type === "bar" && horizontal ? Math.max(heightProp, data.length * rowHeight + 2 * LINE + 8) : heightProp;
  const valueTicks = Math.min(5, Math.max(2, Math.floor((width - besideWidth) / (valueWidth + 2 * CHAR))));

  const tooltip = <RTooltip cursor={{ fill: "var(--adv-surface-subtle)", stroke: "var(--adv-hairline)" }} content={(p) => <ChartTooltip {...(p as Partial<TooltipContentProps<number, string>>)} format={format} />} />;
  const grid = <CartesianGrid stroke="var(--adv-hairline)" vertical={false} horizontal={!horizontal} />;
  const stackId = stacked ? "s" : undefined;
  const shownSeries = type === "pie" ? series.slice(0, 1) : series;
  const legend = type === "pie" ? names : series.map((s) => s.label);
  const values = <YAxis {...axis} tickFormatter={format} width="auto" axisLine={false} allowDecimals={!whole} />;
  /* A line starts on the value axis and ends at the edge, so half of its first and last name stands outside the drawing. */
  const halfName = type === "line" || type === "area" ? (Math.max(0, ...(fit.kind === "wrap" ? names.flatMap((n) => wrap(n, fit.chars)) : names.map((n) => cut(n, MAX_NAME))).map((n) => n.length)) * CHAR) / 2 : 0;
  const margin = { top: 8, right: Math.max(8, halfName), bottom: 0, left: Math.max(0, slantLeft, halfName - valueWidth - 8) };

  let chart: React.ReactElement;
  if (type === "pie") {
    chart = (
      <PieChart accessibilityLayer={false}>
        {tooltip}
        <Pie rootTabIndex={-1} data={data} dataKey={series[0].key} nameKey={xKey} outerRadius="86%" startAngle={90} endAngle={-270} stroke="var(--adv-chart-gap)" strokeWidth={2} label={Share} labelLine={false} isAnimationActive={false}>
          {data.map((_, i) => <Cell key={i} fill={colour(tone, i)} />)}
        </Pie>
      </PieChart>
    );
  } else if (type === "bar") {
    /* The line that separates bars is drawn over them, so bars at the limit go without it. */
    const line = !horizontal && thick(barGap) < MIN_BAR ? 0 : 1;
    /* Only the free end of a bar is round, and of a stack only the outermost. */
    const round: [number, number, number, number] = horizontal ? [0, corner, corner, 0] : [corner, corner, 0, 0];
    const bars = series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={seriesColour(s, i)} stroke="var(--adv-chart-gap)" strokeWidth={line} stackId={stackId} radius={stacked ? 0 : round} maxBarSize={48} isAnimationActive={false}>
      {canPress && value !== null && data.map((row, n) => <Cell key={n} fillOpacity={row[xKey] === value ? 1 : 0.3} />)}
    </Bar>);
    const picks = data.map((row, n) => {
      const name = `${names[n]}, ${series.map((s) => `${s.label} ${typeof row[s.key] === "number" ? format(row[s.key] as number) : row[s.key] ?? ""}`).join(", ")}`;
      const on = row[xKey] === value;
      const target = { "aria-label": name, className: cx(focusRingEdge, "adv:block adv:size-full adv:cursor-pointer adv:rounded-(--adv-shape-item) adv:border-0 adv:bg-transparent adv:p-0") };
      return (
        <li key={n} className="adv:min-h-0 adv:min-w-0">
          {hrefs[n] !== undefined ? <Pressable href={hrefs[n]} {...target} />
            : onValueChange && <Pressable aria-pressed={on} onClick={() => setValue(on ? null : row[xKey])} {...target} />}
        </li>
      );
    });
    chart = (
      <BarChart accessibilityLayer={false} data={data} layout={horizontal ? "vertical" : "horizontal"} barGap={horizontal ? 0 : barGap} margin={horizontal ? { ...margin, left: 0, right: Math.max(8, valueWidth / 2) } : margin}>
        {grid}
        {horizontal
          ? <><XAxis type="number" {...axis} tickFormatter={format} tickCount={valueTicks} interval={0} allowDecimals={!whole} /><YAxis type="category" dataKey={xKey} {...axis} tick={<NameBeside chars={besideChars} linked={linked} />} interval={0} width={besideWidth} /></>
          : <><XAxis {...below} />{values}</>}
        {tooltip}
        {/* No stackId here: Recharts makes the ids of the clip paths from it, and they must differ between the charts on a page. */}
        {stacked && corner > 0 ? <BarStack radius={round}>{bars}</BarStack> : bars}
        {canPress && <Picks place={place} horizontal={horizontal}>{picks}</Picks>}
      </BarChart>
    );
  } else {
    const Chart = type === "line" ? LineChart : AreaChart;
    chart = (
      <Chart accessibilityLayer={false} data={data} margin={margin}>
        {grid}
        <XAxis {...below} />
        {values}
        {tooltip}
        {series.map((s, i) => type === "line"
          ? <Line key={s.key} dataKey={s.key} name={s.label} stroke={seriesColour(s, i)} strokeWidth={2} dot={false} activeDot={{ r: 4, stroke: "var(--adv-chart-gap)" }} isAnimationActive={false} />
          : <Area key={s.key} dataKey={s.key} name={s.label} stroke={seriesColour(s, i)} fill={seriesColour(s, i)} fillOpacity={0.35} strokeWidth={2} stackId={stackId} isAnimationActive={false} />)}
      </Chart>
    );
  }

  return (
    <figure className="adv:m-0 adv:flex adv:w-full adv:flex-col adv:gap-3" {...own(rest)}>
      <Legend items={legend} colours={legend.map((_, i) => type === "pie" ? colour(tone, i) : seriesColour(series[i], i))} />
      <div ref={box} style={{ height }} className="adv:relative adv:w-full">
        <div role={data.length ? "img" : undefined} aria-label={data.length ? summary : undefined} className="adv:size-full">
          {data.length
            ? <ResponsiveContainer width="100%" height="100%">{chart}</ResponsiveContainer>
            : <p className={cx(text.muted, "adv:m-0 adv:grid adv:size-full adv:place-items-center adv:border adv:border-hairline adv:type-body-sm")}>{t.noData}</p>}
        </div>
        {canPress && data.length > 0 && <div ref={setPlace} role="group" aria-label={summary} className="adv:contents" />}
      </div>
      {/* The wrapper hides it, not the table: a table is never narrower than its text, so hidden by itself it could widen the page. */}
      <div className="adv:sr-only"><table>
        <caption>{summary}</caption>
        <thead><tr><th scope="col">{xKey}</th>{shownSeries.map((s) => <th key={s.key} scope="col">{s.label}</th>)}</tr></thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <th scope="row">{String(row[xKey])}</th>
              {shownSeries.map((s) => <td key={s.key}>{typeof row[s.key] === "number" ? format(row[s.key] as number) : String(row[s.key] ?? "")}</td>)}
            </tr>
          ))}
        </tbody>
      </table></div>
    </figure>
  );
}
