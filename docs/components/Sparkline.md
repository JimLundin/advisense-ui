# Sparkline

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

The course of one figure as a small line, with a dot on the newest value. It says where a figure is heading; the figure beside it says where it is.

```tsx
<Stat label="Open findings" value="17" delta="−5 this week" trend="down">
  <Sparkline values={[26, 28, 31, 30, 27, 24, 22, 17]} summary="Open findings fell from 31 to 17 in eight weeks" />
</Stat>
```

- **Where:** in a [Stat](Stat.md), a cell of a [Table](Table.md) or [DataTable](DataTable.md), or the `trailing` of a list row. It fills the width of its place, at least 80px, and is as high as a line of text, so a table row does not grow. A Stat gives it more height by itself.
- **When not:** if people need to read values off the line, compare several series or see dates, use a [Chart](Chart.md). A Sparkline has no axes, no legend and nothing to point at.
- **`values`** are evenly spaced, from the oldest to the newest. Give every day or week a place: `null` where there is no value, which leaves a gap, and `0` where the value was zero.
- **`summary`** is required: the point of the line in a sentence, as on Chart.
- **The scale** is the line's own: the lowest value is at the foot and the highest at the top, so a small change can look large. The figure beside it puts that right. Where lines stand under each other to be compared, as in a table, give them all the same `min` and `max`.
- **One colour.** The line has the colour of a [Meter](Progress.md). It is never red or green, because whether a rise is good depends on the figure.
- With no values the place stays empty and keeps its height.

## Parts and props

<!-- parts: Sparkline -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Sparkline

The course of one figure as a small line, with a dot on the newest value. It has no axes and no names, so it stands beside
the figure it belongs to: in a Stat, a table cell or a list row. It is as wide as its place and as high as a line of text; a
Stat gives it more height.

| Prop | Type | |
| --- | --- | --- |
| `values` (required) | `ReadonlyArray<number \| null>` | The values from the oldest to the newest, one for each day, week or other step. `null` where a step has no value: the line then has a gap, which is not the same as 0. |
| `summary` (required) | `string` | The point of the line in a sentence, for those who can't see it: "Open findings fell from 31 to 17 in eight weeks". Required. |
| `min` | `number` | The value at the foot. Left unset, it is the lowest of `values`. Set it together with `max` when lines are to be compared, as in the rows of a table. |
| `max` | `number` | The value at the top. Left unset, it is the highest of `values`. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
