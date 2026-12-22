import * as React from "react";
import {
  useReactTable, getCoreRowModel, getSortedRowModel, getFilteredRowModel, getPaginationRowModel, flexRender,
  type ColumnDef, type SortingState, type RowSelectionState, type RowData,
} from "@tanstack/react-table";
import { cx, stackBlock, text } from "../recipes";
import { useControlled } from "../hooks";
import { useStrings } from "../provider";
import { TableRoot, TableCaption, TableHeader, TableBody, TableRow, TableHead, TableCell, TableSortButton, type TableSort } from "./Table";
import { Checkbox } from "./Choice";
import { Input } from "./Input";
import { Toolbar } from "./Toolbar";
import { Pagination } from "./Pagination";
import { Empty } from "./Feedback";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- the augmentation must repeat TanStack's type parameters.
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Right-aligned, tabular figures. */
    numeric?: boolean;
    /** Column of row actions: right-aligned, its header hidden from view. Also set `enableSorting: false`. */
    actions?: boolean;
    /**
     * The text the search box matches for this column, when the cell shows something other than the raw value
     * (a status "high" shown as "High risk", an id shown as a name).
     */
    searchText?: (row: TData) => string;
  }
}

/** A column of a DataTable. This is TanStack Table's column definition: see docs/decisions.md on third-party types. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- TanStack's own signature: the value type differs per column.
export type DataTableColumn<Row> = ColumnDef<Row, any>;
export type { ColumnDef } from "@tanstack/react-table";

export interface DataTableProps<Row> {
  /** Column definitions. Set `meta: { numeric: true }` for figures (right-aligned, tabular); `enableSorting: false` to lock a column. */
  columns: DataTableColumn<Row>[];
  /** The rows. With `rowCount` set, only the rows of the current page. */
  data: Row[];
  /** Stable row id (needed for selection). */
  getRowId?: (row: Row) => string;
  /** Caption, read by screen readers and shown above the table. */
  caption?: string;
  /** Shows a search box that filters every column. */
  searchPlaceholder?: string;
  /** Filters beside the search box: Select, Combobox, DatePicker, ToggleGroup, each with an `aria-label`. The app filters `data`. */
  filters?: React.ReactNode;
  /** Actions on the whole table (Export, New), at the end of the toolbar. */
  actions?: React.ReactNode;
  /** Adds a checkbox column. */
  selectable?: boolean;
  /** Actions on the selected rows. While any row is selected they take the place of `actions`. */
  selectionActions?: (ids: string[]) => React.ReactNode;
  /** Rows per page; 0 shows all. Default 10. */
  pageSize?: number;
  /** Names a row for its checkbox ("Select row: Acme AB"). Default: the value of the first column. */
  getRowLabel?: (row: Row) => string;
  /** Shown when nothing matches. Default: the provider's "No results." */
  emptyText?: string;
  /*
   * Each piece of state below can be left to the table (optionally with a default) or owned by the app: give the
   * value and its handler to control it, for example to keep it in the URL or to fetch from a server.
   */
  /** Current sort, or null for none. */
  sort?: TableSort | null;
  /** Starting sort, when the table keeps the sort itself. */
  defaultSort?: TableSort | null;
  /** Called with the new sort when a person presses a column header, or null when they turn sorting off. */
  onSortChange?: (sort: TableSort | null) => void;
  /** Text in the search box. */
  search?: string;
  /** Called with the text on every change in the search box. */
  onSearchChange?: (search: string) => void;
  /** Ids of the selected rows. Ids of rows no longer in `data` are not counted or reported; with `rowCount`, drop them yourself. */
  selectedIds?: string[];
  /** Called with the ids of all selected rows, on other pages too. */
  onSelectionChange?: (ids: string[]) => void;
  /** Current page, from 1. */
  page?: number;
  /** Called with the new page. A new sort or search asks for page 1. */
  onPageChange?: (page: number) => void;
  /**
   * Total number of rows on the server. Setting it switches the table to server data: `data` holds one page, and
   * the table no longer sorts, filters or pages by itself. It reports sort, search and page; the app fetches.
   */
  rowCount?: number;
}

const none: string[] = [];

