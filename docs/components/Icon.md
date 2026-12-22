# Icon

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A Google Material Symbols icon (Outlined, weight 300), the only icon family the guide allows.

- Icons take the current text colour, so they are black or white depending on the ground. Never an accent or data colour.
- Sizes are 16, 20 (default) and 24px. Keep one size per context.
- Use icons only where they add clarity: navigation, scanning and actions. Decorative icons are hidden from screen readers; pass `label` when the icon carries meaning on its own.
- `name` is the symbol's ligature name, from fonts.google.com/icons.

## Parts and props

<!-- parts: Icon -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Icon

A Google Material Symbols icon (Outlined, weight 300), in the current text colour: black or white only.

| Prop | Type | |
| --- | --- | --- |
| `name` (required) | `string` | Material Symbols name, e.g. "search", "arrow_forward". |
| `size` | `16 \| 20 \| 24` | Pixel size: 16, 20 (default) or 24. |
| `label` | `string` | Accessible label. Omit for decorative icons (hidden from screen readers). |

Also takes its element's HTML attributes.

<!-- /parts -->
