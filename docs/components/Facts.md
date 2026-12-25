# Facts

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Facts about one thing in rows of label and value, with a black line above, between and below. This is the guide's information block (pages 8 and 19 to 24). Use it for the details of a record: owner, due date, area, status.

```tsx
<Facts items={[
  { label: "Owner", value: "Anna Lindqvist" },
  { label: "Rating", value: <Status level="high" /> },
  { label: "Due", value: "2027 / 01 / 15" },
]} />
```

**A change to decide on:** give an item `before`, the value it has now. The row then shows what was, struck through, and what it becomes. Use it for what an agent suggests, under a [Question](Question.md), and in a history. A [FileDiff](FileDiff.md) does the same for text.

```tsx
<Facts items={[
  { label: "Due", before: "2027 / 01 / 29", value: "2027 / 02 / 04" },
  { label: "Not checked", value: "If the client needs it before the board meets" },
]} />
```

- Keep labels to one or two words and values short. For a figure that should stand out, use a [Stat](Stat.md). For many records, use a [Table](Table.md).
- The label column is at most 224px wide, so a value stays close to its label while the lines run as wide as the block.
- It is a description list, so screen readers read each value with its label.

## Parts and props

<!-- parts: Facts -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Facts

The guide's information block: mono label, value, and an ink rule above, between and below the rows.

| Prop | Type | |
| --- | --- | --- |
| `items` (required) | `Array<{ label: string; value: React.ReactNode; before?: React.ReactNode }>` | Label and value, one row each. With `before`, the value it had, the row shows a change: what was, struck through, and what it becomes. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
