import * as React from "react";
import { cx, focusRing, longWords, motion, ownWidth, scrollFade, text } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { useControlled, useLayout } from "../../hooks";
import { onFontsLoaded, useScrollEdges } from "../../measure";
import { useStrings } from "../../provider";
import { Status, type StatusLevel } from "./Tag";

/** One row or column: a value that the counted property can have. */
export interface MatrixItem<Value = string | number> {
  /** The value in the data. */
  value: Value;
  /** Its name. */
  label: string;
  /** A number or a short code shown with the name, and alone where a column has no room for the name: "5", "Q1". */
  short?: string;
}
/** A direction of the matrix: which property it goes by, and the values it shows. */
export interface MatrixAxis<Row, Key extends keyof Row & string = keyof Row & string> {
  /** Field of each data row that decides its place. */
  key: Key;
  /** What the direction is about: "Team", "Status", "Likelihood". */
  label: string;
  /** The rows from top to bottom, or the columns from left to right. */
  items: readonly MatrixItem<NonNullable<Row[Key]>>[];
}
/** One square: the value of its row and of its column. */
export interface MatrixSquare<RowValue = string | number, ColumnValue = string | number> {
  /** The `value` of the row. */
  row: RowValue;
  /** The `value` of the column. */
  column: ColumnValue;
}
/** A rating, as on Status. */
export type MatrixLevel = Extract<StatusLevel, "critical" | "high" | "medium" | "low">;

export interface MatrixProps<Row, R extends keyof Row & string = keyof Row & string, C extends keyof Row & string = keyof Row & string> extends PartProps {
  /** What is counted, and by what: "Tasks by team and status". The accessible name. */
  label: string;
  /** The things to count. */
  data: readonly Row[];
  /** What the rows stand for. */
  rows: MatrixAxis<Row, R>;
  /** What the columns stand for. */
  columns: MatrixAxis<Row, C>;
  /** How many things a data row stands for, when the counting is done elsewhere. Without it each is one. */
  getCount?: (row: Row) => number;
  /** The rating of a square, by the organisation's own rule, or undefined for none. Without it the colour deepens with the count. */
  getLevel?: (square: MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>>, count: number) => MatrixLevel | undefined;
  /** The words for the ratings, when Critical, High, Medium and Low are not the right ones. */
  levelLabels?: Partial<Record<MatrixLevel, string>>;
  /** The pressed square, when the app decides it. Null when none is. */
  value?: MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>> | null;
  /** The square that is pressed at the start. */
  defaultValue?: MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>> | null;
  /** Called with the pressed square, and with null when it is pressed again. Without it the matrix can only be read. */
  onValueChange?: (square: MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>> | null) => void;
}

const LEVELS = ["critical", "high", "medium", "low"] as const;

