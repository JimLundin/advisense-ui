# DataTable

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

An application data grid on TanStack Table: sortable headers, search, row selection and paging. It always uses the data look.

```tsx
<DataTable data={risks} getRowId={(r) => r.id} searchPlaceholder="Search risks" selectable pageSize={10}
  columns={[{ accessorKey: "title", header: "Risk" }, { accessorKey: "score", header: "Score", meta: { numeric: true } }]} />
```

- Columns are TanStack `ColumnDef`s. `meta: { numeric: true }` right-aligns figures, and `enableSorting: false` locks a column.
- It stacks into cards on narrow widths, like Table, and its pagination turns compact.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
