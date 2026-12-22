import * as React from "react";
import {
  ResponsiveContainer, BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, type TooltipContentProps,
} from "recharts";
import { cx, text } from "../recipes";
import type { ElementRef } from "../hooks";
import { useStrings } from "../provider";

/**
 * Charts on Recharts, with every visual decision fixed here: the data palette (tokens: data-*), mono axis labels,
 * hairline grid, square tooltip. Apps choose the chart type, data and series; never colours or fonts.
 */

/** Series colours in order. Alternates blue and green families so neighbours stay distinct. */
const palette = ["--adv-data-blue", "--adv-data-green", "--adv-data-periwinkle", "--adv-data-lime", "--adv-data-sky", "--adv-data-sage", "--adv-data-aqua", "--adv-data-pale-lime"];
const colour = (i: number) => `var(${palette[i % palette.length]})`;
const statusColour = { high: "var(--adv-status-red)", medium: "var(--adv-status-yellow)", low: "var(--adv-status-green)", info: "var(--adv-status-blue)" } as const;
const seriesColour = (s: ChartSeries, i: number) => (s.status ? statusColour[s.status] : colour(i));

export interface ChartSeries {
  /** Field of each data row. */
  key: string;
  /** Legend and tooltip label. */
  label: string;
  /** The series is a risk rating or a status: it takes that colour from the status palette. */
  status?: "high" | "medium" | "low" | "info";
}

export interface ChartProps {
  type: "bar" | "line" | "area" | "donut";
  /** Rows: one per category (x value), with a field per series. */
  data: Array<Record<string, string | number>>;
  /** Category field (x axis; slice name for donut). */
  xKey: string;
  /** Up to 8. Donut uses the first series only. */
  series: ChartSeries[];
  /** Bar and area: stack the series. */
  stacked?: boolean;
  /** Bar: horizontal bars. Left unset, bars turn horizontal by themselves when the chart is narrower than container-narrow (384px). */
  horizontal?: boolean;
  /** Pixel height. Default 280. Width always fills the parent. */
  height?: number;
  /** Formats values on the axis and in the tooltip, e.g. (v) => `${v}%`. */
  format?: (v: number) => string;
  /**
   * Accessible summary of what the chart shows: the point of it, in a sentence. Required. The drawing is exposed as
   * one image with this name, and the values follow it as a table that only screen readers see.
   */
  summary: string;
}

const axis = { stroke: "var(--adv-ink)", tick: { fill: "var(--adv-ink)", fontFamily: "var(--adv-font-mono)", fontSize: 12 }, tickLine: false };

/** Series colour key. The colour arrives as a variable, so the square's look stays in the stylesheet. */
const swatch = "adv:block adv:size-2.5 adv:bg-(--adv-swatch)";

function ChartTooltip({ active, payload, label, format }: Partial<TooltipContentProps<number, string>> & { format: (v: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="adv:min-w-36 adv:border adv:border-hairline adv:bg-surface adv:px-3 adv:py-2 adv:text-ink adv:shadow-(--adv-shadow-overlay)">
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
        <li key={l} className={cx(text.meta, "adv:flex adv:items-center adv:gap-1.5")}>
          <span className={swatch} style={{ "--adv-swatch": colours[i] } as React.CSSProperties} />{l}
        </li>
      ))}
    </ul>
  );
}

/** A chart in the Advisense data palette, with a legend above it. */
/**
 * Whether the element is narrower than the container-narrow token. Charts draw in SVG, so they can't use a CSS
 * container query; they read the same token instead, so they change shape at the same width as everything else.
 */
function useNarrow<T extends HTMLElement>(): [ElementRef<T>, boolean] {
  const ref = React.useRef<T>(null);
  const [narrow, setNarrow] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const limit = parseFloat(getComputedStyle(el).getPropertyValue("--adv-container-narrow"));
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width > 0 && e.contentRect.width < limit));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, narrow];
}

