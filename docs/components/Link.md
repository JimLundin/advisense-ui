# Link

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Text link in ink: underlined inside running text, or a mono call to action with a trailing arrow.

- **inline** (default): inside sentences. Underlined, with a thicker underline on hover.
- **arrow**: stands alone under a card, panel or section ("Read the report →", "All insights →").
- Link text says where it goes. Never "here" or "read more" on its own.
- For a button-shaped link, use Button with `href`.

## Parts and props

<!-- parts: Link -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Link

Text link in ink. With `href` it goes through the app router's link (AdvisenseProvider).

| Prop | Type | |
| --- | --- | --- |
| `variant` | `"inline" \| "arrow"` | "inline": underlined link in running text. "arrow": mono call to action with a trailing arrow ("Read the report →"). |

Also takes its element's HTML attributes.

<!-- /parts -->
