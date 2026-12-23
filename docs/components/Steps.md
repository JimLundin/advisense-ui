# Steps

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Where one is in a task that takes several pages: a new case, an application, a set-up.

```tsx
<Page title="New engagement">
  <Steps label="New engagement" items={[{ label: "Client" }, { label: "Scope" }, { label: "Team" }, { label: "Documents" }]} step={step} onStepChange={setStep} />
  <Section title="Team">…</Section>
  <ActionBar><Button variant="ghost" onClick={back}>Back</Button><Button onClick={next}>Continue</Button></ActionBar>
</Page>
```

- `step` counts from 1. Steps before it are done, and with `onStepChange` they are buttons that lead back. A person can't jump ahead: use Continue, which checks the page first.
- Keep what is written in every step when a person goes back, and save it as a draft on the way.
- In a narrow place the names give way to one line: the name of the open step, and "3 of 4".
- Two to six steps, each named with one or two words. If all of it fits on one page of a [Form](Field.md), use that instead.

**Use something else** for parts of a page that one opens in any order ([Tabs](Tabs.md)), for how much is done ([Progress](Progress.md)), and for what has happened ([Timeline](Timeline.md)).

## Parts and props

<!-- parts: Steps -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Steps

Where one is in a task of several pages. In a narrow place the names give way to one line: the step's name and "2 of 4".

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What the steps lead to: "New engagement". Read by screen readers. |
| `items` (required) | `{ label: string }[]` | The steps in their order. |
| `step` (required) | `number` | The step that is open now, from 1. |
| `onStepChange` | `(step: number) => void` | Called with a step that is already done when a person goes back to it. Without it, the steps only show where one is. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
