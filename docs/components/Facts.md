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

- Keep labels to one or two words and values short. For a figure that should stand out, use a [Stat](Stat.md). For many records, use a [Table](Table.md).
- It stops at 560px, so that a value stays close to its label.
- It is a description list, so screen readers read each value with its label.
