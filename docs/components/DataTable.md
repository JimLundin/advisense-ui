# DataTable

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

An application data grid on TanStack Table: sortable headers, search, row selection and paging. It always uses the data look.

```tsx
<DataTable data={risks} getRowId={(r) => r.id} searchPlaceholder="Search risks" selectable pageSize={10}
  columns={[{ accessorKey: "title", header: "Risk" }, { accessorKey: "score", header: "Score", meta: { numeric: true } }]} />
```

## Search, filters and actions
One [Toolbar](Toolbar.md) sits above the table, with whatever you pass:

```tsx
<DataTable data={shown} columns={columns} getRowId={(d) => d.id} caption="Documents" searchPlaceholder="Search documents" selectable
  filters={<><Select>…owner…</Select><Select>…risk…</Select></>}
  actions={<Button variant="ghost" icon="download">Export</Button>}
  selectionActions={(ids) => <Button variant="secondary" onClick={() => archive(ids)}>Archive</Button>} />
```

- `filters` are Select, Combobox, DatePicker or ToggleGroup, each with an `aria-label`. The app filters `data`.
- `actions` act on the whole table. While rows are selected, `selectionActions` take their place and get the ids of the selected rows.
- Rows that are no longer in `data` do not count as selected, so a deleted row is not passed to the next action. With `rowCount` (server data) the table can't know what exists on other pages, so the app removes those ids from `selectedIds`.

## State: the table's or the app's
Sort, search, selection and page each work two ways. Left alone, the table keeps them (`defaultSort` sets a starting sort). Given a value and a handler, the app owns them, for example to keep them in the URL.

| State | Value | Handler |
| --- | --- | --- |
| Sort | `sort` (`{ key, direction }` or `null`) | `onSortChange` |
| Search text | `search` | `onSearchChange` |
| Selected rows | `selectedIds` | `onSelectionChange` |
| Page (from 1) | `page` | `onPageChange` |

Handlers are called when the person changes something, never on first render.

## Server data
Set `rowCount` to the total number of rows on the server. `data` then holds one page, and the table stops sorting, filtering and paging by itself: it reports sort, search and page through the handlers and the app fetches.

```tsx
<DataTable data={pageOfRisks} rowCount={total} pageSize={20} columns={columns}
  page={page} onPageChange={setPage} sort={sort} onSortChange={setSort} search={q} onSearchChange={setQ} />
```

- Columns are TanStack `ColumnDef`s (`DataTableColumn<Row>`). `meta: { numeric: true }` right-aligns figures, and `enableSorting: false` locks a column.
- It stacks into cards on narrow widths, like Table, and its pagination turns compact.

## Search, sorting and row names
- The search box matches each column's value. When a cell shows something else (a level `high` shown as "High risk"), give the column `meta: { searchText: (row) => "High risk" }` so people can search for what they see.
- Every column sorts ascending on the first press, numbers included.
- Each row's checkbox is named after its row: "Select row: Acme AB". The name is the first column's value; pass `getRowLabel={(row) => row.name}` for another.
- A new sort or search starts from the first page. With an app-owned page, `onPageChange(1)` follows `onSortChange`.
- When rows are removed while someone is on a later page, the table shows the last page there is. It does not call `onPageChange`, because nobody changed the page.
- The header checkbox selects the rows of the current page; the count in the toolbar ("2 of 40 selected") is of all rows, also while a search hides some of them.

- Stacked (narrower than 576px), the checkboxes sit in one column at the right: "select all" beside the sort row, each row's own at the top of its card.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Row actions

Mark the column with `meta: { actions: true }` (on Table: `actions: true`). It is right-aligned, its header is read by screen readers but not shown, and in the stacked layout it ends the card. Give the header a word all the same: "Actions". A cell may hold several elements; they stay together when the table stacks.
