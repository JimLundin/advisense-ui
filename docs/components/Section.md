# Section

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A titled part of a page that holds anything: form fields, a list, a chart, a table. Use it wherever a page has more than one subject.

```tsx
<Section title="Members" description="Three people have access" actions={<Button variant="secondary" size="sm" icon="add">Invite</Button>}>
  <List label="Members">
    {people.map((p) => <ListItem key={p.id} leading={<Avatar name={p.name} />} title={p.name} description={p.role}
      actions={<Button variant="secondary" size="sm" aria-label={`Remove ${p.name}`}>Remove</Button>} />)}
  </List>
</Section>
```

- `surface`: `outline` (default) draws a thin box with a black top edge, padded 16px, or 24px from 600px of its own width. `none` leaves the section open, with a black line under the title; use it for a table, or for the main content of a page beside boxed sections.
- `actions` act on the whole section and sit beside the title. Use small Buttons.
- `headingLevel` is 2 by default. Set 3 for a section inside a section.
- List rows inside line up with the title. The hover and selected fill of a row that can be pressed reaches 12px past the text on both sides.
- Screen reader users reach a section by its heading. It is not a landmark, because a page full of named regions is harder to move through, not easier.

**Section, Card or InfoPanel?** A Section holds content you work with. A [Card](Card.md) is one item to open, among others. An [InfoPanel](InfoPanel.md) is a coloured brand panel with a short message.
