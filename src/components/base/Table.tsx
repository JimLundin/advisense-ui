import * as React from "react";
import { cx, scrollFade, focusRing, groundSelected, groundTableHead, groundTableRow, currentBar, mutedBefore, stackBlock, smallParts, text, touchTarget } from "../../recipes";
import { own, type Locked, type PartProps } from "../../lock";
import { titleColumn } from "../../content";
import { useLayout } from "../../hooks";
import { useScrollEdges } from "../../measure";
import { useKeepPlace } from "../../focus";
import { Anchor, useStrings } from "../../provider";
import { Icon } from "./Icon";

/*
 * Table parts. Table (static data) and DataTable (TanStack: sorting, filtering, selection, paging) both render
 * through these, so the two never drift apart. Two looks only: "report" and "data".
 */

export type TableVariant = "report" | "data";
const TableVariantContext = React.createContext<TableVariant>("report");
const useVariant = () => React.useContext(TableVariantContext);
/** True in a TableFooter: its row is the total and not a record. */
const TotalContext = React.createContext(false);

const cellBase = "adv:px-3.5 adv:text-left";
/** By the first line of its words, whatever stands around them: a tag, a button and an avatar with a name are higher than plain text. */
const cellPad = "adv:py-(--adv-cell-space) adv:align-baseline adv:has-[>div>[role=img]>span>svg]:align-top";
/** Row actions are taller than a line of text: with less padding, their middle on the text's line, they leave the row its height. */
const actionsPad = "adv:py-[calc(var(--adv-cell-space)+(1lh-var(--adv-control-sm))/2)] adv:pointer-coarse:py-0 adv:align-baseline";

/*
 * Stacked layout. A table responds to its own width: under 36rem every row becomes a card of label/value pairs,
 * and the header row becomes a wrapping row of sort controls. The checkboxes move to the right: "select all" to the
 * end of the sort row, each row's own to the top corner of its card, beside the first value instead of on a line of
 * its own. Same markup, so screen readers still get a table.
 */
const stackHeadRow = "adv:@max-regular:flex adv:@max-regular:flex-wrap adv:@max-regular:items-center adv:@max-regular:gap-x-4 adv:@max-regular:border-b adv:@max-regular:border-rule";
const stackHead = "adv:@max-regular:block adv:@max-regular:border-0 adv:@max-regular:bg-transparent adv:@max-regular:px-0 adv:@max-regular:text-ink-muted";
/** A control that is drawn, or starts with a sign, has no line of words of its own to stand on: it goes to the middle of the cell's first line. */
const onLine = "adv:[--adv-in-line:1] adv:[&>:is(button,a[data-adv-small],span[data-adv-small=button],label:has([role=switch]))]:align-middle adv:[&>span[data-adv-small=button]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty)):not([role])]:inline-flex";
/** On touch screens a row action is far taller than a line of text: the row's text goes to the middle of it, also in a row that has no action. */
const actionsLine = "adv:@regular:pointer-coarse:has-[>[data-adv-actions]]:[--adv-cell-space:calc((--spacing(12)-1lh)/2)]";
/** A control cell when stacked: in a column of its own at the right, beside the sort row or the top of the card. */
const stackControl = "adv:@max-regular:[--adv-choice-side:end] adv:@max-regular:absolute adv:@max-regular:right-3 adv:@max-regular:w-auto adv:@max-regular:border-0 adv:@max-regular:p-0";
const stackHeadControl = cx(stackControl, "adv:@max-regular:top-1/2 adv:@max-regular:-translate-y-1/2");
/** In the middle of the first line of the card, also where its target is taller than that line. */
const stackCellControl = cx(stackControl, "adv:@max-regular:flex adv:@max-regular:h-[1lh] adv:@max-regular:items-center adv:@max-regular:top-4 adv:@max-regular:in-[tr:has(>[data-adv-stacked])]:top-3 adv:@max-regular:z-(--adv-layer-raised)");
/** A row that holds a control cell keeps the right-hand column free for it. It can be chosen, and then has a ground of its own: nothing in it stands against the edge of that. */
const stackControlRoom = "adv:@max-regular:relative adv:@max-regular:has-[>[data-adv-control]]:pl-3 adv:@max-regular:has-[>[data-adv-control]]:pr-13 adv:@max-regular:has-[>[data-adv-corner]]:pr-12 adv:@max-regular:has-[>[data-adv-control]]:has-[>[data-adv-corner]]:pr-25";
const stackRow = "adv:@max-regular:block adv:@max-regular:border-b adv:@max-regular:border-hairline adv:@max-regular:py-3";
const stackCell = cx("adv:@max-regular:before:pt-0.5 adv:@max-regular:has-[button,input]:before:pt-0 adv:@max-regular:has-[button,input]:items-center adv:@max-regular:grid adv:@max-regular:grid-cols-[minmax(0,2fr)_3fr] adv:@max-regular:gap-3 adv:@max-regular:border-0 adv:@max-regular:px-0 adv:@max-regular:py-1 adv:@max-regular:text-left",
  "adv:@max-regular:before:break-words adv:@max-regular:before:content-[attr(data-label)] adv:@max-regular:before:type-eyebrow adv:@max-regular:before:capitals", mutedBefore);

