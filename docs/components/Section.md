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
- A Section always has a title. A table, a list or a toolbar that needs none stands straight in the Page, which spaces it. Give a table a `caption` or an `aria-label`, and a list a `label`.
- `actions` act on the whole section and sit beside the title. Use small Buttons.
- `folds` lets it fold to its title: `"open"` or `"closed"` is how it starts. For what is needed now and then, such as what is finished. Its fields keep what was typed, and it opens by itself when a search in the page finds something in it.
- `titleAs` is "h2" by default. Set "h3" for a section inside a section.
- List rows inside line up with the title. The hover and selected fill of a row that can be pressed reaches 12px past the text on both sides.
- Screen reader users reach a section by its heading. It is not a landmark, because a page full of named regions is harder to move through, not easier.

**Section, Card or InfoPanel?** A Section holds content you work with. A [Card](Card.md) is one item to open, among others. An [InfoPanel](InfoPanel.md) is a coloured brand panel with a short message.

## Parts and props

<!-- parts: Section -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Section

A titled part of a page, holding any content: form fields, a list, a chart, a table. Sections stack in a Page or in
Columns, which space them. The padding follows the section's own width. It is found by its heading and is not a
landmark: a page of named regions is noise, and their names clash with the navigation's.

| Prop | Type | |
| --- | --- | --- |
| `title` (required) | `React.ReactNode` | Name of the section. |
| `description` | `React.ReactNode` | One line under the title. |
| `actions` | `React.ReactNode` | Actions for the whole section, beside the title: small Buttons. |
| `titleAs` | `"h2" \| "h3" \| "h4"` | The title's heading element. Default "h2": a section directly under the page title. The look does not change. |
| `surface` | `"outline" \| "none"` | "outline" (default) draws a thin box around the section; "none" leaves it open, for content that needs the full width, like a table. |
| `folds` | `"open" \| "closed"` | Folds to its title: "open" or "closed" is how it starts. For what is needed now and then: what was done, what is finished. |

Also takes its element's HTML attributes.

<!-- /parts -->
