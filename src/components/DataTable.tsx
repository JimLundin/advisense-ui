import * as React from "react";
import {
  useReactTable, getCoreRowModel, getSortedRowModel, getFilteredRowModel, getPaginationRowModel, flexRender,
  type ColumnDef, type SortingState, type RowSelectionState, type RowData,
} from "@tanstack/react-table";
import { cx, text } from "../recipes";
import { TableRoot, TableCaption, TableHeader, TableBody, TableRow, TableHead, TableCell, TableSortButton } from "./Table";
import { Checkbox, Input } from "./Form";
import { Pagination } from "./Navigation";
import { Empty } from "./Structure";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Right-aligned, tabular figures. */
    numeric?: boolean;
  }
}

export type { ColumnDef } from "@tanstack/react-table";

export interface DataTableProps<Row> {
  /** TanStack column definitions. Set `meta: { numeric: true }` for figures; `enableSorting: false` to lock a column. */
  columns: ColumnDef<Row, any>[];
  data: Row[];
  /** Stable row id (needed for selection). */
  getRowId?: (row: Row) => string;
  caption?: string;
  /** Shows a search box that filters every column. */
  searchPlaceholder?: string;
  /** Adds a checkbox column. */
  selectable?: boolean;
  onSelectionChange?: (ids: string[]) => void;
  /** Rows per page; 0 shows all. Default 10. */
  pageSize?: number;
  /** Shown when nothing matches. */
  emptyText?: string;
}

/** Application data grid: sortable headers, search, row selection and paging. Always the "data" look. */
export function DataTable<Row>({
  columns, data, getRowId, caption, searchPlaceholder, selectable, onSelectionChange, pageSize = 10, emptyText = "No results.",
}: DataTableProps<Row>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});

  const table = useReactTable({
    data, columns, getRowId,
    state: { sorting, globalFilter, rowSelection },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: !!selectable,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    ...(pageSize ? { getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageIndex: 0, pageSize } } } : {}),
  });

  React.useEffect(() => { onSelectionChange?.(Object.keys(rowSelection).filter((k) => rowSelection[k])); }, [rowSelection]);

  const rows = table.getRowModel().rows;
  const selectedCount = table.getFilteredSelectedRowModel().rows.length;
  const total = table.getFilteredRowModel().rows.length;
  const colCount = table.getVisibleLeafColumns().length + (selectable ? 1 : 0);

  return (
    <div className="adv:flex adv:flex-col adv:gap-3">
      {(searchPlaceholder || selectable) && (
        <div className="adv:flex adv:flex-wrap adv:items-center adv:justify-between adv:gap-3">
          {searchPlaceholder && (
            <div className="adv:w-full adv:max-w-80">
              <Input icon="search" type="search" placeholder={searchPlaceholder} aria-label={searchPlaceholder}
                value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} />
            </div>
          )}
          {selectable && <span className={text.meta} aria-live="polite">{selectedCount} of {total} selected</span>}
        </div>
      )}
      <TableRoot variant="data">
        {caption && <TableCaption>{caption}</TableCaption>}
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow header key={hg.id}>
              {selectable && (
                <TableHead control>
                  <Checkbox aria-label="Select all rows" checked={table.getIsAllPageRowsSelected()}
                    indeterminate={table.getIsSomePageRowsSelected()} onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)} />
                </TableHead>
              )}
              {hg.headers.map((h) => {
                const dir = h.column.getIsSorted();
                const ariaDir = dir === "asc" ? "ascending" : dir === "desc" ? "descending" : undefined;
                const label = h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext());
                return (
                  <TableHead key={h.id} numeric={h.column.columnDef.meta?.numeric} aria-sort={h.column.getCanSort() ? ariaDir ?? "none" : undefined}>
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
                  <Checkbox aria-label="Select row" checked={r.getIsSelected()} onCheckedChange={(v) => r.toggleSelected(!!v)} />
                </TableCell>
              )}
              {r.getVisibleCells().map((c) => (
                <TableCell key={c.id} numeric={c.column.columnDef.meta?.numeric} label={typeof c.column.columnDef.header === "string" ? c.column.columnDef.header : c.column.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</TableCell>
              ))}
            </TableRow>
          )) : (
            <tr><td colSpan={colCount} className="adv:pt-3"><Empty icon="search_off" title={emptyText} /></td></tr>
          )}
        </TableBody>
      </TableRoot>
      {pageSize > 0 && table.getPageCount() > 1 && (
        <Pagination page={table.getState().pagination.pageIndex + 1} pageCount={table.getPageCount()} onChange={(p) => table.setPageIndex(p - 1)} />
      )}
    </div>
  );
}