/** The colour of a rating, and the ink on it. */
const tone = {
  /* Its frames are drawn on its own colour, so they take others. Pale, it has a line around it: the squares without a rating are grey too. */
  critical: "adv:[--adv-square:var(--adv-status-ink)] adv:[--adv-square-ink:var(--adv-surface)] adv:[--adv-square-hover:var(--adv-mid-grey)] adv:[--adv-square-inner:var(--adv-surface)] adv:border-status-ink",
  high: "adv:[--adv-square:var(--adv-status-red)] adv:[--adv-square-ink:var(--adv-white)]",
  medium: "adv:[--adv-square:var(--adv-status-yellow)] adv:[--adv-square-ink:var(--adv-black)]",
  low: "adv:[--adv-square:var(--adv-status-green)] adv:[--adv-square-ink:var(--adv-surface)]",
} as const;
const full = "adv:bg-(--adv-square) adv:text-(--adv-square-ink)";
/** Nothing in it, or left out by the pressed square. */
const quiet = "adv:bg-[color-mix(in_srgb,var(--adv-square)_var(--adv-square-tint),transparent)] adv:text-ink";
/** A square without a rating, in a matrix that has them. */
const unrated = { full: "adv:bg-[color-mix(in_srgb,var(--adv-ink)_16%,transparent)] adv:text-ink", quiet: "adv:bg-[color-mix(in_srgb,var(--adv-ink)_6%,transparent)] adv:text-ink" } as const;
/** Without ratings: the first data colour, deeper with the count. The deepest still carries ink in both themes. */
const depths = [
  "adv:bg-[color-mix(in_srgb,var(--adv-data-blue)_8%,transparent)] adv:text-ink",
  "adv:bg-[color-mix(in_srgb,var(--adv-data-blue)_20%,transparent)] adv:text-ink",
  "adv:bg-[color-mix(in_srgb,var(--adv-data-blue)_32%,transparent)] adv:text-ink",
  "adv:bg-[color-mix(in_srgb,var(--adv-data-blue)_44%,transparent)] adv:text-ink",
  "adv:bg-[color-mix(in_srgb,var(--adv-data-blue)_56%,transparent)] adv:text-ink",
] as const;
/** The border only shows in high contrast, where the grounds are gone. */
const square = "adv:flex adv:h-(--adv-square-height) adv:w-full adv:min-w-0 adv:flex-col adv:items-center adv:justify-center adv:rounded-(--adv-shape-item) adv:border adv:p-0";
/** The smallest squares have no room for a frame inside: it goes around them. */
const pressed = "adv:shadow-[0_0_0_2px_var(--adv-ink),inset_0_0_0_2px_var(--adv-square-inner,transparent)] adv:@narrow:shadow-[inset_0_0_0_2px_var(--adv-ink),inset_0_0_0_4px_var(--adv-surface)] adv:fc-selected";

/** The name of a row stands beside it, and above it in a phone-width place. A square is never narrower than a finger. */
const line = "adv:grid adv:grid-cols-[repeat(var(--adv-matrix-columns),minmax(--spacing(11),1fr))] adv:gap-1 adv:@narrow:grid-cols-[--spacing(28)_repeat(var(--adv-matrix-columns),minmax(--spacing(11),1fr))]";
const beside = "adv:hidden adv:@narrow:block";

/**
 * Marks the matrix when a word in a column's name is wider than its column. Then the columns show their short names,
 * and a line above them says what those stand for. Only the rendered words can tell.
 */
function useTightNames(names: string) {
  const ref = React.useRef<HTMLDivElement>(null);
  useLayout(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      el.removeAttribute("data-adv-tight");
      el.toggleAttribute("data-adv-tight", Array.from(el.querySelectorAll<HTMLElement>("[data-adv-name]")).some((name) => name.scrollWidth > name.clientWidth + 1));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    const forget = onFontsLoaded(measure);
    measure();
    return () => { forget(); observer.disconnect(); };
  }, [names]);
  return ref;
}

/**
 * Things counted by two of their properties: a row for each value of one, a column for each value of the other. With
 * onValueChange a square can be pressed, to show only its things in a list beside the matrix. The list is the app's.
 */
