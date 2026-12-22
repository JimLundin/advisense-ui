# Toolbar

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Search, filters and actions on one line above a list or table.

```tsx
<Toolbar label="Filter documents"
  search={<Input icon="search" aria-label="Search documents" placeholder="Search documents" />}
  actions={<Button variant="ghost" icon="download">Export</Button>}>
  <Select>…owner…</Select>
  <Select>…risk…</Select>
</Toolbar>
```

- `search` takes the room that is left, up to 360px.
- Each child is a filter: Select, Combobox, DatePicker, ToggleGroup. It gets 160px, or more when its content needs it.
- `actions` sit at the end of the row.
- Under 576px of its own width the search takes a line of its own and the filters share lines two by two.
- Filters have no visible label here, so give each an `aria-label`.
- Above a [DataTable](DataTable.md), use the table's own `searchPlaceholder`, `filters` and `actions`: it draws this Toolbar.
- It is a labelled group, not an ARIA toolbar: Tab moves between the controls, as in a form.
