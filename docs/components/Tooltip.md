# Tooltip

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

A short mono hint on hover and keyboard focus. It is never the only place information lives.

- Wrap the app once in **TooltipProvider** so neighbouring tooltips open instantly.
- Pass the trigger element with `render={<Button …/>}`.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
