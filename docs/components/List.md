# List and ListItem

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Rows for list panes and simple collections: an optional icon, a title, one or two lines of description, mono metadata and a status on the right. The whole row is one target, at least 48px tall on touch screens.

```tsx
<List label="Risks">
  <ListItem title="Third-party cloud concentration" description="Operational risk · Erik Hansen"
    meta="R-097" trailing={<Status level="high" />} href="#/risks/R-097" selected />
</List>
```

- `href` makes the row a link; `onClick` without `href` makes it a button.
- `selected` marks the item open in the detail pane. It sits on light-green, like the current page in navigation.
- Titles truncate to one line and descriptions to two, so rows keep a steady rhythm at any width.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
