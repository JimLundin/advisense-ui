import * as React from "react";
import { cx, focusRing, text, type Locked, own } from "../recipes";
import { Icon } from "./Icon";

/*
 * Table parts. Table (static data) and DataTable (TanStack: sorting, filtering, selection, paging) both render
 * through these, so the two never drift apart. Two looks only: "report" and "data".
 */

export type TableVariant = "report" | "data";
const TableVariantContext = React.createContext<TableVariant>("report");
const useVariant = () => React.useContext(TableVariantContext);

const cellBase = "adv:px-3.5 adv:py-2.5 adv:text-left adv:align-top";

/*
 * Stacked layout. A table responds to its own width: under 36rem every row becomes a card of label/value pairs,
 * and the header row becomes a wrapping row of sort controls. Same markup, so screen readers still get a table.
 */
const stackBlock = "adv:@max-regular:block";
const stackHeadRow = "adv:@max-regular:flex adv:@max-regular:flex-wrap adv:@max-regular:gap-x-4 adv:@max-regular:border-b adv:@max-regular:border-ink";
const stackHead = "adv:@max-regular:block adv:@max-regular:border-0 adv:@max-regular:bg-transparent adv:@max-regular:px-0 adv:@max-regular:text-ink-muted";
const stackRow = "adv:@max-regular:block adv:@max-regular:border-b adv:@max-regular:border-hairline adv:@max-regular:py-2";
const stackCell = cx("adv:@max-regular:grid adv:@max-regular:grid-cols-[minmax(0,2fr)_3fr] adv:@max-regular:gap-3 adv:@max-regular:border-0 adv:@max-regular:px-0 adv:@max-regular:py-1 adv:@max-regular:text-left",
  "adv:@max-regular:before:break-words adv:@max-regular:before:content-[attr(data-label)] adv:@max-regular:before:type-eyebrow adv:@max-regular:before:uppercase adv:@max-regular:before:text-[var(--adv-muted,var(--adv-ink-muted))]");

export interface TableRootProps extends Locked<React.TableHTMLAttributes<HTMLTableElement>> {
  /**
   * "report" (default): the guide's report table. light-green header, 50% body rows, a black rule after the key column.
   * "data": neutral grid for applications. Hairline rows, hover, selectable.
   */
  variant?: TableVariant;
}
/** The table element in a horizontal scroller (tables scroll sideways on phones rather than squash). */
export function TableRoot({ variant = "report", children, ...rest }: TableRootProps) {
  return (
    <TableVariantContext.Provider value={variant}>
      <div className="adv:@container adv:w-full adv:overflow-x-auto adv:overscroll-x-contain">
        <table className={cx("adv:w-full adv:border-separate adv:border-spacing-0 adv:type-body-sm adv:text-ink", stackBlock)} {...own(rest)}>{children}</table>
      </div>
    </TableVariantContext.Provider>
  );
}
export function TableCaption({ children }: { children: React.ReactNode }) {
  return <caption className={cx(text.eyebrow, "adv:pb-2 adv:text-left", stackBlock)}>{children}</caption>;
}
export function TableHeader({ children }: { children: React.ReactNode }) { return <thead className={stackBlock}>{children}</thead>; }
export function TableBody({ children }: { children: React.ReactNode }) { return <tbody className={stackBlock}>{children}</tbody>; }

export interface TableRowProps extends Locked<React.HTMLAttributes<HTMLTableRowElement>> {
  /** Data variant: highlighted in light-green-50. */
  selected?: boolean;
  /** Header rows take no row styling. */
  header?: boolean;
}
export function TableRow({ selected, header, ...rest }: TableRowProps) {
  const report = useVariant() === "report";
  const cls = header ? cx(stackHeadRow, report && "adv:@max-regular:hidden") : cx(stackRow, report || selected ? "light adv:bg-light-green-50 adv:text-on-accent adv:[--adv-muted:var(--adv-on-accent)]" : "adv:hover:bg-surface-subtle");
  return <tr aria-selected={report || header ? undefined : selected} className={cls} {...own(rest)} />;
}