/**
 * The short form of a stacked row: when a column says what it is there (`stacked`), the row is a line with its title and what
 * ends it, and a quiet line under them, like a ListItem. Columns that say nothing follow as label and value.
 */
export type TableStacked = "title" | "description" | "trailing" | "hidden";
const shortRow = "adv:@max-regular:has-[>[data-adv-stacked]]:flex adv:@max-regular:has-[>[data-adv-stacked]]:flex-wrap adv:@max-regular:has-[>[data-adv-stacked]]:items-start adv:@max-regular:has-[>[data-adv-stacked]]:gap-y-1 adv:@max-regular:has-[>[data-adv-stacked]]:before:order-2 adv:@max-regular:has-[>[data-adv-stacked]]:before:w-full adv:@max-regular:has-[>[data-adv-stacked]]:before:content-['']";
const shortCellBase = "adv:@max-regular:block adv:@max-regular:border-0 adv:@max-regular:p-0 adv:@max-regular:text-left";
const shortCell: Record<TableStacked, string> = {
  title: cx(shortCellBase, "adv:@max-regular:order-1 adv:@max-regular:min-w-1/2 adv:@max-regular:flex-1 adv:@max-regular:font-medium"),
  trailing: cx(shortCellBase, "adv:@max-regular:order-1 adv:@max-regular:flex-none adv:@max-regular:pl-3"),
  description: cx(shortCellBase, "adv:@max-regular:order-3 adv:@max-regular:flex adv:@max-regular:text-ink-muted adv:@max-regular:[[data-adv-stacked=description]~&]:before:mx-1.5 adv:@max-regular:[[data-adv-stacked=description]~&]:before:content-['·'_/_'']"),
  hidden: "adv:@max-regular:hidden",
};
/** In such a row, what has no place in the short form comes after it, each on a line of its own: label and value first, row actions last. */
const afterShort = "adv:@max-regular:order-4 adv:@max-regular:w-full";
/** A total ends at the right when the rows above have a value there. */
const underTrailing = "adv:@max-regular:in-[table:has(>tbody>tr>[data-adv-stacked=trailing])]:justify-items-end adv:@max-regular:in-[table:has(>tbody>tr>[data-adv-stacked=trailing])]:before:justify-self-start";
/** The totals end where the values above them end, also where those make room for the menu in the corner of their row. */
const totalRow = "adv:font-medium adv:@max-regular:in-[table:has(>tbody>tr>[data-adv-corner])]:pr-12 adv:@max-regular:in-[table:has(>tbody>tr>[data-adv-corner])]:has-[>[data-adv-control]]:pr-25";
/** An empty cell, and the place that a loading row holds for its actions, take no line. */
const lastInRow = "adv:@max-regular:order-5 adv:@max-regular:w-full adv:@max-regular:has-[>div>span:empty,>div>span>span:empty:only-child]:hidden";

/**
 * The link of a row, on the text of one cell. On a touch screen its target is as high as a large control. Stacked, the whole row
 * is the target, and the cells that can hold a control of their own lie above it.
 */
const rowLink = cx(focusRing, "adv:text-current adv:no-underline adv:hover:underline adv:after:absolute adv:after:content-[''] adv:@max-regular:after:inset-0 adv:@regular:relative adv:@regular:after:inset-x-0 adv:@regular:after:-inset-y-2 adv:@regular:pointer-coarse:after:-inset-y-3.5");
const aboveRowLink = "adv:@max-regular:in-[tr:has([data-adv-row-link])]:relative adv:@max-regular:in-[tr:has([data-adv-row-link])]:z-(--adv-layer-raised)";

