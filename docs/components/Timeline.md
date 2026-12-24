# Timeline and TimelineItem

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

What happened to one thing over time: the history of a record, an audit trail, the course of an incident.

```tsx
<Section title="History">
  <Timeline>
    <TimelineItem title="Erik Hansen approved the plan" meta="Today, 09:40" icon="check" />
    <TimelineItem title="Anna Lindqvist commented" meta="2026 / 12 / 19" leading={<Avatar name="Anna Lindqvist" size="sm" />}>The scope now covers both subsidiaries.</TimelineItem>
  </Timeline>
</Section>
```

- `title` says who did what, as a sentence. `meta` says when. What was written or changed goes inside.
- `icon` shows what kind of event it is, `leading` a small Avatar when the person matters more. Without either there is a plain dot.
- Put the newest first when people come to see what is new, and the oldest first when they come to understand how it went. Keep to one of them in an app.
- It is a list for screen readers. Give it a `label` when no heading names it.

**Work that is going on.** Give each item a `state` to follow a job through its steps: `done`, `running` (its sign turns), `waiting` (in quiet text) or `failed`. Say what a step gave, or why it failed, inside it. List the steps in the order they are done.

```tsx
<Timeline label="Check of the register">
  <TimelineItem state="done" title="Find the contracts">14 contracts in 3 folders</TimelineItem>
  <TimelineItem state="running" title="Read the contracts" />
  <TimelineItem state="waiting" title="Write the findings" />
</Timeline>
```

**Use something else** for messages that people answer ([Entry](Entry.md) with a [MessageBar](MessageBar.md)), for a task that a person goes through page by page ([Steps](Steps.md)), and for many events that need sorting or search ([DataTable](DataTable.md)).

## Parts and props

<!-- parts: Timeline TimelineItem -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Timeline

What happened to one thing over time, on one line from top to bottom.

| Prop | Type | |
| --- | --- | --- |
| `label` | `string` | Accessible name, when no heading names the timeline. |
| `children` (required) | `React.ReactNode` | TimelineItems, in the order they happened or newest first. |

Also takes `id` and `data-` attributes.

### TimelineItem

One event on a Timeline, or one step of work that is going on.

| Prop | Type | |
| --- | --- | --- |
| `title` (required) | `string` | What happened: "Erik Hansen approved the plan". |
| `meta` | `string` | When: a time or a date. |
| `state` | `"done" \| "waiting" \| "running" \| "failed"` | How far it has come, when the Timeline follows work that is going on. Its sign takes the place of `icon` and `leading`. |
| `icon` | `string` | Material Symbols name for what kind of event it is. |
| `leading` | `React.ReactNode` | In place of an icon: a small Avatar. |
| `children` | `React.ReactNode` | What was said or changed, as text or blocks. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
