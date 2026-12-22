# Table

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Static tabular data with a mono upper-case header, in two looks only:

- **report** (default): the guide's report table. Light-green header, rows that alternate the 50% and the full green, a bold key column and a black rule after it. The colours are the guide's own in both themes.
- **data**: a neutral grid for applications, with hairline rows and hover.

A value of up to 16 characters (an id, a date, a rating, a name) and every `numeric` value stays on one line, whatever draws it; longer columns wrap. A table wider than its place scrolls sideways and fades at the edge that has more columns behind it.

**Responsive:** a table responds to its own width. Under 36rem every row becomes a card of label and value pairs, with a single icon button from an `actions` column in its top corner. Same markup, so it still works in a side panel on a large screen.

- For sorting, search, selection and paging built in, use **DataTable**. Both render through the same table parts (TableRoot, TableHead, TableCell and so on), so they cannot drift apart.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