/** Row actions when stacked: a line of their own at the end of the card, right-aligned, without a label. */
const stackCellActions = "adv:@max-regular:block adv:@max-regular:border-0 adv:@max-regular:px-0 adv:@max-regular:py-1";
/** A single small button (the ⋮ of a menu) needs no line: it goes to the top corner of the card, left of the row's checkbox if there is one. */
const stackCorner = "adv:@max-regular:data-adv-corner:z-(--adv-layer-raised) adv:@max-regular:data-adv-corner:absolute adv:@max-regular:data-adv-corner:top-[calc(--spacing(5)-var(--adv-control-sm)/2)] adv:@max-regular:pointer-coarse:data-adv-corner:top-1 adv:@max-regular:data-adv-corner:right-0 adv:@max-regular:data-adv-corner:w-auto adv:@max-regular:data-adv-corner:p-0 adv:@max-regular:in-[tr:has(>[data-adv-control])]:data-adv-corner:right-13";
/** Widest single action that counts as small: the touch size of an icon button. */
const CORNER = 48;

export interface TableRootProps extends Locked<React.TableHTMLAttributes<HTMLTableElement>> {
  /**
   * "report" (default): the guide's report table. light-green header, 50% body rows, a black rule after the key column.
   * "data": neutral grid for applications. Hairline rows, hover, selectable.
   */
  variant?: TableVariant;
}
/** The table element in a horizontal scroller. A table wider than its place scrolls sideways, and fades at the edge that has more columns behind it. */
export function TableRoot({ variant = "report", children, ...rest }: TableRootProps) {
  const [scroller, edges] = useScrollEdges<HTMLDivElement>();
  return (
    <TableVariantContext.Provider value={variant}>
      <div ref={scroller} className={cx("adv:@container adv:w-full adv:overflow-x-auto adv:overscroll-x-contain", scrollFade[edges])}>
        <table className={cx("adv:w-full adv:border-separate adv:border-spacing-0 adv:type-body-sm adv:text-ink", stackBlock)} {...own(rest)}>{children}</table>
      </div>
    </TableVariantContext.Provider>
  );
}
/** Caption above the table, also read by screen readers. */
export function TableCaption({ children, ...rest }: PartProps & { children: React.ReactNode }) {
  return <caption className={cx(text.eyebrow, "adv:pb-2 adv:text-left", stackBlock)} {...own(rest)}>{children}</caption>;
}
/** The header part: holds one TableRow with `header`. */
export function TableHeader({ children, ...rest }: PartProps & { children: React.ReactNode }) { return <thead className={stackBlock} {...own(rest)}>{children}</thead>; }
export interface TableBodyProps extends PartProps {
  /** The rows are faded while new ones that replace them are on their way. DataTable does this by itself. */
  faded?: boolean;
  children: React.ReactNode;
}
/** Whatever part of a report table is the last has its lower corners. Stacked, each part is a block of its own. */
const tableEnd = "adv:@regular:last:[clip-path:var(--adv-table-shape)] adv:@max-regular:[clip-path:var(--adv-table-shape-stacked)]";
const fading = "adv:transition-opacity adv:duration-(--adv-duration-fast) adv:motion-reduce:transition-none";
/** The body part: holds the rows. */
export function TableBody({ faded, children, ...rest }: TableBodyProps) {
  const report = useVariant() === "report";
  return <tbody className={cx(stackBlock, report && tableEnd, fading, faded && "adv:opacity-60")} {...own(rest)}>{children}</tbody>;
}
/**
 * The foot of the table, after its TableBody: holds one TableRow with the totals. On paper it stands once, after the last row,
 * and not at the foot of every page, where it would read as the sum of that page.
 */
export function TableFooter({ faded, children, ...rest }: TableBodyProps) {
  const report = useVariant() === "report";
  return (
    <TotalContext.Provider value>
      <tfoot className={cx(stackBlock, "adv:print:table-row-group", report && cx(tableEnd, "adv:@max-regular:mt-2"), fading, faded && "adv:opacity-60")} {...own(rest)}>{children}</tfoot>
    </TotalContext.Provider>
  );
}
export interface TableRowProps extends Locked<React.HTMLAttributes<HTMLTableRowElement>> {
  /** Data variant: highlighted in light-green-50. */
  selected?: boolean;
  /** Header rows take no row styling. */
  header?: boolean;
}
/** One row. In a narrow table it becomes a card. */
export function TableRow({ selected, header, ...rest }: TableRowProps) {
  const report = useVariant() === "report";
  const total = React.useContext(TotalContext);
  /* A row can go some time after the dialog that deleted it closed and gave the focus back to the row's menu. */
  const row = React.useRef<HTMLTableRowElement>(null);
  useKeepPlace(row, () => row.current?.parentElement, true);
  const cls = header ? cx(stackHeadRow, stackControlRoom, report ? "adv:@max-regular:hidden" : "adv:@max-regular:not-has-[button,input]:sr-only") : cx(stackRow, shortRow, stackControlRoom, actionsLine, total ? cx(totalRow, report && groundTableHead) : report ? groundTableRow : selected ? cx(groundSelected, currentBar) : "adv:hover:bg-surface-subtle");
  return <tr ref={row} aria-selected={report || header ? undefined : selected} className={cls} {...own(rest)} />;
}

