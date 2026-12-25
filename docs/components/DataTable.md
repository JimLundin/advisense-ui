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

## While rows load
Set `loading` for as long as the rows are on their way.

```tsx
<DataTable data={rows ?? []} loading={isFetching} rowCount={total} columns={columns} page={page} onPageChange={setPage} />
```

- **No rows yet:** a page of grey placeholders under the real header, so the table has its size from the start and "No results." does not flash by.
- **Rows from before** (a new page, sort or search): keep them in `data` until the new ones are there. They fade under a moving line, and the page does not jump.
- Screen readers hear "Loading" once, and the table is marked busy.
- Everything stays usable meanwhile, so a person can go on typing in the search box.

## Columns
- Columns are TanStack `ColumnDef`s (`DataTableColumn<Row>`). `meta: { numeric: true }` right-aligns figures, and `enableSorting: false` locks a column.
- Columns can be written straight in the component or kept outside it: an open menu, a dialog or the text being typed in a cell stays as it is when the app renders again.
- It stacks into cards on narrow widths, like Table, and its pagination turns compact.

## Totals
Give a column a `total` and the table has a total row under its rows:

```tsx
{ accessorKey: "amount", header: "Amount", cell: (c) => money(c.getValue()),
  meta: { numeric: true, total: (rows) => money(sum(rows.map((r) => r.amount))) } }
```

- **The app does the sum.** Only it knows about currencies, rounding, and that a percentage is not added up. The function gets the rows, and returns what stands there. A finished value works too.
- **The rows are all that match the search, on every page,** in the order of `data` or of the sort. When they are not just the ones in view, the row says how many: "Total of 40 rows". `filters` are the app's, so the table only knows the `data` it is given.
- **Selecting rows does not change it.** For the sum of a selection, put a Text in `selectionActions`.
- **With `rowCount`** the table has one page and can't add up the rest. Give the finished total from the server. A function is not called, and its column has no total, because a wrong one is worse than none.
- **Its name** stands in the column with `stacked: "title"`, or else the first. A `total` on that column takes the place of the word: `total: "Net result"`.
- **On a phone** the totals stand under the name, each with its label: also those of `hidden` columns. One alone stands beside the name if the column is `trailing`.
- While the first rows load, placeholders hold its place. When nothing matches, it is not there. On paper it stands once, after the last row.
- A total in every group of rows, and more than one total row, are not built in.

## Rows on a phone
Without a word from the app, a narrow table shows every column of a row as a label and a value. For records that people look through, say what each column is there, and a row becomes as short as in a List:

```tsx
<DataTable data={cases} getRowId={(c) => c.id} getRowHref={(c) => `/cases/${c.id}`} columns={[
  { accessorKey: "title", header: "Case", meta: { stacked: "title" } },
  { accessorKey: "client", header: "Client", meta: { stacked: "description" } },
  { accessorKey: "due", header: "Due", meta: { stacked: "description" } },
  { accessorKey: "state", header: "State", meta: { stacked: "trailing" }, cell: … },
  { accessorKey: "hours", header: "Hours", meta: { numeric: true, stacked: "hidden" } },
]} />
```

- One `title`, one `trailing` value beside it, and two or three `description` columns, which share the quiet line under them.
- `hidden` is for what the record's own page shows. Give the row an address then, or it can't be read on a phone at all.
- A column that says nothing follows under them as label and value, wherever it stands in `columns`.
- `getRowHref` makes the title a link to the row's page. On a phone the whole row is the target; its checkbox and its menu stay targets of their own. A `cell` in that column draws text only, no link or button.

## Search, sorting and row names
- The search box matches each column's value. When a cell shows something else (a level `high` shown as "High risk"), give the column `meta: { searchText: (row) => "High risk" }` so people can search for what they see.
- Every column sorts ascending on the first press, numbers included.
- Each row's checkbox is named after its row: "Select row: Acme AB". The name is the first column's value; pass `getRowLabel={(row) => row.name}` for another.
- A new sort or search starts from the first page. With an app-owned page, `onPageChange(1)` follows `onSortChange`.
- When rows are removed while someone is on a later page, the table shows the last page there is. It reports that page with `onPageChange`. A page the app owns stays as the app set it.
- The header checkbox selects the rows of the current page; the count in the toolbar ("2 of 40 selected") is of all rows, also while a search hides some of them.

