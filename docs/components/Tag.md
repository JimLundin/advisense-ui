# Tag

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Small pill in Source Code Pro for topics and practices, as on the website's insight cards ("Compliance", "Risk management").

- **neutral** (default) for topics on white or black.
- **green** or **blue** only to echo the accent of the layout around it. One accent per composition, as in the guide.
- `onRemove` adds a remove button, for applied filters. The button's label is "Remove <tag>".
- For a tag that toggles a filter, use a [Toggle](Toggle.md).
- Text is sentence case, one to three words.
- A text longer than the place it is in is shortened to one line.

## Parts and props

<!-- parts: Tag -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Tag

Small pill for topics and practices ("Compliance", "Risk management").

| Prop | Type | |
| --- | --- | --- |
| `tone` | `"neutral" \| "green" \| "blue"` | neutral (default) for topics; green or blue to match the accent of the surrounding layout. |
| `onRemove` | `() => void` | Shows a remove button; called when it is pressed. |

Also takes its element's HTML attributes.

<!-- /parts -->
