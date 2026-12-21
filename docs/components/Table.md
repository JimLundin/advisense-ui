# Table

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Static tabular data with a mono upper-case header, in two looks only:

- **report** (default): the guide's report table. Light-green header, 50% body rows, and a black rule after the key column.
- **data**: a neutral grid for applications, with hairline rows and hover.

**Responsive:** a table responds to its own width. Under 36rem every row becomes a card of label and value pairs. Same markup, so it still works in a side panel on a large screen.

- For sorting, search, selection and paging built in, use **DataTable**. Both render through the same table parts (TableRoot, TableHead, TableCell and so on), so they cannot drift apart.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
