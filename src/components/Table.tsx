import * as React from "react";
import { cx, focusRing, text, type Locked } from "../recipes";
import { Icon } from "./Icon";

export interface Column<Row> {
  key: string;
  header: string;
  /** Cell content. Defaults to row[key]. */
  render?: (row: Row) => React.ReactNode;
  /** Right-aligned, tabular figures. */
  numeric?: boolean;
  /** Shows a sort control in the header. */
  sortable?: boolean;
}

export interface TableProps<Row> extends Locked<React.TableHTMLAttributes<HTMLTableElement>> {
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /**
   * "report" (default): the guide's report table. light-green header, 50% body rows, a black rule after the key column.
   * "data": neutral grid for applications. Hairline rows, hover, selectable.
   */
  variant?: "report" | "data";
  /** Caption, read by screen readers and shown above the table. */
  caption?: string;
  sort?: { key: string; direction: "ascending" | "descending" };
  onSortChange?: (key: string) => void;
  /** Data variant: highlights these rows in light-green-50. */
  selectedKeys?: string[];
}

const cell = "adv:px-3.5 adv:py-2.5 adv:text-left adv:align-top";

/** Tabular data with a mono upper-case header. Two variants only: report and data. */
export function Table<Row extends Record<string, unknown>>({
  columns, rows, rowKey, variant = "report", caption, sort, onSortChange, selectedKeys = [], ...rest
}: TableProps<Row>) {
  const report = variant === "report";
  return (
    <div className="adv:overflow-x-auto">
      <table className="adv:w-full adv:border-separate adv:border-spacing-0 adv:type-body-sm adv:text-ink" {...rest}>
        {caption && <caption className={cx(text.eyebrow, "adv:pb-2 adv:text-left")}>{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c, i) => {
              const sorted = sort?.key === c.key ? sort.direction : undefined;
              return (
                <th key={c.key} scope="col" aria-sort={c.sortable ? sorted ?? "none" : undefined}
                  className={cx(cell, "adv:type-eyebrow adv:whitespace-nowrap adv:uppercase", c.numeric && "adv:text-right",
                    report ? "light adv:bg-light-green adv:text-on-accent" : cx("adv:border-b adv:border-ink", text.muted),
                    report && i === 0 && "adv:border-r adv:border-black")}>
                  {c.sortable ? (
                    <button type="button" onClick={() => onSortChange?.(c.key)} className={cx("adv:inline-flex adv:cursor-pointer adv:items-center adv:gap-1 adv:bg-transparent adv:p-0 adv:uppercase adv:text-current", focusRing)}>
                      {c.header}
                      <Icon size={16} name={sorted === "ascending" ? "arrow_upward" : sorted === "descending" ? "arrow_downward" : "unfold_more"} />
                    </button>
                  ) : c.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const k = rowKey(r);
            const sel = selectedKeys.includes(k);
            return (
              <tr key={k} aria-selected={report ? undefined : sel}
                className={report || sel ? "light adv:bg-light-green-50 adv:text-on-accent" : "adv:hover:bg-surface-subtle"}>
                {columns.map((c, i) => (
                  <td key={c.key} className={cx(cell, c.numeric && "adv:text-right adv:tabular-nums",
                    report ? cx("adv:border-b-2 adv:border-surface", i === 0 && "adv:border-r adv:border-r-black adv:font-medium") : "adv:border-b adv:border-hairline")}>
                    {c.render ? c.render(r) : String(r[c.key] ?? "")}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
