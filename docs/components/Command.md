# Command

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

A search box over grouped actions. It is built on Base UI Autocomplete, with the first match always highlighted, so Enter runs it.

- **CommandDialog** is the ⌘K palette: Command in a dialog near the top of the screen. Bind the shortcut in the app and control `open`.
- Pass `groups` of `{ value, label, icon?, shortcut?, onSelect }`.

- The hint row shows "Esc to close" only in **CommandDialog**; a Command placed in the page has nothing to close.

- Focus is shown on the whole search row, not as a ring around the bare input.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
