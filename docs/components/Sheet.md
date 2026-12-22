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

## Parts and props

<!-- parts: Sheet SheetTrigger SheetContent SheetTitle SheetDescription SheetClose -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Sheet

Root of a sheet. Swipe toward its edge to dismiss. As with a Dialog, a press on the backdrop closes an open popup first.

| Prop | Type | |
| --- | --- | --- |
| `side` | `"right" \| "left" \| "bottom" \| "top"` | Edge the sheet slides from. Default "right"; "bottom" is the mobile drawer. |

Also takes the props of Base UI's `Drawer.Root`.

### SheetTrigger

Opens the sheet. Pass `render={<Button …/>}`.

Also takes the props of Base UI's `Drawer.Trigger`.

### SheetContent

The panel: full height at the side, or up to 85% of the screen at the top or bottom.

Also takes the props of Base UI's `Drawer.Popup`.

### SheetTitle

The sheet's title, and its accessible name. Every sheet needs one.

Also takes the props of Base UI's `Drawer.Title`.

### SheetDescription

One or two lines under the title.

Also takes the props of Base UI's `Drawer.Description`.

### SheetClose

Closes the sheet. Pass `render={<Button …/>}`.

Also takes the props of Base UI's `Drawer.Close`.

<!-- /parts -->
