# SplitView

**Layer:** content. Adapts to its own width, and takes the height that is left where it stands. See [How components compose](../composition.md).

List and detail, the most common app layout (a register and one risk, an inbox and one message).

| Its own width | Shape |
| --- | --- |
| under 760px | one pane at a time. Choosing an item shows the detail with a back button; back returns to the list. The page scrolls |
| 760px and up | side by side: the list 360px (`pane-width`), the detail fills the rest; each pane scrolls on its own |

With the navigation rail beside it, 760px is a window of 840px: tablets in landscape, phones held sideways, an opened iPhone Duo.

```tsx
<SplitView
  listLabel="Risks"
  list={<List label="Risks">{risks.map((r) => <ListItem key={r.id} title={r.title} href={`#/risks/${r.id}`} selected={r.id === id} />)}</List>}
  detail={risk && <Page title={risk.title}>…</Page>}
  placeholder={<Empty icon="list_alt" title="Select a risk" />}
  onBack={() => navigate("/risks")}
  backLabel="All risks"
/>
```

- The selection lives in the app (usually the URL), so back, refresh and links work.
- **Put it anywhere.** Directly in AppShell it fills the window. Under a banner, in a TabsContent or in a Page it takes what is left, and follows when the banner goes, so only the panes scroll. In a scrolling panel it fills the panel. It is never shorter than 240px; with less room than that, the page scrolls.
- In a Page, it reaches across the Page's gutter, and its rows line up with the page title.
- Use a Page inside the detail pane for gutters and a title, with `titleAs="h2"` when the screen already has a title. Each pane is a slot, so a Page or a List inside it follows the pane's width by itself.
- With one pane at a time, the detail opens at its top and Back returns to the same place in the list. Leave the scroll position alone when only the selection changes, also in the router's own scroll handling.
- Give the detail element a `key` (`<RiskDetail key={risk.id} … />`), so that choosing another item with both panes showing starts it afresh, at its top and on its first tab.
- `placeholder` shows in the detail pane when nothing is selected and both panes are visible.

- With both panes showing, the list pane takes 28% of the view, never less than 360px or more than 480px. The detail pane starts at its own gutter (a Page inside it is not centred) so its left edge is steady across widths.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: SplitView -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### SplitView

List and detail. Side by side when the view is at least 760px wide, one pane at a time below that (the detail gets a
back button). The list pane is 360px and grows with the view to 480px, so titles get room on wide screens.
Side by side, it is as tall as the room left in the window, and each pane scrolls alone: directly in AppShell, under
a banner, in a Tabs panel or in a Page, whose gutter it reaches across so that its rows line up with the title. A Page in a pane starts at the pane's edge instead of centring, so the
detail sits next to its list.
With one pane at a time the detail opens at its top and Back returns to the same place in the list. Give the detail
element a `key` (the item's id) so that another item starts afresh at its top when both panes show.

| Prop | Type | |
| --- | --- | --- |
| `list` (required) | `React.ReactNode` | The list pane, usually a List. |
| `detail` | `React.ReactNode` | The selected item. Leave empty when nothing is selected. |
| `placeholder` | `React.ReactNode` | Shown in the detail pane when nothing is selected and both panes are visible. |
| `onBack` (required) | `() => void` | Back from the detail to the list, on sizes that show one pane at a time. Usually clears the selection. |
| `backLabel` | `string` | Text of the button back to the list, shown when only one pane fits. Default: the provider's "Back". |
| `listLabel` | `string` | Accessible name of the list pane. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