interface CellOwn {
  /** Right-aligned, tabular figures. */
  numeric?: boolean;
  /** The key (first) column: report tables draw a black rule after it. */
  keyColumn?: boolean;
  /** Narrow cell holding a control (row checkbox). */
  control?: boolean;
  /** Column of row actions (a menu button, a link): right-aligned; its header is read by screen readers but not shown. */
  actions?: boolean;
  /**
   * What the column is when the table stacks in a narrow place: the row's `title`, a part of the quiet `description` line,
   * the `trailing` value at the end of the title's line, or `hidden`. Columns without it follow as label and value.
   */
  stacked?: TableStacked;
}
interface CellLabel {
  /** Column name, shown beside the value when the table stacks on narrow screens. */
  label?: string;
  /** Makes the content a link to the row's own page. When the table stacks, the whole row is its target. */
  href?: string;
}
export interface TableHeadProps extends CellOwn, Locked<React.ThHTMLAttributes<HTMLTableCellElement>> {}
/** A column's header cell. */
export function TableHead({ numeric, keyColumn, control, actions, stacked, children, ...rest }: TableHeadProps) {
  const report = useVariant() === "report";
  return (
    <th scope="col" data-adv-control={control ? "" : undefined} className={cx(cellBase, "adv:py-(--adv-cell-space) adv:align-middle adv:type-eyebrow adv:whitespace-nowrap adv:capitals", numeric && "adv:text-right", control && "adv:w-10 adv:pr-0",
      report ? cx(groundTableHead, "adv:first:rounded-tl-(--adv-shape-surface) adv:last:rounded-tr-(--adv-shape-surface)") : "adv:border-b adv:border-rule adv:text-ink",
      report && keyColumn && "adv:border-r adv:border-table-key-head", stackHead, control && stackHeadControl, stacked === "hidden" && shortCell.hidden)} {...own(rest)}>{actions ? <span className="adv:sr-only">{children}</span> : children}</th>
  );
}
/** Longest value that stays on one line: an id, a date, an amount, a rating, a name. */
const SHORT = 16;
/**
 * Marks a cell by what it turned out to hold, which only the rendered cell can tell: a value can be a string, a Status or the
 * app's own component. Short values and figures stay on one line, and the longer columns take the wrapping.
 */
