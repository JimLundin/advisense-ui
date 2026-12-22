# Footer

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Black site footer with the tagline in Playfair, the white logo lower-right (its other primary placement), mono links and the office list in capitals (`AARHUS / BERGEN / …`).

- It always uses the dark theme, whatever the page theme is.
- Pass the office cities as written; the component joins them with ` / `.

- Its padding follows its own width. `tagline` replaces the brand line; links go through the app's router.
- Its content lines up with Hero and Page: the same gutters and the same centred content width.

## Parts and props

<!-- parts: Footer -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Footer

Black site footer, with a hairline above it that shows on a black page: tagline, logo lower-right (its primary placement), links and the office list. Its padding
follows its own width, and its content lines up with a Page of the same width.

| Prop | Type | |
| --- | --- | --- |
| `links` (required) | `Array<{ label: string; href: string }>` | Links in the footer: privacy, cookies, contact. |
| `cities` | `string[]` | Office cities, joined as AARHUS / BERGEN / … |
| `tagline` | `string` | The line beside the logo. Default: the brand tagline from the provider. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
