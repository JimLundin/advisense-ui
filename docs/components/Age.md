# Age

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

How long ago something was, written the same way in every app: "now", "5 min", "5 h", "3 d", and its date after a week.

```tsx
<ListItem title="Findings for Nordic Bank" meta={<Age date={task.createdAt} />} />
```

- It keeps itself up to date, and shows the date and time on hover.
- It stands in the `meta` of ListItem, Entry, Message, TimelineItem and Board, also after a word: `meta={<>Anna · <Age date={date} /></>}`.
- What is still to come is written as its date.

## Dates and amounts

- `formatDate(date)` writes the brand date: 2026 / 12 / 21.
- `formatDateTime(date)` adds the time, for when the moment itself matters: a log, evidence, an approval. `{ timeZone: "UTC" }` writes it for a fixed zone and names it: 2026 / 12 / 21, 14:05 UTC. It stands in a `meta`, or in Meta on its own. For everything else use Age.
- `formatAmount(value)` writes a large amount short: 140.2M.
- **In a column, pass all its values as `among`.** They then share one unit. "−2.0M" over "+348k" makes the smaller one look larger; "−2.0M" over "+0.3M" doesn't.
- When one of them would be written as 0.0M, all of them get a second digit: 5.00M over 0.03M. `digits` sets the number yourself.
- `signed` gives a difference its plus. The minus is a real one (−), as wide as the plus.
- The currency stands in the heading, not in each row.

```tsx
const all = teams.map((t) => t.change);
teams.map((t) => formatAmount(t.change, { among: all, signed: true })); // "−2.0M", "+0.3M"
```

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Age -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Age

How long ago something was: "now", "5 min", "5 h", "3 d", and its date after a week. It keeps itself up to date, and shows the date and time on hover.

| Prop | Type | |
| --- | --- | --- |
| `date` (required) | `Date \| number \| string` | When it was: a Date, milliseconds, or an ISO text from a server. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
