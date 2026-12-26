# Activity

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Work that is going on now and can't say how far it has come: an agent that reads, a search, an import.

```tsx
<Activity label="Reading 14 contracts" description="Contract-cloud-hosting-2026.pdf" since={run.startedAt}
  actions={<Button size="sm" variant="secondary" icon="stop" onClick={stop}>Stop</Button>} />
```

- `label` says what is being done, as "Reading 14 contracts", not "Working…". It is announced when it changes, so change it for each new kind of work and not for each file.
- `description` is the detail that moves quickly: the file, the search, the command. It is not announced.
- `since` shows how long it has taken. It counts by itself and tells a person that nothing has stopped.
- `actions` holds a small Button to stop it. Work that takes more than a few seconds can be stopped.
- When the work is over, take it away and say how it went (an [Alert](Alert.md), or what came out of it), or let it stay as one quiet line: `state="done"`, a `label` in the past ("Read 14 contracts") and how many `seconds` it took.
- **What it consists of** goes inside: a [Timeline](Timeline.md) of what was done, or a text. When the steps are known beforehand, use a [Plan](Plan.md) instead. The line then opens and closes it. It starts closed.
- In a conversation it goes inside the [Message](Message.md) or [Entry](Entry.md) of the one who does the work. See [Conversations and agents](../conversations.md).

## Which part shows what is going on

| What | Part |
| --- | --- |
| What is being done at this moment | Activity |
| The steps done and to come, also before anyone has agreed to them | [Plan](Plan.md) |
| That one of many is running, in a list, a table or a header | [Status](Status.md) with `busy` |
| An answer that is being written | [Message](Message.md) or [Entry](Entry.md) with `busy` |
| How far it has come, when that is known | [Progress](Progress.md) |
| A button that was pressed | [Button](Button.md) with `loading` |
| The place where content will be | [Skeleton](Progress.md) |

One turning sign for one piece of work: beside a Timeline with a running step, leave out a Spinner of your own. With reduced motion nothing turns. The signs fade or stand still, and the words say the same.

## Parts and props

<!-- parts: Activity -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Activity

One piece of work: what is being done, for how long, and a way to stop it. It can't say how far it has come; Progress does
that. When the work is over it can stay, as one quiet line about what was done, with the steps inside.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What is being done now: "Reading 14 documents". When it is over, what was done: "Read 14 documents". Announced to screen readers when it changes. |
| `description` | `string` | What exactly, in quiet text: the file, the search, the command. May change often; it is not announced. |
| `state` | `"suggested" \| "waiting" \| "asking" \| "running" \| "done" \| "flagged" \| "skipped" \| "failed" \| "stopped"` | How far it has come. Default "running". |
| `icon` | `string` | Material Symbols name for the kind of work, once it is done. Without it, a tick. |
| `since` | `Date` | When the work began. Shows how long it has taken, counting every second. |
| `seconds` | `number` | How many seconds it took, once it is over. In place of `since`. |
| `actions` | `React.ReactNode` | What a person can do about it: a small Button that stops it. |
| `children` | `React.ReactNode` | What it consists of: a Timeline of its steps, or a Text. The line then opens and closes it. |
| `defaultOpen` | `boolean` | Whether what it consists of shows from the start. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
