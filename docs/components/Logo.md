# Logo

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

The Advisense logo (wordmark and symbol) or the symbol alone, drawn from the master vector in the current text colour.

- Black on light grounds and white on dark grounds. Never in an accent or data colour, outlined or stretched.
- `variant="symbol"` is for favicons, app icons and tight spaces where the sender is already clear.
- Keep the clear space shown in the guide (p. 4). Primary placements are upper-left and lower-right.
- For print and files, use the master files in `docs/brand/logos/`.

## Parts and props

<!-- parts: Logo -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Logo

The Advisense logo, drawn from the master vector in the current text colour.
Put it in a text-black or text-white context only: never accent or data colours.

| Prop | Type | |
| --- | --- | --- |
| `variant` | `"full" \| "symbol"` | "full" = wordmark + symbol (default); "symbol" = the symbol alone. |
| `height` | `number` | Height in px. Default 24. |

<!-- /parts -->
