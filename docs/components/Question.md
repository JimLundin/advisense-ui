# Question

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Work that waits for a person: a step to approve, or something only they know.

```tsx
<Question icon="mail" title="Send the draft to Lars Holm?" description="Nothing is sent until you press Send."
  options={[{ value: "no", label: "Don’t send" }, { value: "send", label: "Send", accent: true }]}
  onAnswer={({ values, text }) => reply(values, text)}
  answer={sent && `Sent by ${me}, ${time}`}>
  <Facts items={[{ label: "To", value: "lars.holm@nordicbank.example" }]} />
</Question>
```

One part for every decision an assistant asks for: a step to approve or refuse, a choice between ways to go on, a suggested next step. Each is a list of options, and the person can always answer something else.

- **`options`** are the answers to choose from, two to four. In a yes or no they are verbs with the main one last: "Don’t send", "Send". Never "Yes" and "No".
- **With a `description` on the options** they are rows instead of buttons: for ways to go on, where each needs a line on what it leads to. `accent` marks the one that is suggested. Set it only if there is a reason to prefer one.
- **`multiple`:** checkboxes, sent together with one button.
- **One's own words are always possible.** "In my own words" opens a box, with a [Dictation](Dictation.md) in it if you pass one as `actions`, and "Back" leads to the options again. So don't add an option like "Other". Without options the box is there from the start.
- **`onAnswer`** gets `{ values, text }`. Send both to the assistant as the answer. Words are not a yes: a step that needs approval goes ahead only on the option that approves it. Return a promise, and the option shows that it is on its way. If it fails, everything stays as it was, and the app says why.
- **Show exactly what will happen** as the children, not a summary: the [Facts](Facts.md) of a message, the [FileDiff](FileDiff.md) of a change, the [CodeBlock](Code.md) of a command.
- **`answer`** says what was decided, by whom and when. The question then folds to one line, which opens to show what it was about. Set `declined` when the answer was no, or came too late.
- It stays where it was asked. It does not cover the page, and the person can read on first. If they answer in the [MessageBar](MessageBar.md) instead, set `answer` to what they wrote.

**Question, [Alert](Alert.md) or [Dialog](Dialog.md)?** A Question waits, and something goes on when it is answered. An Alert tells. A Dialog is for what the person started themselves and has to finish now.

## Parts and props

<!-- parts: Question -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Question

Work that waits for a person: a step to approve, or something only they know. They choose one of the options, or answer in
their own words. Once it is answered, it says what the answer was.

| Prop | Type | |
| --- | --- | --- |
| `title` (required) | `string` | The question, as the person answers it: "Send this to Erik Hansen?", "Which period should I look at?". |
| `description` | `string` | What happens then, or why it is asked, in one line. |
| `icon` | `string` | Material Symbols name for what it is about: "mail", "terminal". Default "help". |
| `children` | `React.ReactNode` | What it is about, exactly: Facts, a FileDiff, a CodeBlock. |
| `options` | `QuestionOption[]` | The answers to choose from, the main one last. Two to four. Without a description on any of them they are buttons on one line, otherwise rows. |
| `multiple` | `boolean` | Several can be chosen, and are sent together. |
| `onAnswer` | `((answer: QuestionAnswer) => void) \| ((answer: QuestionAnswer) => PromiseLike<unknown>)` | Called with the answer: an option, or the person's own words, which they can always give instead. Return a promise to show that it is on its way. |
| `actions` | `React.ReactNode` | In the box for one's own words, under the text: a Dictation. |
| `answer` | `string` | What was answered, and by whom: "Sent by Anna Lindqvist, 10:06". The question then folds to one line, and opens to show what it was about. |
| `declined` | `boolean` | The answer was no, or none came in time. |

Also takes `id` and `data-` attributes.

### Type QuestionOption

One way to answer a Question.

| Prop | Type | |
| --- | --- | --- |
| `value` (required) | `string` | What `onAnswer` reports. |
| `label` (required) | `string` | The answer in a few words, a verb where something will happen: "Send", "Don’t send", "Ask Erik first". |
| `description` | `string` | What it leads to, in one line. |
| `accent` | `boolean` | The one that is suggested, or the main step: the filled button, or a "Suggested" beside it. |

### Type QuestionAnswer

What a person answered.

| Prop | Type | |
| --- | --- | --- |
| `values` (required) | `string[]` | The options they chose: one, several with `multiple`, or none when they wrote something instead. |
| `text` (required) | `string` | What they wrote in their own words, or "". |

<!-- /parts -->
