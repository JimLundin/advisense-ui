# Entry

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A person beside what they wrote: a comment, a note, a step in a log. The text keeps clear of the picture at every width.

```tsx
<Section title="Comments">
  <Entry leading={<Avatar name="Anna Lindqvist" />} title="Anna Lindqvist" meta="15:02"
    actions={<Button variant="ghost" size="sm" icon="more_vert" aria-label="Actions for the comment from Anna Lindqvist" />}>
    The certificate on the gateway had expired.
  </Entry>
  <Entry leading={<Avatar name="Erik Hansen" />} title="Erik Hansen" meta="15:20">Thanks. Can you add the number of customers?</Entry>
</Section>
```

- `leading` is an Avatar, or an Icon for something that happened by itself.
- Entries have no lines or boxes. A Section or a Stack spaces them.
- A conversation is a Page of Entries that ends with a [MessageBar](MessageBar.md).
- `busy` is for an answer that is still being written: three dots stand alone until there is text, and then follow it. Take it away when the text is whole. What is done before the writing starts goes inside as an [Activity](Activity.md).
- The children are text, or blocks (a Text, an Alert, a List), which are spaced as in a Section.
- It is an article named by its title, so screen readers can move from one to the next.

**Entry or [Message](Message.md)?** In a conversation between two, with an assistant for example, a Message tells them apart by side and shape and leaves more room. With several people, use Entries.

**Entry or [ListItem](List.md)?** An Entry is read where it stands and shows its whole text. A ListItem is a short row, usually opened.

## Parts and props

<!-- parts: Entry -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Entry

A person beside what they wrote: a comment, a note, a step in a log. The text keeps clear of the picture at every width.

| Prop | Type | |
| --- | --- | --- |
| `leading` (required) | `React.ReactNode` | Who it is from: an Avatar, or an Icon for an event. |
| `title` (required) | `string` | The person's name, or what happened. |
| `meta` | `React.ReactNode` | When: a time, a date, or an Age. |
| `actions` | `React.ReactNode` | The entry's own controls, at the end of its first line: a ghost Button or a menu. |
| `busy` | `boolean` | The text is still being written: three dots follow it, or stand alone until there is some. |
| `children` | `React.ReactNode` | What they wrote. Text, or blocks, which are spaced as in a Section. |

Also takes its element's HTML attributes.

<!-- /parts -->
