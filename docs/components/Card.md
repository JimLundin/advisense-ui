# Card and Tile

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Teaser for an insight, article, event or service: image, eyebrow, Playfair title, tags, a two-line description and a mono meta line.

- By default it has the image above and no frame, as on the website's Insights page. The image zooms slightly on hover.
- `accent` makes it a light-green block with no image, for the one highlighted item in a row.
- With `href`, the whole card is clickable. The link sits on the title, so screen readers hear the title once. Tags are labels, not links, so a press on a tag opens the card too.
- Descriptions are cut at two lines. Write about 20 words.
- Dates in `meta` follow the guide: `2026 / 10 / 28`.

- `titleAs` ("h2", "h3" or "h4"; default "h3") sets the title's heading element so the page outline stays in order. The look does not change.

## Tile
A shortcut to a place or a tool: a large icon with a title and a short description ("Control tests · 4 due this week"). It is a content component, so it responds to **its own width**, not the screen: in a narrow slot (two across on a phone, a small Grid cell) the icon sits above the text; from 384px (`container-narrow`) up, in a list or a wide cell, it sits beside it. `accent` puts the one tile that needs attention on light-green.

```tsx
<Grid tile="sm" gap="sm">
  <Tile icon="fact_check" title="Control tests" description="4 due this week" href="/controls" accent />
  <Tile icon="description" title="Board report" description="Draft ready" href="/reports" />
</Grid>
```

## Parts and props

<!-- parts: Card Tile -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Card

Insight or article teaser: image, eyebrow, Playfair title, tags and a two-line description.

| Prop | Type | |
| --- | --- | --- |
| `accent` | `boolean` | Light-green block without an image, for the one highlighted item in a row. |
| `href` | `string` | Link target; the whole card becomes the link. |
| `image` | `string` | URL of the photo above the text. |
| `imageAlt` | `string` | What the photo shows. Leave it out for a photo that only decorates. |
| `eyebrow` | `string` | Kind of content above the title: "Article", "Report". |
| `title` (required) | `string` | Title of the article or report. |
| `titleAs` | `"h2" \| "h3" \| "h4"` | The title's heading element, so the page outline stays in order: "h2" directly under the page title, "h3" (default) inside a titled section. The look does not change. |
| `description` | `string` | What it is about. Cut off after two lines. |
| `tags` | `string[]` | Topics, shown as Tags. They are labels, not links. |
| `meta` | `string` | Mono line at the bottom: date, author or reading time. |

Also takes its element's HTML attributes.

### Tile

A shortcut to a place or a tool: a large icon with a title. It responds to its own width, not the screen: in a
narrow slot (two across on a phone, a small grid cell) the icon sits above the text; from container-narrow
(384px) up, in a list or a wide cell, it sits beside it.

| Prop | Type | |
| --- | --- | --- |
| `icon` (required) | `string` | Material Symbols name: the large icon that identifies the tile. |
| `title` (required) | `string` | Name of the place or tool. |
| `description` | `string` | One or two short lines: a count, a status, what is inside. |
| `href` | `string` | Makes the tile a link. |
| `onClick` | `(event: React.MouseEvent<HTMLElement>) => void` | Called on a press. |
| `accent` | `boolean` | Light-green ground, for the one tile that needs attention. |

Also takes its element's HTML attributes.

<!-- /parts -->
