# Page, Grid, Stack and Columns

**Layer:** content. Page and Hero are slots: they adapt to the width they are given, not the window. See [How components compose](../composition.md).

Layout parts that adapt by themselves, so apps never write a breakpoint or a margin.

**Page** is the content column of a view: gutters that grow with the width the Page is given (16px, 24px from 600px, 48px from 1200px), vertical rhythm between its children, and the page header (breadcrumb, eyebrow, h1 title, description, actions). The column stops at `content-max` (1280px) and centres on wide screens; `width="narrow"` (720px) is for forms and reading. `spacing="reading"` puts more air between the parts, for website and editorial pages. `titleAs="h2"` is for a Page in a SplitView pane when the screen already has an h1. On short screens (phones held sideways) the rhythm tightens and the title shrinks.

```tsx
<Page eyebrow="Nordic Bank · Q4 2026" title="Overview" actions={<Button variant="secondary">Export</Button>}>
  <Grid tile="sm">{stats}</Grid>
  <Grid tile="lg">{charts}</Grid>
</Page>
```

- `position="center"` puts a page that holds one short thing in the middle of the screen, in a narrow column: sign-in, a wait, a dead end. A page that grows longer than the screen starts at the top as usual.
- `breadcrumb` is the path to the page, above the title: `breadcrumb={[{ label: "Clients", href: "/clients" }, { label: "Nordic Bank AB" }]}`. Use it or an eyebrow, not both.

**Grid** places tiles in as many columns as fit at the tile's smallest width, and one column when even one doesn't fit. No breakpoints, so it adapts the same way in a full page, a pane or a dialog.

- `tile`: `sm` 148px (key figures: two across on a phone, three or four on an upright tablet, up to six on a wide page. Up to six of them never leave a hole at the end of a row, so an app sets no number of columns), `md` 280px (cards, default), `lg` 360px (charts, panels).
- `gap`: `md` 24px (default) or `sm` 16px.

**Stack** spaces blocks evenly: `direction="column"` (default) or `"row"` (lines items up and wraps), `gap` `none`, `xs` 8px, `sm` 16px, `md` 24px (default). Small parts (a Button, a Tag, a Spinner, a checkbox) keep their own width in a column. In a row, parts that fill their place (Section, Toolbar, Grid, Table, Progress) take a line of their own; for boxes side by side use Grid or Columns.

**Columns** puts a 320px side column beside the main content, for a record page: the work on the left, facts and people on the right. When it is narrower than 840px itself, the side column moves below. Both columns space their content as a Page does.

```tsx
<Page title="Nordic Bank AB">
  <Columns side={<Section title="Details">…</Section>}>
    <Section surface="none" title="Documents">…</Section>
    <Section title="Exposure">…</Section>
  </Columns>
</Page>
```

A side column can also come first, for what people use before the content: filters, or the contents of an article. It is 240px wide and has a label. When narrow it folds to one line above the main column and unfolds in place, and what was ticked or typed in it stays.

```tsx
<Columns sidePosition="start" sideLabel="Filters" sideNote="2 chosen" side={<Fieldset legend="Area">…</Fieldset>}>
  <Toolbar label="Search" search={…} />
  <List label="Results">…</List>
</Columns>
```

- `sideLabel` is required here, because it is the button when the column is folded. `sideNote` is a short state that can be read while it is folded.
- The order on screen is the order for keyboards and screen readers: a side at the start comes before the main column.
- Leave out the Section around the side: the column has its own line and label.
- In a Form, a failed submit unfolds the column when it holds the first field at fault.

**Hero** uses the same gutters as Page, so its panel lines up with the page column at every size.

## Slots
A Page is a *slot*: a named container (`adv:@container/slot`) that it and everything inside it measure. Full width in the window, in a 360px SplitView pane or in a narrow column of the app's own, the same Page picks its gutters, rhythm and title size from that width. Nothing tells it where it is.