export function Matrix<Row extends object, R extends keyof Row & string, C extends keyof Row & string>({ label, data, rows, columns, getCount, getLevel, levelLabels, value: valueProp, defaultValue = null, onValueChange, ...rest }: MatrixProps<Row, R, C>) {
  type Square = MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>>;
  const t = useStrings();
  const [value, setValue] = useControlled<Square | null>(valueProp, defaultValue, onValueChange);
  /* One Tab stop for the matrix, as in a calendar: the arrow keys go from square to square. */
  const [place, setPlace] = React.useState<readonly [number, number] | null>(null);
  const grid = React.useRef<HTMLDivElement>(null);
  const [scroller, edges] = useScrollEdges<HTMLDivElement>();
  const names = useTightNames(columns.items.map((c) => c.label).join("\n"));
  const canPress = onValueChange !== undefined;
  const words = { ...t.rating, ...levelLabels };

  const counts = rows.items.map(() => columns.items.map(() => 0));
  let outside = 0;
  for (const thing of data) {
    const r = rows.items.findIndex((item) => item.value === thing[rows.key]);
    const c = columns.items.findIndex((item) => item.value === thing[columns.key]);
    const count = getCount ? getCount(thing) : 1;
    if (r < 0 || c < 0) outside += count;
    else counts[r][c] += count;
  }
  const most = Math.max(1, ...counts.flat());
  const squares = rows.items.map((row, r) => columns.items.map((column, c) => {
    const at: Square = { row: row.value, column: column.value };
    return { at, count: counts[r][c], level: getLevel?.(at, counts[r][c]), on: value !== null && value.row === at.row && value.column === at.column };
  }));

  /* Tab lands on the pressed square, or else on the first one with something in it. */
  const find = (test: (s: (typeof squares)[number][number]) => boolean): readonly [number, number] | undefined => {
    const r = squares.findIndex((line) => line.some(test));
    return r < 0 ? undefined : [r, squares[r].findIndex(test)];
  };
  const kept = place && squares[place[0]]?.[place[1]] ? place : undefined;
  const [stopRow, stopColumn] = kept ?? find((s) => s.on) ?? find((s) => s.count > 0) ?? [0, 0];

  const step = (event: React.KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const end = columns.items.length;
    const [down, right] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1], Home: [0, -end], End: [0, end] }[event.key] ?? [0, 0];
    if (!down && !right) return;
    event.preventDefault();
    const within = (n: number, length: number) => Math.min(length - 1, Math.max(0, n));
    /* Safari's engine shows no ring for a key that follows a mouse press, unless it is told to. */
    const ring: FocusOptions & { focusVisible?: boolean } = { focusVisible: true };
    grid.current?.querySelector<HTMLElement>(`[data-adv-square="${within(stopRow + down, rows.items.length)}-${within(stopColumn + right, end)}"]`)?.focus(ring);
  };

  const named = (axis: string, item: MatrixItem<unknown>) => [axis, item.short, item.label].filter(Boolean).join(" ");
  const used = LEVELS.filter((level) => squares.some((line) => line.some((s) => s.level === level)));
  const variables = { "--adv-matrix-columns": columns.items.length } as React.CSSProperties;
  return (
    <div className={cx("adv:@container adv:w-full adv:min-w-0 adv:break-inside-avoid adv:text-ink", columns.items.length <= 7 && "adv:max-w-180")} {...own(rest)}>
      <div ref={names} style={variables} className="adv:group/matrix adv:flex adv:flex-col adv:gap-2 adv:[--adv-square-height:var(--adv-control-lg)] adv:@regular:[--adv-square-height:--spacing(16)]">
        {/* It only scrolls when it has to. Then it needs room for the frame and the focus ring, which a scroller cuts. */}
        <div ref={scroller} className={edges === "none" ? "adv:min-w-0" : cx("adv:-my-1 adv:overflow-x-auto adv:overscroll-x-contain adv:p-1", scrollFade[edges])}>
          <div ref={grid} role={canPress ? "grid" : "table"} aria-label={label} onKeyDown={canPress ? step : undefined} className="adv:flex adv:flex-col adv:gap-1">
            <div aria-hidden className={line}>
              <span className={cx(beside, text.eyebrow, longWords, "adv:self-end adv:pr-2")}>{rows.label}</span>
              <span className="adv:col-[1/-1] adv:flex adv:flex-col adv:gap-1 adv:@narrow:col-[2/-1]">
                <span className={text.eyebrow}>{columns.label}</span>
                <span className={cx(text.meta, "adv:hidden adv:flex-wrap adv:gap-x-3 adv:group-data-adv-tight/matrix:flex")}>{columns.items.map((c, i) => <span key={i}>{c.short ?? i + 1} {c.label}</span>)}</span>
              </span>
            </div>
            <div role="row" className={line}>
              <span role="columnheader" className={cx(beside, "adv:relative")}><span className="adv:sr-only">{rows.label}</span></span>
              {columns.items.map((c, i) => (
                <span key={i} role="columnheader" className={cx(text.meta, "adv:relative adv:flex adv:min-w-0 adv:flex-col adv:items-center adv:justify-end adv:text-center")}>
                  <span aria-hidden={c.short === undefined || undefined} className={c.short === undefined ? "adv:hidden adv:group-data-adv-tight/matrix:block" : undefined}>{c.short ?? i + 1}</span>
                  <span data-adv-name="" className="adv:w-full adv:wrap-normal adv:group-data-adv-tight/matrix:sr-only">{c.label}</span>
                </span>
              ))}
            </div>
            <span aria-hidden className={cx(text.eyebrow, "adv:pt-2 adv:@narrow:hidden")}>{rows.label}</span>
            {rows.items.map((row, r) => (
              <div key={r} role="row" className={line}>
                <span role="rowheader" className={cx(text.meta, longWords, "adv:col-span-full adv:flex adv:min-w-0 adv:gap-1.5 adv:pt-1 adv:@narrow:col-span-1 adv:@narrow:self-center adv:@narrow:pt-0 adv:@narrow:pr-2")}>
                  {row.short !== undefined && <span>{row.short}</span>}<span className="adv:min-w-0">{row.label}</span>
                </span>
                {columns.items.map((column, c) => {
                  const { at, count, level, on } = squares[r][c];
                  const seen = count > 0 && (!value || on);
                  const colour = level ? cx(tone[level], seen ? full : quiet) : getLevel ? unrated[seen ? "full" : "quiet"] : depths[seen ? Math.ceil((count / most) * 4) : 0];
                  const look = cx(square, level !== "critical" && "adv:border-transparent", colour, on && pressed);
                  const short = count.toLocaleString(t.locale, count < 1000 ? undefined : { notation: "compact" });
                  const word = level && words[level];
                  const content = count > 0 && <>
                    <span className="adv:type-headline-xs">{short}</span>{word && <>{" "}<span className="adv:max-w-full adv:truncate adv:type-info">{word}</span></>}
                  </>;
                  /* The name starts with the words that are seen, so that it can be spoken as it is read. */
                  const name = [[short, word].filter(Boolean).join(" "), count >= 1000 && count.toLocaleString(t.locale), named(rows.label, row), named(columns.label, column)].filter(Boolean).join(", ");
                  return (
                    <div key={c} role={canPress ? "gridcell" : "cell"} className="adv:relative adv:min-w-0">
                      {canPress ? (
                        /* A pressed square can always be released, also when the last thing in it has gone. */
                        <button type="button" data-adv-square={`${r}-${c}`} aria-label={name} aria-pressed={on} aria-disabled={count === 0 && !on ? true : undefined} tabIndex={r === stopRow && c === stopColumn ? 0 : -1}
                          onFocus={() => setPlace([r, c])} onClick={() => { if (on || count > 0) setValue(on ? null : at); }}
                          className={cx(look, focusRing, motion, "adv:focus-visible:relative adv:focus-visible:z-(--adv-layer-focus)", (on || count > 0) && "adv:cursor-pointer", count > 0 && !on && "adv:hover:shadow-[inset_0_0_0_2px_var(--adv-square-hover,var(--adv-ink))]")}>{content}</button>
                      ) : <div className={look}><span className="adv:sr-only">{name}</span>{content && <span aria-hidden className="adv:contents">{content}</span>}</div>}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        {(used.length > 0 || outside > 0) && <div className="adv:flex adv:flex-col adv:gap-1 adv:@narrow:pl-29">
          {used.length > 0 && <div className={cx(ownWidth, "adv:flex adv:flex-wrap adv:gap-x-4 adv:gap-y-1 adv:pt-1")}>{used.map((level) => <Status key={level} level={level}>{words[level]}</Status>)}</div>}
          {outside > 0 && <p className={text.help}>{t.notInMatrix(outside)}</p>}
        </div>}
      </div>
    </div>
  );
}
