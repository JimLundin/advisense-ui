# Empty

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

The empty state for lists, tables and search results with nothing to show: an icon, a Playfair title, one line and usually one Button in `actions`.

- Where an agent can make what is missing, its button comes first ("Have them asked for") and doing it by hand is a quiet second one.
- DataTable uses it when a search matches nothing.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Empty -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Empty

Empty state for lists, tables and search results with nothing to show.

| Prop | Type | |
| --- | --- | --- |
| `icon` | `string` | Material Symbol name shown above the title. |
| `title` (required) | `string` | What is missing: "No findings yet". |
| `description` | `string` | Why it is empty, or how to fill it. |
| `actions` | `React.ReactNode` | Usually one Button. |
| `titleAs` | `"p" \| "h1" \| "h2"` | The title's element. "h1" when it is all there is on the page. Default "p". The look does not change. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