interface CellOwn {
  /** Right-aligned, tabular figures. */
  numeric?: boolean;
  /** The key (first) column: report tables draw a black rule after it. */
  keyColumn?: boolean;
  /** Narrow cell holding a control (row checkbox). */
  control?: boolean;
}
interface CellLabel {
  /** Column name, shown beside the value when the table stacks on narrow screens. */
  label?: string;
}
export interface TableHeadProps extends CellOwn, Locked<React.ThHTMLAttributes<HTMLTableCellElement>> {}
export function TableHead({ numeric, keyColumn, control, ...rest }: TableHeadProps) {
  const report = useVariant() === "report";
  return (
    <th scope="col" className={cx(cellBase, "adv:type-eyebrow adv:whitespace-nowrap adv:uppercase", numeric && "adv:text-right", control && "adv:w-10 adv:pr-0",
      report ? "light adv:bg-light-green adv:text-on-accent" : cx("adv:border-b adv:border-ink", text.muted),
      report && keyColumn && "adv:border-r adv:border-black", stackHead)} {...own(rest)} />
  );
}
export interface TableCellProps extends CellOwn, CellLabel, Locked<React.TdHTMLAttributes<HTMLTableCellElement>> {}
export function TableCell({ numeric, keyColumn, control, label, ...rest }: TableCellProps) {
  const report = useVariant() === "report";
  return (
    <td data-label={label} className={cx(cellBase, numeric && "adv:text-right adv:tabular-nums", control && "adv:w-10 adv:pr-0", control ? cx(stackBlock, "adv:@max-regular:border-0 adv:@max-regular:px-0") : stackCell,
      report ? cx("adv:border-b-2 adv:border-surface", keyColumn && "adv:border-r adv:border-r-black adv:font-medium") : "adv:border-b adv:border-hairline")} {...own(rest)} />
  );
}

export type SortDirection = "ascending" | "descending" | undefined;
/** Header button that cycles sorting; the icon shows the current direction. Put inside TableHead (with aria-sort). */
export function TableSortButton({ direction, onClick, children }: { direction: SortDirection; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cx("adv:inline-flex adv:cursor-pointer adv:items-center adv:gap-1 adv:bg-transparent adv:p-0 adv:uppercase adv:text-current", focusRing)}>
      {children}
      <Icon size={16} name={direction === "ascending" ? "arrow_upward" : direction === "descending" ? "arrow_downward" : "unfold_more"} />
    </button>
  );
}

/* ---------- Table: static data from a column list ---------- */

export interface Column<Row> {
  key: string;
  header: string;
  /** Cell content. Defaults to row[key]. */
  render?: (row: Row) => React.ReactNode;
  numeric?: boolean;
  sortable?: boolean;
}

export interface TableProps<Row> extends TableRootProps {
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Caption, read by screen readers and shown above the table. */
  caption?: string;
  sort?: { key: string; direction: "ascending" | "descending" };
  onSortChange?: (key: string) => void;
  /** Data variant: highlights these rows. */
  selectedKeys?: string[];
}

/** Tabular data with a mono upper-case header. For sorting, filtering and paging built in, use DataTable. */
export function Table<Row extends Record<string, unknown>>({
  columns, rows, rowKey, caption, sort, onSortChange, selectedKeys = [], ...rest
}: TableProps<Row>) {
  return (
    <TableRoot {...own(rest)}>
      {caption && <TableCaption>{caption}</TableCaption>}
      <TableHeader>
        <TableRow header>
          {columns.map((c, i) => {
            const dir = sort?.key === c.key ? sort.direction : undefined;
            return (
              <TableHead key={c.key} numeric={c.numeric} keyColumn={i === 0} aria-sort={c.sortable ? dir ?? "none" : undefined}>
                {c.sortable ? <TableSortButton direction={dir} onClick={() => onSortChange?.(c.key)}>{c.header}</TableSortButton> : c.header}
              </TableHead>
            );
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => {
          const k = rowKey(r);
          return (
            <TableRow key={k} selected={selectedKeys.includes(k)}>
              {columns.map((c, i) => (
                <TableCell key={c.key} numeric={c.numeric} keyColumn={i === 0} label={c.header}>{c.render ? c.render(r) : String(r[c.key] ?? "")}</TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
    </TableRoot>
  );
}
