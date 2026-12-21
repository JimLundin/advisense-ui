# Page, Grid and Stack

**Layer:** frame. Adapts to the window. See [How components compose](../composition.md).

Layout parts that adapt by themselves, so apps never write a breakpoint or a margin.

**Page** is the content column of a view: gutters that grow with the screen (16px on phones, 24px from medium, 48px from large), vertical rhythm between its children, and the page header (eyebrow, h1 title, description, actions). The column stops at `content-max` (1280px) and centres on wide screens; `width="narrow"` (720px) is for forms and reading. On short screens (phones held sideways) the rhythm tightens and the title shrinks.

```tsx
<Page eyebrow="Nordic Bank · Q4 2026" title="Overview" actions={<Button variant="secondary">Export</Button>}>
  <Grid tile="sm">{stats}</Grid>
  <Grid tile="lg">{charts}</Grid>
</Page>
```

**Grid** places tiles in as many columns as fit at the tile's smallest width, and one column when even one doesn't fit. No breakpoints, so it adapts the same way in a full page, a pane or a dialog.

- `tile`: `sm` 160px (key figures: two across on a phone, four on a laptop), `md` 280px (cards, default), `lg` 360px (charts, panels).
- `gap`: `md` 24px (default) or `sm` 16px.

**Stack** spaces blocks evenly: `direction="column"` (default) or `"row"` (lines items up and wraps), `gap` `xs` 8px, `sm` 16px, `md` 24px.

**Hero** uses the same gutters as Page, so its panel lines up with the page column at every size.
