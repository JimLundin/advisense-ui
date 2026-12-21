# Empty

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

The empty state for lists, tables and search results with nothing to show: an icon, a Playfair title, one line and usually one action.

- DataTable uses it when a search matches nothing.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