/** Application data grid: sortable headers, search, row selection and paging. Always the "data" look. */
export function DataTable<Row>({
  columns, data, getRowId, getRowLabel, caption, searchPlaceholder, filters, actions, selectable, selectionActions, pageSize = 10, emptyText,
  sort: sortProp, defaultSort = null, onSortChange, search: searchProp, onSearchChange,
  selectedIds: selectedProp, onSelectionChange, page: pageProp, onPageChange, rowCount,
}: DataTableProps<Row>) {
  const t = useStrings();
  const [sort, setSort] = useControlled<TableSort | null>(sortProp, defaultSort, onSortChange);
  const [search, setSearch] = useControlled(searchProp, "", onSearchChange);
  const [selectedIds, setSelectedIds] = useControlled(selectedProp, none, onSelectionChange);
  const [page, setPage] = useControlled(pageProp, 1, onPageChange);
  const server = rowCount !== undefined;

  /* The table's state in TanStack's shapes, derived from ours. Its change handlers hand back a value or an updater. */
  const sorting: SortingState = sort ? [{ id: sort.key, desc: sort.direction === "descending" }] : [];
  const rowSelection: RowSelectionState = Object.fromEntries(selectedIds.map((id) => [id, true]));
  const pagination = { pageIndex: page - 1, pageSize: pageSize || Math.max(data.length, 1) };
  const next = <S,>(updater: S | ((old: S) => S), old: S): S => (typeof updater === "function" ? (updater as (old: S) => S)(old) : updater);

  const table = useReactTable({
    data, columns, getRowId,
    state: { sorting, globalFilter: search, rowSelection, pagination },
    onSortingChange: (u) => { const [first] = next(u, sorting); setSort(first ? { key: first.id, direction: first.desc ? "descending" : "ascending" } : null); if (page !== 1) setPage(1); },
    onGlobalFilterChange: (u) => setSearch(next(u, search)),
    onRowSelectionChange: (u) => { const sel = next(u, rowSelection); setSelectedIds(existing(Object.keys(sel).filter((id) => sel[id]))); },
    onPaginationChange: (u) => { const p = next(u, pagination).pageIndex + 1; if (p !== page) setPage(p); },
    enableRowSelection: !!selectable,
    /* Every column sorts ascending first; TanStack's default starts numbers descending, so columns disagreed. */
    sortDescFirst: false,
    getColumnCanGlobalFilter: () => true,
    globalFilterFn: (row, columnId, query) => {
      const shown = row.getAllCells().find((c) => c.column.id === columnId)?.column.columnDef.meta?.searchText?.(row.original);
      return String(shown ?? row.getValue(columnId) ?? "").toLowerCase().includes(String(query).trim().toLowerCase());
    },
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    ...(server
      ? { manualSorting: true, manualFiltering: true, manualPagination: true, rowCount }
      : { getSortedRowModel: getSortedRowModel(), getFilteredRowModel: getFilteredRowModel(), ...(pageSize ? { getPaginationRowModel: getPaginationRowModel() } : {}) }),
  });

  /* The page to show: the last one there is, when rows were removed or filtered away while on a later page. */
  const pageCount = pageSize ? table.getPageCount() : 1;
  const shownPage = Math.min(page, Math.max(pageCount, 1));
  if (shownPage !== page) table.setOptions((o) => ({ ...o, state: { ...o.state, pagination: { ...pagination, pageIndex: shownPage - 1 } } }));
  /* What is shown is where the person is: rows that come back don't take them to the later page again. No pages at all is
     data on its way, and the page waits for it. A page the app owns stays the app's. */
  React.useEffect(() => { if (pageProp === undefined && pageCount > 0 && shownPage !== page) setPage(shownPage); });

  /* Rows that were removed are not selected any more. With server data only one page is known, so there the app decides. */
  function existing(ids: string[]) { return server ? ids : ids.filter((id) => id in table.getCoreRowModel().rowsById); }

  const rows = table.getRowModel().rows;
  /* "2 of 40 selected" counts every row, not the ones a search leaves in view: a hidden row can still be selected. */
  const total = rowCount ?? data.length;
  const colCount = table.getVisibleLeafColumns().length + (selectable ? 1 : 0);

  const chosen = existing(selectedIds);
  const count = selectable && <span className={text.meta} aria-live="polite">{t.selectedOf(chosen.length, total)}</span>;
  const shownActions = (chosen.length > 0 && selectionActions?.(chosen)) || actions;

  return (
    <div className="adv:flex adv:w-full adv:min-w-0 adv:flex-col adv:gap-3">
      {searchPlaceholder || filters || shownActions ? (
        <Toolbar label={caption ?? t.tableTools} actions={(count || shownActions) && <>{count}{shownActions}</>}
          search={searchPlaceholder && (
            <Input icon="search" type="search" placeholder={searchPlaceholder} aria-label={searchPlaceholder}
              value={search} onChange={(e) => { setSearch(e.target.value); if (page !== 1) setPage(1); }} />
          )}>
          {filters}
        </Toolbar>
      ) : count}
      <TableRoot variant="data">
        {caption && <TableCaption>{caption}</TableCaption>}
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow header key={hg.id}>
              {selectable && (
                <TableHead control>
                  <Checkbox aria-label={t.selectAllRows} checked={table.getIsAllPageRowsSelected()}
                    indeterminate={table.getIsSomePageRowsSelected()} onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)} />
                </TableHead>
              )}
              {hg.headers.map((h) => {
                const dir = h.column.getIsSorted();
                const ariaDir = dir === "asc" ? "ascending" : dir === "desc" ? "descending" : undefined;
                const label = h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext());
                return (
                  <TableHead key={h.id} numeric={h.column.columnDef.meta?.numeric} actions={h.column.columnDef.meta?.actions} aria-sort={h.column.getCanSort() ? ariaDir ?? "none" : undefined}>
                    {h.column.getCanSort() ? <TableSortButton direction={ariaDir} onClick={() => h.column.toggleSorting()}>{label}</TableSortButton> : label}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.length ? rows.map((r) => (
            <TableRow key={r.id} selected={r.getIsSelected()}>
              {selectable && (
                <TableCell control>
                  <Checkbox aria-label={`${t.selectRow}: ${getRowLabel ? getRowLabel(r.original) : String(r.getVisibleCells()[0]?.getValue() ?? r.id)}`} checked={r.getIsSelected()} onCheckedChange={(v) => r.toggleSelected(!!v)} />
                </TableCell>
              )}
              {r.getVisibleCells().map((c) => (
                <TableCell key={c.id} numeric={c.column.columnDef.meta?.numeric} actions={c.column.columnDef.meta?.actions} label={typeof c.column.columnDef.header === "string" ? c.column.columnDef.header : c.column.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</TableCell>
              ))}
            </TableRow>
          )) : (
            <tr className={stackBlock}><td colSpan={colCount} className={cx("adv:pt-3", stackBlock)}><Empty icon="search_off" title={emptyText ?? t.noResults} /></td></tr>
          )}
        </TableBody>
      </TableRoot>
      {pageCount > 1 && (
        <Pagination page={shownPage} pageCount={pageCount} onPageChange={setPage} />
      )}
    </div>
  );
}