- A Page publishes its gutters as `--adv-gutter-left` and `--adv-gutter-right`. ActionBar and SplitView read them to reach the edges; nothing else needs to know the numbers. They differ when a phone is held sideways: the side with the camera needs more room.
- List rows line up with the page title wherever they are in the Page. Only straight in AppShell or in the list pane of a SplitView do rows reach the edges and bring a gutter of their own.
- The same rhythm spaces both sides of Columns and the blocks of a TabsContent.
- Screen height is the one thing a slot can't tell: on short screens (phones held sideways) the rhythm tightens through the `short` condition.
- Running text goes in `Text` (see Heading), which stops lines at a readable 720px however wide the page is.
- `short` applies from medium width up. A window that is both narrow and short keeps the phone layout.

## Parts and props

<!-- parts: Page Columns Grid Stack -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Page

The content column of a view: gutters and vertical rhythm, and the page title. A Page is a slot: it and everything
in it respond to the width the Page was given (the window, a SplitView pane, a narrow column), not to the window.
It centres in its place unless that place publishes --adv-page-margin (a SplitView pane sets 0, to start at its edge).

| Prop | Type | |
| --- | --- | --- |
| `breadcrumb` | `BreadcrumbProps["items"]` | The path to this page, above the title. The last item is the page itself. |
| `eyebrow` | `string` | Small label above the title: the client, the period. |
| `title` | `React.ReactNode` | The page's h1. |
| `titleAs` | `"h1" \| "h2"` | "h2" when the screen already has its h1: a Page in a SplitView pane under a page title or beside a titled list. |
| `description` | `React.ReactNode` | One or two lines under the title. |
| `actions` | `React.ReactNode` | Page-level actions beside the title. They wrap under it on narrow screens. |
| `width` | `"default" \| "narrow"` | "default" grows to content-max (1280px); "narrow" (720px) for forms and reading. |
| `spacing` | `"working" \| "reading"` | "working" (default) for application views; "reading" gives editorial pages more air between sections. |
| `position` | `"start" \| "center"` | "center" puts a page that holds one short thing in the middle of the screen: sign-in, a wait, a dead end. It is narrow by itself. Default "start". |

Also takes its element's HTML attributes.

### Columns

A main column with a side column beside it when there is room for both (from 840px of its own width). Both columns
space their content as a Page does. The order on screen is the order for keyboards and screen readers.
- At the end (default): 320px, for facts and people. When narrow it is below the main column.
- At the start: 240px, for what a person uses before the content, such as filters or the contents of an article.
  When narrow it folds to one line above the main column and unfolds in place.

| Prop | Type | |
| --- | --- | --- |
| `sidePosition` | `"end" \| "start"` | "end" (default): after the main column, and below it when narrow. "start": before it, and folded above it when narrow. |
| `sideLabel` | `string` | Names a side column that comes first ("Filters", "On this page"). When narrow, it is the button that unfolds the column. |
| `sideNote` | `string` | A short state beside the label, readable while the column is folded: "2 chosen". |
| `side` (required) | `React.ReactNode` | The side column: details, people, related items (usually Sections), or filters and contents when it comes first. |
| `children` (required) | `React.ReactNode` | The main column. It takes the rest of the width. |

Also takes its element's HTML attributes.

### Grid

Tiles that reflow by themselves: as many columns as fit at the tile's smallest width, one column on phones.
Up to six key figures (`tile="sm"`) fill their rows, whatever the width.
No breakpoints to set, so it adapts the same way in a full page, a pane or a dialog.

| Prop | Type | |
| --- | --- | --- |
| `tile` | `"sm" \| "md" \| "lg"` | Smallest tile width: "sm" 148px (key figures), "md" 280px (cards, default), "lg" 360px (charts, panels). |
| `gap` | `"sm" \| "md"` | Gap: "md" 24px (default) or "sm" 16px. |

Also takes its element's HTML attributes.

### Stack

Even spacing between blocks, so apps never set margins between components.

| Prop | Type | |
| --- | --- | --- |
| `direction` | `"column" \| "row"` | "column" (default) stacks blocks; "row" lines items up and wraps them when they run out of room. |
| `gap` | `"none" \| "xs" \| "sm" \| "md"` | "none", "xs" 8px, "sm" 16px, "md" 24px (default). |

Also takes its element's HTML attributes.

<!-- /parts -->