function useCellShape(numeric?: boolean, actions?: boolean) {
  const ref = React.useRef<HTMLTableCellElement>(null);
  useLayout(() => {
    const cell = ref.current;
    if (!cell) return;
    const controls = actions ? cell.querySelectorAll<HTMLElement>("a, button") : [];
    cell.toggleAttribute("data-adv-corner", controls.length === 1 && controls[0].offsetWidth <= CORNER);
    const length = actions ? 0 : (cell.textContent ?? "").length;
    cell.toggleAttribute("data-adv-short", !actions && (numeric || length <= SHORT));
    cell.toggleAttribute("data-adv-long", !numeric && length > SHORT);
  });
  return ref;
}
export interface TableCellProps extends CellOwn, CellLabel, Locked<React.TdHTMLAttributes<HTMLTableCellElement>> {}
/** One cell of the body. */
export function TableCell({ numeric, keyColumn, control, actions, stacked, label, href, children, ...rest }: TableCellProps) {
  const report = useVariant() === "report";
  const total = React.useContext(TotalContext);
  const shape = useCellShape(numeric, actions);
  /* The cell that says what the row is names the figures beside it. */
  const names = total && stacked === "title";
  const Cell = names ? "th" : "td";
  return (
    <Cell scope={names ? "row" : undefined} ref={shape} data-adv-actions={actions ? "" : undefined} data-adv-stacked={actions || control ? undefined : stacked} data-label={actions ? undefined : label} data-adv-control={control ? "" : undefined} className={cx(cellBase, actions ? actionsPad : cellPad, numeric && "adv:text-right adv:tabular-nums", control && "adv:w-10 adv:pr-0", actions && "adv:text-right", control ? cx(stackBlock, stackCellControl) : actions ? cx(stackCellActions, lastInRow, stackCorner) : cx(stacked ? shortCell[stacked] : cx(stackCell, afterShort, aboveRowLink), "adv:group/cell"),
      report ? cx("adv:@max-regular:px-4", keyColumn && cx("adv:border-r adv:font-bold", total ? "adv:border-r-table-key-head" : "adv:border-r-table-key")) : !total && "adv:border-b adv:border-hairline", total && "adv:border-t adv:border-t-rule", total && !stacked && underTrailing)} {...own(rest)}>
      {/* One element, whatever the app puts in: stacked, the cell is a grid of a label and a value, and loose children would fall into both columns. */}
      {control ? children : <div className={cx("adv:min-w-0 adv:group-data-adv-short/cell:whitespace-nowrap adv:@regular:group-data-adv-long/cell:min-w-40", !actions && cx(smallParts, onLine), numeric && "adv:@regular:justify-end")}>{actions ? <span className="adv:inline-flex adv:max-w-full adv:flex-wrap adv:items-center adv:justify-end adv:gap-2 adv:align-middle">{children}</span> : href === undefined ? children : <Anchor href={href} data-adv-row-link="" className={rowLink}>{children}</Anchor>}</div>}
    </Cell>
  );
}

export type SortDirection = "ascending" | "descending" | undefined;
export interface TableSortButtonProps extends PartProps {
  /** How the column is sorted now; undefined when it is not. */
  direction: SortDirection;
  /** Called on a press. The app decides the next direction. */
  onClick: () => void;
  children: React.ReactNode;
}

/** Header button that cycles sorting; the icon shows the current direction. Put inside TableHead (with aria-sort). */
export function TableSortButton({ direction, onClick, children, ...rest }: TableSortButtonProps) {
  return (
    <button type="button" onClick={onClick} className={cx("adv:inline-flex adv:cursor-pointer adv:items-center adv:gap-1 adv:bg-transparent adv:p-0 adv:capitals adv:text-current", focusRing, touchTarget)} {...own(rest)}>
      {children}
      <Icon size={16} name={direction === "ascending" ? "arrow_upward" : direction === "descending" ? "arrow_downward" : "unfold_more"} />
    </button>
  );
}

/* ---------- Table: static data from a column list ---------- */

/** The sorted column and its direction. */
export interface TableSort {
  /** The column's `key`; in a DataTable, its `id` or `accessorKey`. */
  key: string;
  /** Which way it is sorted. */
  direction: "ascending" | "descending";
}

/** What stands under a column in the total row: finished content, or a function of all the rows the total is of. */
export type TableTotal<Row> = React.ReactNode | ((rows: Row[]) => React.ReactNode);

export interface TotalColumn { id: string; label?: string; numeric?: boolean; actions?: boolean; stacked?: TableStacked; total?: React.ReactNode }
/** A total is there unless a column says nothing. 0 is one. */
const isTotal = (total: React.ReactNode) => total !== undefined && total !== null && total !== false;
/**
 * The total row of Table and DataTable. The column that names the rows holds its name. Stacked, the totals follow it with their
 * labels, also those whose values are hidden or have no label there. One alone stands beside the name if its values do.
 */
export function TotalRow({ columns, name, control, faded }: { columns: TotalColumn[]; name: string; control?: boolean; faded?: boolean }) {
  const report = useVariant() === "report";
  if (!columns.some((c) => isTotal(c.total))) return null;
  const title = titleColumn(columns.map((c) => c.stacked));
  const alone = columns.filter((c, i) => i !== title && isTotal(c.total)).length === 1;
  /* The name may be longer than the values above it, and takes the empty places after it, so that no column changes its width. A report has a line there. */
  let span = 1;
  if (!report) while (title + span < columns.length && !isTotal(columns[title + span].total) && !columns[title + span].actions) span++;
  return (
    <TableFooter faded={faded}>
      <TableRow>
        {control && <TableCell control />}
        {columns.map((c, i) => i > title && i < title + span ? null : (
          <TableCell key={c.id} numeric={c.numeric && (i !== title || isTotal(c.total))} label={c.label} keyColumn={i === 0} colSpan={i === title && span > 1 ? span : undefined}
            stacked={i === title ? "title" : !isTotal(c.total) ? "hidden" : alone && c.stacked === "trailing" ? "trailing" : undefined}>{i === title && !isTotal(c.total) ? name : c.total}</TableCell>
        ))}
      </TableRow>
    </TableFooter>
  );
}

