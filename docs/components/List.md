# List and ListItem

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Rows for list panes and simple collections: an optional icon, a title, one or two lines of description, mono metadata and a status on the right. A row with `href` or `onClick` is one target, at least 48px tall on touch screens; its own controls sit beside that target.

```tsx
<List label="Risks">
  <ListItem title="Third-party cloud concentration" description="Operational risk · Erik Hansen"
    meta="R-097" trailing={<Status level="high" />} href="#/risks/R-097" selected />
</List>
```

- `href` makes the row a link; `onClick` without `href` makes it a button. With neither, the row is plain text.
- `actions` holds the row's own controls: a Button, a Switch, a menu. They are never part of the row's target, so a row can open something and still have a Remove button. Name each after its row (`aria-label="Remove Anna Lindqvist"`).
- `leading` takes an Avatar in place of the icon. `trailing` is for a Status or Tag and belongs to the row's target.
- A settings row is a title with a Switch in `actions`; leave out the switch's `label` and give it an `aria-label`.
- `selected` marks the item open in the detail pane. It sits on the half-strength green with a black bar on its leading edge, so it is quieter than the current page in navigation, which has the full green.
- In a row that opens something, the title and the description take at most two lines each, so rows keep a steady rhythm. Plain rows show their full text.
- Rows line up with the title of the place they are in: a Page, a Section, a dialog, a tab. The hover and selected fill reaches 12px past the text on both sides. Straight in AppShell and in the list pane of a SplitView, rows reach the edges instead.

For comments and notes, use an [Entry](Entry.md).

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
