# Stat

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Key figure: a mono label, a large Playfair number and an optional change and description.

- The default has a black top rule. `accent` puts the single most important figure on light-green; use at most one per row.
- `delta` is shown in ink with an up or down arrow (`trend`). It is not coloured red or green, because whether a rise is good depends on the metric. Write the comparison into the text ("+12% vs Q2").
- A long value breaks between words. A single word or number that is still too wide gets smaller, so "1,284,500,000" is never split.

## Parts and props

<!-- parts: Stat -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Stat

Key figure: mono label, large Playfair number, optional change and description. A long value breaks between words and gets smaller before it breaks inside one.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What the figure counts. |
| `value` (required) | `string` | The figure, written out: "1,284", "SEK 4.2 m". |
| `delta` | `string` | Change against the previous period, e.g. "+12% vs Q2". Shown in ink: whether a rise is good depends on the metric, so it is not colour-coded. |
| `trend` | `"up" \| "down"` | Adds an up or down arrow. |
| `description` | `string` | One line under the figure: what it covers. |
| `accent` | `boolean` | Light-green block instead of the black top rule, for the one key figure. |

Also takes its element's HTML attributes.

<!-- /parts -->
