# Matrix

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Things counted by two of their properties: tasks by team and status, controls by area and test result, risks by likelihood and impact. The app says what the rows and columns are. Press a square to see only what is in it.

```tsx
const [square, setSquare] = useState<{ row: string; column: string } | null>(null);
const shown = square ? tasks.filter((t) => t.team === square.row && t.status === square.column) : tasks;

<Matrix label="Tasks by team and status" data={tasks}
  rows={{ key: "team", label: "Team", items: teams.map((t) => ({ value: t.id, label: t.name })) }}
  columns={{ key: "status", label: "Status", items: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] }}
  value={square} onValueChange={setSquare} />
<List label="Tasks">{shown.map(…)}</List>
```

- `data` is the app's own list. `key` names the field that decides the row or the column, and `items` the values to show, in order. When a server does the counting, give one entry per square and read its number with `getCount`.
- **The matrix filters nothing by itself.** It says which square is pressed, with the app's own values, and the app shows the list. Say how many are shown above the matrix, because on a phone the list is below it, and give the list a "Show all" Button.
- Without `onValueChange` it can only be read.
- Something whose value is not among the `items` has no square. It is counted under the matrix, never left out silently.

**Use something else** when there is one property (Chart), when the squares hold anything but a count (Table), or when there are so many rows that they need sorting or searching (DataTable).

## Colour

Without `getLevel` the colour deepens with the count, so the busy squares stand out.

With `getLevel` a square has the colour of its rating, and the rating is written in it. **The rule is the organisation's, and there is no default,** because a matrix that rates by another rule than the list beside it is wrong. Use one function for both. Return `undefined` for a square that has no rating. `levelLabels` gives other words than Critical, High, Medium and Low. An empty `critical` square is pale grey with a line around it, because a square without a rating is grey too. The colours are those of the status reporting and risk assessment palette, as in [Status](Status.md), and provisional until brand confirms them.

## Example: a risk map

```tsx
const steps = (names: string[]) => names.map((label, i) => ({ value: i + 1, label, short: String(i + 1) }));

<Matrix label="Risks by likelihood and impact" data={risks} getLevel={({ row, column }) => rate(row * column)}
  rows={{ key: "likelihood", label: "Likelihood", items: steps(["Rare", "Unlikely", "Possible", "Likely", "Frequent"]).reverse() }}
  columns={{ key: "impact", label: "Impact", items: steps(["Minor", "Limited", "Moderate", "Major", "Severe"]) }}
  value={square} onValueChange={setSquare} />
```

`short` puts the number of the step beside its name. The rows are reversed, so that the highest step is at the top.

## How it behaves

**When a square is pressed** it keeps its full colour and gets a frame, and the others turn pale. Press it again to let go. An empty square can't be pressed.

**In a narrow place** the names of the rows stand above them. When a column is narrower than a word in its name, the columns show `short`, or a number, and a line above them says what those stand for. A square is never narrower than 44px: with more columns than fit, the matrix scrolls sideways.

**Keyboard:** the matrix is one Tab stop. The arrow keys go from square to square, Home and End to the ends of a row, Enter or Space presses.

Counts from 1,000 are shortened ("1.3K"). A screen reader hears the full number, the rating, the row and the column.

## Parts and props

<!-- parts: Matrix -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Matrix

Things counted by two of their properties: a row for each value of one, a column for each value of the other. With
onValueChange a square can be pressed, to show only its things in a list beside the matrix. The list is the app's.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What is counted, and by what: "Tasks by team and status". The accessible name. |
| `data` (required) | `readonly Row[]` | The things to count. |
| `rows` (required) | `MatrixAxis<Row, R>` | What the rows stand for. |
| `columns` (required) | `MatrixAxis<Row, C>` | What the columns stand for. |
| `getCount` | `(row: Row) => number` | How many things a data row stands for, when the counting is done elsewhere. Without it each is one. |
| `getLevel` | `(square: MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>>, count: number) => MatrixLevel \| undefined` | The rating of a square, by the organisation's own rule, or undefined for none. Without it the colour deepens with the count. |
| `levelLabels` | `Partial<Record<MatrixLevel, string>>` | The words for the ratings, when Critical, High, Medium and Low are not the right ones. |
| `value` | `MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>> \| null` | The pressed square, when the app decides it. Null when none is. |
| `defaultValue` | `MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>> \| null` | The square that is pressed at the start. |
| `onValueChange` | `(square: MatrixSquare<NonNullable<Row[R]>, NonNullable<Row[C]>> \| null) => void` | Called with the pressed square, and with null when it is pressed again. Without it the matrix can only be read. |

Also takes `id` and `data-` attributes.

### Type MatrixAxis

A direction of the matrix: which property it goes by, and the values it shows.

| Prop | Type | |
| --- | --- | --- |
| `key` (required) | `Key` | Field of each data row that decides its place. |
| `label` (required) | `string` | What the direction is about: "Team", "Status", "Likelihood". |
| `items` (required) | `readonly MatrixItem<NonNullable<Row[Key]>>[]` | The rows from top to bottom, or the columns from left to right. |

### Type MatrixItem

One row or column: a value that the counted property can have.

| Prop | Type | |
| --- | --- | --- |
| `value` (required) | `Value` | The value in the data. |
| `label` (required) | `string` | Its name. |
| `short` | `string` | A number or a short code shown with the name, and alone where a column has no room for the name: "5", "Q1". |

### Type MatrixSquare

One square: the value of its row and of its column.

| Prop | Type | |
| --- | --- | --- |
| `row` (required) | `RowValue` | The `value` of the row. |
| `column` (required) | `ColumnValue` | The `value` of the column. |

<!-- /parts -->
