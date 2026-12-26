# Loaded

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

What an app reads, in all the states it can be in: on its way, failed, nothing there, or there.

```tsx
const { data, error, mutate } = useSWR("/tasks", read);

<Loaded data={data} error={error} onRetry={mutate} explain={whyItFailed}
  empty={<Empty icon="inbox" title="Nothing waits for you" />}>
  {(tasks) => <List label="For you">{tasks.map((t) => <ListItem key={t.id} title={t.title} href={t.href} />)}</List>}
</Loaded>
```

- **`error` has to be passed.** An app that forgets it shows "Nothing waits for you" when the truth is that nobody could look. People act on that.
- **`data` is undefined until it is there.** An empty list is data: `empty` is shown for it.
- **A later read that fails** leaves what was there, under a notice that it may be old.
- **`onRetry`** adds "Try again", which is busy until its promise is done.
- **`explain`** says why in the reader's words, from the error. Don't show a server's own text: it is written for someone else.
- **`shape`** is the outline of what is coming: `rows`, `figures` or `block`. Nothing is shown for the first third of a second.
- One Loaded for each thing that is read by itself. What doesn't depend on it stays usable. A [DataTable](DataTable.md) has its own `loading`; put it in a Loaded for the error.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Loaded -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Loaded

What an app reads, in all the states it can be in: on its way, failed, nothing, or there. A failed read says so and never
looks like an empty list. When a later read fails, what was there stays, under a notice that it may be old.

| Prop | Type | |
| --- | --- | --- |
| `data` (required) | `T \| undefined` | What was read. Undefined until it is there. |
| `error` (required) | `unknown` | Why it could not be read: what your data library gives, or undefined. It has to be passed, so that a failed read never looks like nothing. |
| `children` (required) | `(data: T) => React.ReactNode` | Draws the data. It is not called without any. |
| `onRetry` | `() => void \| PromiseLike<unknown>` | Reads it again. The notice then has "Try again". Return a promise to show that it is on its way. |
| `explain` | `(error: unknown) => string \| undefined` | Says in the reader's words why it failed: "You may not see the finance data. Erik Holm can give you access." Without it, or when it gives undefined, there is only the title. Don't show a server's own text. |
| `empty` | `React.ReactNode` | Shown in place of a list with nothing in it: usually an Empty. |
| `shape` | `"rows" \| "figures" \| "block"` | The outline of what is coming: "rows" (default) for a list or text, "figures" for a row of key figures, "block" for a chart or a table. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
