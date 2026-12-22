# Sheet

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

A panel that slides in from an edge: filters, details and navigation on phones. Swipe it toward its edge to dismiss.

- `side`: `right` (default), `left`, `bottom` (the mobile drawer, with a grab handle) or `top`.
- A press outside closes an open list or calendar first, then the sheet, as in Dialog. Dragging a Slider in a sheet moves the slider, not the sheet.
- NavBar opens its menu in one when its links stop fitting, and AppShell opens the whole navigation in one from "More". SideNav itself is a plain list.
- Blocks in the DialogBody are spaced by themselves, as in Dialog.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
