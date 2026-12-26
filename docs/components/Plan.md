# Plan

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

The steps of a piece of work, from the suggestion to the end. A person agrees to them, and the same steps start where they stand. Nothing is drawn again somewhere else.

```tsx
<Message title="Reporter">
  <Facts items={plan} />
  <Plan label={run.over ?? "Plan"} steps={run.steps} since={run.startedAt} seconds={run.seconds} />
</Message>
{!run.agreed && <Question title="Start with this plan?" options={[{ value: "start", label: "Start" }]} hideOwnWords onAnswer={() => api.start(run.id)} />}
<MessageBar label="Say what to change" onSend={say} onStop={run.running ? stop : undefined} />
```

- **One Plan for the whole way.** Give the same `Plan`, in the same place, new `steps` as the work goes on. Don't show a [Timeline](Timeline.md) before the start and an [Activity](Activity.md) after it.
- **Agreeing is a [Question](Question.md),** as every other decision. The Plan has no button for it. When `onAnswer` comes through, give the steps the state `waiting`, and `running` to the first.
- **Each step has a `state`,** and how far the whole has come follows from them, so the two can't say different things. A step without one is only suggested.
- `description` is one line about the step as it is now, and changes with it: the file that is being read, then what came out, or why it failed.
- `label` can change once: from "Plan" to what was done, "Read 14 contracts and wrote 3 findings".
- **When all is done** the steps fold to one line, so that what came out stands first. It says if there is something to check. A plan that failed or was stopped stays open.
- `actions` is for "Try again" and "Go on". Stopping is `onStop` in the [MessageBar](MessageBar.md).
- Give a step an `id` if its title may change, for example when the person asks for a change to the plan. New steps then fade in and the others make room.

## The states

The same nine for a Plan, a [Timeline](Timeline.md), an [Activity](Activity.md), a [NodeGraph](NodeGraph.md) and `WorkStatus` in a list ([Status](Status.md)). Colour never says it alone: each has its own sign, and what one should not miss is also written beside the title.

| State | When | Sign |
| --- | --- | --- |
| `suggested` | Nobody has agreed to it yet | Its number in a dashed ring |
| `waiting` | It is agreed, and its turn comes | Its number, in quiet text |
| `running` | It is being done | Blue, and turns |
| `asking` | It needs an answer from a person. The Question stands outside | Solid yellow |
| `done` | It went as it should | Green |
| `flagged` | It is done, and a person should look at something: a file was missing, two figures differ. Say what in `description` | Yellow |
| `skipped` | It was not needed. Say why | Grey |
| `failed` | It did not work. Say what that means, and offer "Try again" | Solid red |
| `stopped` | A person stopped it here | Grey |

**Use something else** for what has happened to a record ([Timeline](Timeline.md)), for one piece of work without steps ([Activity](Activity.md)), for steps that depend on each other in more than one line ([NodeGraph](NodeGraph.md)), and for a task that a person goes through page by page ([Steps](Steps.md)).

## Parts and props

<!-- parts: Plan -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Plan

The steps of a piece of work, the same ones from the suggestion to the end. A person agrees to them, and they start where they stand:
each gets its sign and its colour as it is done, and what it gave under its title. When all is done they fold to one line.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What the steps are for: "Plan", "Check of the register". When it is over it can say what was done: "Read 14 contracts and wrote 3 findings". |
| `steps` (required) | `PlanStep[]` | The steps, in the order they are done. How far the whole has come follows from them. |
| `since` | `Date` | When the work began. Shows how long it has taken, counting every second. |
| `seconds` | `number` | How many seconds it took, once it is over. In place of `since`. |
| `actions` | `React.ReactNode` | What a person can do about it: a small Button that tries again or goes on. Agreeing to it is a Question. |
| `defaultOpen` | `boolean` | Whether the steps show from the start. Default: until the work is done. When it is done they fold by themselves. |

Also takes `id` and `data-` attributes.

### Type PlanStep

One step of a Plan.

| Prop | Type | |
| --- | --- | --- |
| `id` | `string` | Keeps a step the same one when its title changes. Without it, the title does. |
| `title` (required) | `string` | What is done in it, in the person's words: "Read the contracts". |
| `state` | `"suggested" \| "waiting" \| "asking" \| "running" \| "done" \| "flagged" \| "skipped" \| "failed" \| "stopped"` | How far it has come. Default "suggested": nobody has agreed to it yet. |
| `description` | `string` | One line about it as it is now: what will be done, what is being done, or what came out. |
| `details` | `React.ReactNode` | What went in and what came out, folded behind the title: Facts, a CodeBlock, a FileDiff. |

<!-- /parts -->