- Stacked (narrower than 576px), the checkboxes sit in one column at the right: "select all" beside the sort row, each row's own at the top of its card.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Row actions

Mark the column with `meta: { actions: true }` (on Table: `actions: true`). It is right-aligned, its header is read by screen readers but not shown, and in the stacked layout it ends the card. Give the header a word all the same: "Actions". A cell may hold several elements; they stay together when the table stacks.

## Parts and props

<!-- parts: DataTable -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### DataTable

Application data grid: sortable headers, search, row selection and paging. Always the "data" look.

| Prop | Type | |
| --- | --- | --- |
| `columns` (required) | `DataTableColumn<Row>[]` | Column definitions. Set `meta: { numeric: true }` for figures (right-aligned, tabular); `enableSorting: false` to lock a column. |
| `data` (required) | `Row[]` | The rows. With `rowCount` set, only the rows of the current page. |
| `getRowId` | `(row: Row) => string` | Stable row id (needed for selection). |
| `caption` | `string` | Caption, read by screen readers and shown above the table. |
| `searchPlaceholder` | `string` | Shows a search box that filters every column. |
| `filters` | `React.ReactNode` | Filters beside the search box: Select, Combobox, DatePicker, ToggleGroup, each with an `aria-label`. The app filters `data`. |
| `actions` | `React.ReactNode` | Actions on the whole table (Export, New), at the end of the toolbar. |
| `selectable` | `boolean` | Adds a checkbox column. |
| `selectionActions` | `(ids: string[]) => React.ReactNode` | Actions on the selected rows. While any row is selected they take the place of `actions`. |
| `pageSize` | `number` | Rows per page; 0 shows all. Default 10. |
| `getRowLabel` | `(row: Row) => string` | Names a row for its checkbox ("Select row: Acme AB"). Default: the value of the first column. |
| `getRowHref` | `(row: Row) => string \| undefined` | Address of a row's own page. The title of the row is then a link to it: the column with `stacked: "title"`, or else the first. |
| `loading` | `boolean` | Rows are on their way. With no rows yet, grey placeholders stand in their place; with rows from before (another page, sort or search), those stay, faded, under a moving line, until `data` changes. |
| `emptyText` | `string` | Shown when nothing matches. Default: the provider's "No results." |
| `sort` | `TableSort \| null` | Current sort, or null for none. |
| `defaultSort` | `TableSort \| null` | Starting sort, when the table keeps the sort itself. |
| `onSortChange` | `(sort: TableSort \| null) => void` | Called with the new sort when a person presses a column header, or null when they turn sorting off. |
| `search` | `string` | Text in the search box. |
| `onSearchChange` | `(search: string) => void` | Called with the text on every change in the search box. |
| `selectedIds` | `string[]` | Ids of the selected rows. Ids of rows no longer in `data` are not counted or reported; with `rowCount`, drop them yourself. |
| `onSelectionChange` | `(ids: string[]) => void` | Called with the ids of all selected rows, on other pages too. |
| `page` | `number` | Current page, from 1. |
| `onPageChange` | `(page: number) => void` | Called with the new page. A new sort or search asks for page 1. |
| `rowCount` | `number` | Total number of rows on the server. Setting it switches the table to server data: `data` holds one page, and the table no longer sorts, filters or pages by itself. It reports sort, search and page; the app fetches. |

Also takes `id` and `data-` attributes.

### Type TableSort

The sorted column and its direction.

| Prop | Type | |
| --- | --- | --- |
| `key` (required) | `string` | The column's `key`; in a DataTable, its `id` or `accessorKey`. |
| `direction` (required) | `"ascending" \| "descending"` | Which way it is sorted. |

<!-- /parts -->
