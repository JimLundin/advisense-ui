# Progress, Meter, Spinner and Skeleton

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

- **Progress**: task progress from 0 to 100. Pass `value={null}` for indeterminate.
- **Meter**: a measured amount in a range (coverage, utilisation). It looks like Progress but is announced as a meter.
- **Spinner**: work with no measurable progress.
- **Skeleton**: a placeholder in the shape of loading content (`line`, `block` or `circle`).
- **Kbd**: a key or shortcut in mono.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
- The track uses the `track` token, which is visible in both themes. With reduced motion the indeterminate bar pulses instead of sliding.