interface TableColumnBase<Row> {
  /** Name of the column. */
  header: string;
  /** Right-aligned, tabular figures. */
  numeric?: boolean;
  /** The header is a button that asks for sorting. */
  sortable?: boolean;
  /** Column of row actions: right-aligned, its header hidden from view. */
  actions?: boolean;
  /** What the column is when the table stacks in a narrow place, for rows as short as in a List. */
  stacked?: TableStacked;
  /** The column's total, in a row under the others: `(rows) => money(sum(rows))`. With one in any column the table has a total row. In the column that names the rows, it is the name of that row in place of "Total". */
  total?: TableTotal<Row>;
}
interface TableFieldColumn<Row> extends TableColumnBase<Row> {
  /** Field of the row this column shows, and its id in `sort`. With `render`, any name that no other column has. */
  key: keyof Row & string;
  /** Cell content. Defaults to row[key]. */
  render?: (row: Row) => React.ReactNode;
}
interface TableDrawnColumn<Row> extends TableColumnBase<Row> {
  key: string;
  render: (row: Row) => React.ReactNode;
}
/** A column of a Table: a field of the row, or anything the column draws itself with `render`. */
export type TableColumn<Row> = TableFieldColumn<Row> | TableDrawnColumn<Row>;

export interface TableProps<Row> extends TableRootProps {
  /** The columns, from left to right. */
  columns: TableColumn<Row>[];
  /** The rows, in the order they are shown. */
  data: Row[];
  /** Stable row id. */
  getRowId: (row: Row) => string;
  /** Caption, read by screen readers and shown above the table. */
  caption?: string;
  /** Current sort, or null for none. The app sorts `data`; for sorting built in, use DataTable. */
  sort?: TableSort | null;
  /** Called with the sort a press on a header asks for: ascending, then descending, then none. */
  onSortChange?: (sort: TableSort | null) => void;
  /** Address of a row's own page. The title of the row is then a link to it: the column with `stacked: "title"`, or else the first. */
  getRowHref?: (row: Row) => string | undefined;
  /** Data variant: highlights these rows. */
  selectedIds?: string[];
}

/** The order DataTable cycles in, too. */
const nextSort = (key: string, direction: SortDirection): TableSort | null =>
  direction === "descending" ? null : { key, direction: direction ? "descending" : "ascending" };

/** Tabular data with a mono upper-case header. For sorting, filtering and paging built in, use DataTable. */
export function Table<Row extends object>({
  columns, data, getRowId, caption, sort, onSortChange, getRowHref, selectedIds = [], ...rest
}: TableProps<Row>) {
  const t = useStrings();
  const title = titleColumn(columns.map((c) => c.stacked));
  return (
    <TableRoot {...own(rest)}>
      {caption && <TableCaption>{caption}</TableCaption>}
      <TableHeader>
        <TableRow header>
          {columns.map((c, i) => {
            const dir = sort?.key === c.key ? sort.direction : undefined;
            return (
              <TableHead key={c.key} numeric={c.numeric} actions={c.actions} stacked={c.stacked} keyColumn={i === 0} aria-sort={c.sortable ? dir ?? "none" : undefined}>
                {c.sortable ? <TableSortButton direction={dir} onClick={() => onSortChange?.(nextSort(c.key, dir))}>{c.header}</TableSortButton> : c.header}
              </TableHead>
            );
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((r) => {
          const k = getRowId(r);
          return (
            <TableRow key={k} selected={selectedIds.includes(k)}>
              {columns.map((c, i) => (
                <TableCell key={c.key} numeric={c.numeric} actions={c.actions} stacked={c.stacked} keyColumn={i === 0} label={c.header} href={i === title ? getRowHref?.(r) : undefined}>{c.render ? c.render(r) : String(r[c.key as keyof Row] ?? "")}</TableCell>
              ))}
            </TableRow>
          );
        })}
      </TableBody>
      {data.length > 0 && <TotalRow name={t.total} columns={columns.map((c) => ({ id: c.key, label: c.header, numeric: c.numeric, actions: c.actions, stacked: c.stacked, total: typeof c.total === "function" ? c.total(data) : c.total }))} />}
    </TableRoot>
  );
}
