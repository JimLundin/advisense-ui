# Popover and HoverCard

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

**Popover** is an anchored, non-modal panel for short content: a small explanation, quick settings or a filter form. It opens on click.

**HoverCard** is a preview that opens on hover or focus: a person's card or a linked report. Never put actions only in a hover card.

- `side`, `align` and `sideOffset` set the placement. The panel flips and shifts to stay on screen, and scrolls when the screen is too short for it.
- One press closes one layer: with a list or a menu open inside the popover, a press outside or Escape closes that first.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
