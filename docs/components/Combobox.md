# Combobox

A text box that filters a list as you type: for long lists such as owners, entities and countries.

- Pass `items` to the root. ComboboxContent takes a render function for each item.
- `showClear` (default on) adds a clear button. The chevron opens the full list.
- `emptyText` replaces "No results." when nothing matches.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
