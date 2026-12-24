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

## Parts and props

<!-- parts: Progress Meter Spinner Writing Skeleton Kbd -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Progress

Task progress (0–100), written in the provider's `locale`. Pass `value={null}` for indeterminate.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What is in progress, shown above the bar. |
| `showValue` | `boolean` | Shows the formatted value on the right of the label. |

Also takes the props of Base UI's `Progress.Root`.

### Meter

A measured amount within a range (scores, utilisation). Looks like Progress; announced as a meter. The value is written in the provider's `locale`.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What is measured, shown above the bar. |
| `showValue` | `boolean` | Shows the value at the right. |

Also takes the props of Base UI's `Meter.Root`.

### Spinner

Busy indicator for work that has no measurable progress.

| Prop | Type | |
| --- | --- | --- |
| `label` | `string` | Accessible name. Default: the provider's "Loading". |
| `size` | `16 \| 20 \| 24` | Size in px. Default 20. |

Also takes `id` and `data-` attributes.

### Writing

Three dots that light up one after the other: a text is still being written. Entry and Message show it with `busy`.

Also takes `id` and `data-` attributes.

### Skeleton

Loading placeholder in the shape of the content it stands for.

| Prop | Type | |
| --- | --- | --- |
| `shape` | `"line" \| "block" \| "circle"` | The outline of what is loading. Default "line". |
| `width` | `number \| string` | Width, as a number of px or a CSS length. A line or block fills its place without it. |

Also takes `id` and `data-` attributes.

### Kbd

A key or shortcut, set in mono on a hairline box.

Also takes `id` and `data-` attributes.

<!-- /parts -->
