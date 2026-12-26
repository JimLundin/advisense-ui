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
- One picker above a page (whose figures, which period) is a Toolbar with one filter. It can stand in the `actions` of a Page or a Section, where it is as wide as what is in it. Outside a Toolbar a Select fills the width it is given, as in a form.
- `actions` sit at the end of the row.
- Under 576px of its own width the search takes a line of its own and the filters share lines two by two.
- Filters have no visible label here, so give each an `aria-label`.
- Above a [DataTable](DataTable.md), use the table's own `searchPlaceholder`, `filters` and `actions`: it draws this Toolbar.
- It is a labelled group, not an ARIA toolbar: Tab moves between the controls, as in a form.

## Parts and props

<!-- parts: Toolbar -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Toolbar

Search, filters and actions on one line above a list or table. Form controls fill the width they are given, which
suits a form; here each gets a place of its own, so they share a line and wrap in pairs when the toolbar is narrow.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What the controls are for ("Filter documents"). Read by screen readers. |
| `search` | `React.ReactNode` | The search field: it takes the room that is left, and a line of its own in a narrow place. |
| `actions` | `React.ReactNode` | Actions on the whole collection (Export, New), at the end of the row. |
| `children` | `React.ReactNode` | The filters: Select, Combobox, DatePicker, ToggleGroup. Give each its own `aria-label`. |

Also takes its element's HTML attributes.

<!-- /parts -->
