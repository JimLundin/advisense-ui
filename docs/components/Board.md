# Board

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Work in stages: one column for each stage, one card for each piece of work. For things that move from one stage to the next, such as tasks, cases and applications.

```tsx
<Board label="Work by stage" columns={[{ id: "todo", label: "To do" }, { id: "doing", label: "In progress" }, { id: "done", label: "Done" }]}
  items={tasks.map((t) => ({ id: t.id, column: t.stage, title: t.title, description: t.client, meta: t.due, trailing: <Avatar name={t.owner} size="sm" />, href: `/tasks/${t.id}` }))}
  onMove={(id, column) => move(id, column)} />
```

- **Where agents do the work, a card moves because of what was done or decided.** Then leave out `onMove`: the board shows where things are, and each card leads to its review. Give `onMove` where people move things themselves.
- **The board moves nothing by itself.** `onMove` says which card goes to which column. Change the item at once, tell the server after, and offer Undo in a [toast](Toast.md).
- **Every card can be moved without dragging.** The menu on the card lists the other columns. That is how a move is made on a phone, with a keyboard and with a screen reader. The focus goes along with the card.
- `href` makes the card a link to the record. The whole card is the target.
- Keep a card to what one needs to choose between cards: a title, one quiet line, a date or an id, and one thing at the foot (`trailing`).
- In a narrow place the columns stand side by side and scroll, one at a time. There is no drop of a card on an exact place within a column: the order is the app's.

**Use something else** when nothing moves between the columns (Grid with Tiles), when there are more than six stages or more than about 20 cards in one (DataTable with a filter on the stage), or for one record's own way through stages ([Steps](Steps.md)). Offer the same work as a list beside the board, with a ToggleGroup to change between them.

## Parts and props

<!-- parts: Board -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Board

Work in stages: one column for each, one card for each piece. A card moves by dragging or from its menu, which works
with a keyboard, a screen reader and on a phone too. In a narrow place the columns stand side by side and scroll, one at a time.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | Accessible name of the board. |
| `columns` (required) | `BoardColumn[]` | The stages, from the first to the last. |
| `items` (required) | `BoardItem[]` | The cards of all columns. In a column they stand in this order. |
| `onMove` | `(id: string, column: string) => void` | Called when a person moves a card, by dragging it or from its menu. The app changes the card's `column`. Without it the cards stay where they are. |

Also takes `id` and `data-` attributes.

### Type BoardColumn

One stage of a Board.

| Prop | Type | |
| --- | --- | --- |
| `id` (required) | `string` | The app's own value for it. |
| `label` (required) | `string` | Name of the stage: "In review". |

### Type BoardItem

One card on a Board.

| Prop | Type | |
| --- | --- | --- |
| `id` (required) | `string` | Stable id, given to `onMove`. |
| `column` (required) | `string` | The column it is in. |
| `title` (required) | `string` | What it is about. |
| `description` | `string` | One quiet line: the client, the area. |
| `meta` | `React.ReactNode` | An id, a date, or an Age. |
| `trailing` | `React.ReactNode` | A Status, a Tag or a small Avatar at the foot of the card. |
| `href` | `string` | Makes the card a link. |

<!-- /parts -->