export function Chart({ type, data, xKey, series, stacked, horizontal: horizontalProp, height = 280, format: formatProp, summary }: ChartProps) {
  const t = useStrings();
  const format = formatProp ?? ((v: number) => v.toLocaleString(t.locale));
  const [box, narrow] = useNarrow<HTMLDivElement>();
  const horizontal = horizontalProp ?? narrow;
  /* Counts get whole ticks: "1.5 risks" is not a value the data can have. */
  const whole = data.every((row) => series.every((s) => typeof row[s.key] !== "number" || Number.isInteger(row[s.key])));
  const tooltip = <RTooltip cursor={{ fill: "var(--adv-surface-subtle)", stroke: "var(--adv-hairline)" }} content={(p) => <ChartTooltip {...(p as Partial<TooltipContentProps<number, string>>)} format={format} />} />;
  const grid = <CartesianGrid stroke="var(--adv-hairline)" vertical={false} horizontal={!horizontal} />;
  const stackId = stacked ? "s" : undefined;
  const shownSeries = type === "donut" ? series.slice(0, 1) : series;
  const legend = type === "donut" ? data.map((d) => String(d[xKey])) : series.map((s) => s.label);

  let chart: React.ReactElement;
  if (type === "donut") {
    chart = (
      <PieChart accessibilityLayer={false}>
        {tooltip}
        <Pie rootTabIndex={-1} data={data} dataKey={series[0].key} nameKey={xKey} innerRadius="58%" outerRadius="90%" stroke="var(--adv-surface)" strokeWidth={2} isAnimationActive={false}>
          {data.map((_, i) => <Cell key={i} fill={colour(i)} />)}
        </Pie>
      </PieChart>
    );
  } else if (type === "bar") {
    chart = (
      <BarChart accessibilityLayer={false} data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        {grid}
        {horizontal
          ? <><XAxis type="number" {...axis} tickFormatter={format} allowDecimals={!whole} /><YAxis type="category" dataKey={xKey} {...axis} width={120} /></>
          : <><XAxis dataKey={xKey} {...axis} /><YAxis {...axis} tickFormatter={format} width={48} axisLine={false} allowDecimals={!whole} /></>}
        {tooltip}
        {series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={seriesColour(s, i)} stroke="var(--adv-surface)" strokeWidth={1} stackId={stackId} maxBarSize={48} isAnimationActive={false} />)}
      </BarChart>
    );
  } else {
    const Chart = type === "line" ? LineChart : AreaChart;
    chart = (
      <Chart accessibilityLayer={false} data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        {grid}
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} tickFormatter={format} width={48} axisLine={false} allowDecimals={!whole} />
        {tooltip}
        {series.map((s, i) => type === "line"
          ? <Line key={s.key} dataKey={s.key} name={s.label} stroke={seriesColour(s, i)} strokeWidth={2} dot={false} activeDot={{ r: 4, stroke: "var(--adv-surface)" }} isAnimationActive={false} />
          : <Area key={s.key} dataKey={s.key} name={s.label} stroke={seriesColour(s, i)} fill={seriesColour(s, i)} fillOpacity={0.35} strokeWidth={2} stackId={stackId} isAnimationActive={false} />)}
      </Chart>
    );
  }

  return (
    <figure className="adv:m-0 adv:flex adv:w-full adv:flex-col adv:gap-3">
      <Legend items={legend} colours={legend.map((_, i) => type === "donut" ? colour(i) : seriesColour(series[i], i))} />
      <div ref={box} role={data.length ? "img" : undefined} aria-label={data.length ? summary : undefined} style={{ height }} className="adv:w-full">
        {data.length
          ? <ResponsiveContainer width="100%" height="100%">{chart}</ResponsiveContainer>
          : <p className={cx(text.muted, "adv:m-0 adv:grid adv:size-full adv:place-items-center adv:border adv:border-hairline adv:type-body-sm")}>{t.noData}</p>}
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
