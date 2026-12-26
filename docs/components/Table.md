# Table

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Static tabular data with a mono upper-case header, in two looks only:

- **report** (default): the guide's report table. Light-green header, rows that alternate the 50% and the full green, a bold key column and a black rule after it. The colours are the guide's own in both themes.
- **data**: a neutral grid for applications, with hairline rows and hover.

A value of up to 16 characters (an id, a date, a rating, a name) and every `numeric` value stays on one line, whatever draws it; longer columns wrap. So a column has no width to set: it follows from what is in it. A table wider than its place scrolls sideways and fades at the edge that has more columns behind it.

**Responsive:** a table responds to its own width. Under 36rem every row becomes a card of label and value pairs, with a single icon button from an `actions` column in its top corner. Same markup, so it still works in a side panel on a large screen.

- A column's `key` is a field of the row; TypeScript catches a misspelt one. A column with `render` can have any key. Rows can be typed with an `interface` or a `type`.
- With `sort` and `onSortChange` the column headers ask for sorting and the app sorts `data`. A press gives ascending, then descending, then `null` for none, as in DataTable.
- `getRowHref` makes the title of a row a link to its page, and `stacked` on a column gives short rows on a phone. Both work as in [DataTable](DataTable.md#rows-on-a-phone).
- `total` on a column gives the table a total row, the last one, on the ground of the header. It works as in [DataTable](DataTable.md#totals).
- For sorting, search, selection and paging built in, use **DataTable**. The props the two share have the same names (`data`, `getRowId`, `getRowHref`, `sort`, `onSortChange`, `selectedIds`), so only the columns change when a Table grows into a DataTable. Both render through the same table parts (TableRoot, TableHead, TableCell and so on), so they cannot drift apart.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Table TableRoot TableCaption TableHeader TableBody TableFooter TableRow TableHead TableCell TableSortButton -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Table

Tabular data with a mono upper-case header. For sorting, filtering and paging built in, use DataTable.

| Prop | Type | |
| --- | --- | --- |
| `columns` (required) | `TableColumn<Row>[]` | The columns, from left to right. |
| `data` (required) | `Row[]` | The rows, in the order they are shown. |
| `getRowId` (required) | `(row: Row) => string` | Stable row id. |
| `caption` | `string` | Caption, read by screen readers and shown above the table. |
| `sort` | `TableSort \| null` | Current sort, or null for none. The app sorts `data`; for sorting built in, use DataTable. |
| `onSortChange` | `(sort: TableSort \| null) => void` | Called with the sort a press on a header asks for: ascending, then descending, then none. |
| `getRowHref` | `(row: Row) => string \| undefined` | Address of a row's own page. The title of the row is then a link to it: the column with `stacked: "title"`, or else the first. |
| `selectedIds` | `string[]` | Data variant: highlights these rows. |
| `variant` | `"data" \| "report"` | "report" (default): the guide's report table. light-green header, 50% body rows, a black rule after the key column. "data": neutral grid for applications. Hairline rows, hover, selectable. |

Also takes its element's HTML attributes.

### TableRoot

The table element in a horizontal scroller. A table wider than its place scrolls sideways, and fades at the edge that has more columns behind it.

| Prop | Type | |
| --- | --- | --- |
| `variant` | `"data" \| "report"` | "report" (default): the guide's report table. light-green header, 50% body rows, a black rule after the key column. "data": neutral grid for applications. Hairline rows, hover, selectable. |

Also takes its element's HTML attributes.

### TableCaption

Caption above the table, also read by screen readers.

Also takes `id` and `data-` attributes.

### TableHeader

The header part: holds one TableRow with `header`.

Also takes `id` and `data-` attributes.

### TableBody

The body part: holds the rows.

| Prop | Type | |
| --- | --- | --- |
| `faded` | `boolean` | The rows are faded while new ones that replace them are on their way. DataTable does this by itself. |

Also takes `id` and `data-` attributes.

### TableFooter

The foot of the table, after its TableBody: holds one TableRow with the totals. On paper it stands once, after the last row,
and not at the foot of every page, where it would read as the sum of that page.

| Prop | Type | |
| --- | --- | --- |
| `faded` | `boolean` | The rows are faded while new ones that replace them are on their way. DataTable does this by itself. |

Also takes `id` and `data-` attributes.

### TableRow

One row. In a narrow table it becomes a card.

| Prop | Type | |
| --- | --- | --- |
| `selected` | `boolean` | Data variant: highlighted in light-green-50. |
| `header` | `boolean` | Header rows take no row styling. |

Also takes its element's HTML attributes.

### TableHead

A column's header cell.

| Prop | Type | |
| --- | --- | --- |
| `numeric` | `boolean` | Right-aligned, tabular figures. |
| `keyColumn` | `boolean` | The key (first) column: report tables draw a black rule after it. |
| `control` | `boolean` | Narrow cell holding a control (row checkbox). |
| `actions` | `boolean` | Column of row actions (a menu button, a link): right-aligned; its header is read by screen readers but not shown. |
| `stacked` | `"hidden" \| "title" \| "description" \| "trailing"` | What the column is when the table stacks in a narrow place: the row's `title`, a part of the quiet `description` line, the `trailing` value at the end of the title's line, or `hidden`. Columns without it follow as label and value. |

Also takes its element's HTML attributes.

### TableCell

One cell of the body.

| Prop | Type | |
| --- | --- | --- |
| `numeric` | `boolean` | Right-aligned, tabular figures. |
| `keyColumn` | `boolean` | The key (first) column: report tables draw a black rule after it. |
| `control` | `boolean` | Narrow cell holding a control (row checkbox). |
| `actions` | `boolean` | Column of row actions (a menu button, a link): right-aligned; its header is read by screen readers but not shown. |
| `stacked` | `"hidden" \| "title" \| "description" \| "trailing"` | What the column is when the table stacks in a narrow place: the row's `title`, a part of the quiet `description` line, the `trailing` value at the end of the title's line, or `hidden`. Columns without it follow as label and value. |
| `label` | `string` | Column name, shown beside the value when the table stacks on narrow screens. |
| `href` | `string` | Makes the content a link to the row's own page. When the table stacks, the whole row is its target. |

Also takes its element's HTML attributes.

### TableSortButton

Header button that cycles sorting; the icon shows the current direction. Put inside TableHead (with aria-sort).

| Prop | Type | |
| --- | --- | --- |
| `direction` (required) | `SortDirection` | How the column is sorted now; undefined when it is not. |
| `onClick` (required) | `() => void` | Called on a press. The app decides the next direction. |

Also takes `id` and `data-` attributes.

### Type TableColumn

A column of a Table: a field of the row, or anything the column draws itself with `render`.

| Prop | Type | |
| --- | --- | --- |
| `key` (required) | `keyof Row & string \| string` | Field of the row this column shows, and its id in `sort`. With `render`, any name that no other column has. |
| `render` | `(row: Row) => React.ReactNode` | Cell content. Defaults to row[key]. |
| `header` (required) | `string` | Name of the column. |
| `numeric` | `boolean` | Right-aligned, tabular figures. |
| `sortable` | `boolean` | The header is a button that asks for sorting. |
| `actions` | `boolean` | Column of row actions: right-aligned, its header hidden from view. |
| `stacked` | `"hidden" \| "title" \| "description" \| "trailing"` | What the column is when the table stacks in a narrow place, for rows as short as in a List. |
| `total` | `TableTotal<Row>` | The column's total, in a row under the others: `(rows) => money(sum(rows))`. With one in any column the table has a total row. In the column that names the rows, it is the name of that row in place of "Total". |

### Type TableSort

The sorted column and its direction.

| Prop | Type | |
| --- | --- | --- |
| `key` (required) | `string` | The column's `key`; in a DataTable, its `id` or `accessorKey`. |
| `direction` (required) | `"ascending" \| "descending"` | Which way it is sorted. |

<!-- /parts -->
