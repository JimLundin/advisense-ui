# Tooltip

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

A short mono hint on hover and keyboard focus. It is never the only place information lives.

- Wrap the app once in **TooltipProvider** so neighbouring tooltips open instantly.
- Pass the trigger element with `render={<Button …/>}`.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Tooltip TooltipTrigger TooltipContent TooltipProvider -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Tooltip

Root: holds a TooltipTrigger and a TooltipContent.

Also takes the props of Base UI's `Tooltip.Root`.

### TooltipTrigger

The element the tooltip describes. Pass `render={<Button …/>}`.

Also takes the props of Base UI's `Tooltip.Trigger`.

### TooltipContent

Black mono label. One short line, no interactive content.

| Prop | Type | |
| --- | --- | --- |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | Side of the trigger it opens on. It moves to another side when there is no room. |
| `align` | `"start" \| "center" \| "end"` | How it lines up with the trigger along that side. |
| `sideOffset` | `number` | Distance from the trigger in px. Default 8. |

Also takes the props of Base UI's `Tooltip.Popup`.

### TooltipProvider

Put once near the app root: tooltips then open instantly when moving between triggers.

Also takes the props of Base UI's `Tooltip.Provider`.

<!-- /parts -->
