# Card and Tile

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Teaser for an insight, article, event or service: image, eyebrow, Playfair title, tags, a two-line excerpt and a mono meta line.

- **article** (default): image above, no frame, as on the website's Insights page. The image zooms slightly on hover.
- **accent**: a light-green block with no image, for the one highlighted item in a row.
- With `href`, the whole card is clickable. The link sits on the title, so screen readers hear the title once. Tags are labels, not links, so a press on a tag opens the card too.
- Excerpts are cut at two lines. Write about 20 words.
- Dates in `meta` follow the guide: `2026 / 10 / 28`.

## Tile
A shortcut to a place or a tool: a large icon with a title and a short description ("Control tests · 4 due this week"). It is a content component, so it responds to **its own width**, not the screen: in a narrow slot (two across on a phone, a small Grid cell) the icon sits above the text; from 384px (`container-narrow`) up, in a list or a wide cell, it sits beside it. `accent` puts the one tile that needs attention on light-green.

```tsx
<Grid tile="sm" gap="sm">
  <Tile icon="fact_check" title="Control tests" description="4 due this week" href="/controls" accent />
  <Tile icon="description" title="Board report" description="Draft ready" href="/reports" />
</Grid>
```
- `headingLevel` (2, 3 or 4; default 3) sets the title's heading level so the page outline stays in order. The look does not change.
