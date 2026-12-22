# ScrollArea and Separator

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

- **ScrollArea**: content in a fixed height that scrolls inside its place, with the library's scrollbar. Page, SplitView, Dialog and menus scroll by themselves and don't need one.
- **Separator**: a line between two groups in a menu, a toolbar or a row, announced as a separator. Between blocks of text use Rule (see [Heading](Heading.md)); most parts already draw the lines they need.

## Parts and props

<!-- parts: ScrollArea Separator -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### ScrollArea

Scroll container with a thin ink scrollbar that appears on hover and while scrolling.

| Prop | Type | |
| --- | --- | --- |
| `maxHeight` | `number` | Max height of the scrolling box, e.g. 320 (px). Without it the area fills its parent. |

Also takes the props of Base UI's `ScrollArea.Root`.

### Separator

Hairline rule between groups of content. Vertical in toolbars.

Also takes the props of Base UI's `Separator`.

<!-- /parts -->
