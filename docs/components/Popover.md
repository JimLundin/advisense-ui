# Popover and HoverCard

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

**Popover** is an anchored, non-modal panel for short content: a small explanation, quick settings or a filter form. It opens on click.

**HoverCard** is a preview that opens on hover or focus: a person's card or a linked report. Never put actions only in a hover card.

- `side`, `align` and `sideOffset` set the placement. The panel flips and shifts to stay on screen, and scrolls when the screen is too short for it.
- One press closes one layer: with a list or a menu open inside the popover, a press outside or Escape closes that first.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Popover PopoverTrigger PopoverContent PopoverTitle PopoverDescription PopoverClose HoverCard HoverCardTrigger HoverCardContent -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Popover

Root. As with a Dialog, a press outside closes a list or calendar opened inside it first, and the popover next.

Also takes the props of Base UI's `Popover.Root`.

### PopoverTrigger

Opens the popover. Pass `render={<Button …/>}`.

Also takes the props of Base UI's `Popover.Trigger`.

### PopoverContent

Anchored panel for short, non-modal content: a filter form, a small explanation, quick settings.

| Prop | Type | |
| --- | --- | --- |
| `size` | `"md" \| "content"` | Width: "md" 288px (default), with space around the content. "content": as wide as what is in it, which brings its own space, such as a Calendar. |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | Side of the trigger it opens on. It moves to another side when there is no room. |
| `align` | `"start" \| "center" \| "end"` | How it lines up with the trigger along that side. |
| `sideOffset` | `number` | Distance from the trigger in px. Default 8. |

Also takes the props of Base UI's `Popover.Popup`.

### PopoverTitle

The panel's title, and its accessible name.

Also takes the props of Base UI's `Popover.Title`.

### PopoverDescription

Text under the title.

Also takes the props of Base UI's `Popover.Description`.

### PopoverClose

Closes the popover. Pass `render={<Button …/>}`.

Also takes the props of Base UI's `Popover.Close`.

### HoverCard

Root: holds a HoverCardTrigger and a HoverCardContent.

Also takes the props of Base UI's `PreviewCard.Root`.

### HoverCardTrigger

The link or name that shows the card on hover and keyboard focus.

Also takes the props of Base UI's `PreviewCard.Trigger`.

### HoverCardContent

Preview of a linked person, article or entity, shown on hover and focus.

| Prop | Type | |
| --- | --- | --- |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | Side of the trigger it opens on. It moves to another side when there is no room. |
| `align` | `"start" \| "center" \| "end"` | How it lines up with the trigger along that side. |
| `sideOffset` | `number` | Distance from the trigger in px. Default 8. |

Also takes the props of Base UI's `PreviewCard.Popup`.

<!-- /parts -->
