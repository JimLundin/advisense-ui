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

- **`options`** are the answers to choose from, two to four. In a yes or no they are verbs: "Send it", "Don’t send". Never "Yes" and "No". Give each a `description` when it needs a line on what it leads to.
- **`accent`** marks the one that is suggested. Set it only if there is a reason to prefer one.
- **`multiple`:** checkboxes, sent together with one button.
- **One's own words are always possible,** so don't add an option like "Other".
- **`onAnswer`** gets `{ values, text }`. Send both to the assistant as the answer. Words are not a yes: a step that needs approval goes ahead only on the option that approves it. Return a promise, and the option shows that it is on its way. If it fails, everything stays as it was, and the question says so at the buttons. Give `explain` to say why, and no toast or notice of your own.
- **Show exactly what will happen** as the children, not a summary: the [Facts](Facts.md) of a message, the [FileDiff](FileDiff.md) of a change, the [CodeBlock](Code.md) of a command.
- **`answer`** says what was decided, by whom and when. The question then folds to one line, which opens to show what it was about. Set `declined` when the answer was no, or came too late.
- It stays where it was asked. It does not cover the page, and the person can read on first. 

## Over a message box

In a [Page](Page.md) that ends with a [MessageBar](MessageBar.md), a Question needs nothing extra: it scrolls with the conversation, and where it meets the field the two become one box. The options are rows, the field is the last row ("Something else…"), and the button at its end sends the answer.

```tsx
<Page>
  <Message title="Assistant">I went through the reports.</Message>
  <Question title="Which reports first?" options={options} onAnswer={reply} answer={answered} />
  <MessageBar label="Ask the assistant" onSend={ask} />
</Page>
```

- **Put it straight in the Page, after the [Message](Message.md) it belongs to.** The last question of a conversation then lies against the field from the start. In a Message it does too, when nothing stands under it there: `actions` do.
- **Choosing is not sending.** A press on a row chooses, and brings the question to the field. "Continue" sends. A question with a single option has no rows: the button has its name ("Approve"), and one press answers.
- **Words go to the question they were begun for,** in `onAnswer`, also when the person scrolls away from it. The options are off as long as there are words. With `hideOwnWords` they go to the bar's `onSend` as a message, and the question stays open: for an approval, where a remark is not a yes.
- **A file goes with a message,** so with `attachments` in the bar the question stays open.
- **Several questions can wait.** Each is answered where it stands. When none is in sight, a button over the bar leads to the next one.
- **With a keyboard:** the arrow keys choose, Enter on the chosen one answers, and a button after the options leads to the field.
- **Where the two can't be one box** (a question in a Section or a side column, or a bar with `actionsAbove`) the Question is answered in its own box: buttons, or rows when an option has a `description`, and "In my own words". So it is without a MessageBar.

## Answers that stay in sight

When one question has to be in sight all the time, also while the person reads further up, put its `Answers` in the bar and give the Question neither `options` nor `onAnswer`. This takes room on every part of the page, so prefer the way above.

```tsx
const title = "Send the draft to Lars Holm?";
<Question icon="mail" title={title} answer={sent && `Sent by ${me}, ${time}`}>…</Question>
…
<MessageBar label="Ask the assistant" onSend={ask}
  actionsAbove={!sent && <Answers title={title} options={options} onAnswer={({ values }) => reply(values)} />} />
```

- **Only a button is an answer.** What is written goes to the bar's `onSend`. The app decides what it means: a question about the draft leaves the Question open; words that settle an open question become its `answer`.
- **While there is a message in the bar, the buttons are off,** and stay where they are. Otherwise someone who has written a reply presses "Send" to send it, and sends the draft.
- The `title` is that of the Question, because the Question may be scrolled away. Take the Answers out when it is answered.
- **The question and its answers share a line** where they fit, as a single answer does on a phone too. Else the answers stand under the question. The question gets two lines at most: keep it under 80 characters.
- **A label says by itself what it does:** "Approve", "Send the draft", never "OK".
- One open question at a time stands in the bar.

**Question, [Alert](Alert.md) or [Dialog](Dialog.md)?** A Question waits, and something goes on when it is answered. An Alert tells. A Dialog is for what the person started themselves and has to finish now.

## Parts and props

<!-- parts: Question Answers -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Question

Work that waits for a person: a step to approve, or something only they know. They choose one of the options, or answer in
their own words. Once it is answered, it says what the answer was. In a Page with a MessageBar it scrolls to the field and becomes one
box with it: the field is the last row, for something else, and the button beside it sends the answer.

| Prop | Type | |
| --- | --- | --- |
| `title` (required) | `string` | The question, as the person answers it: "Send this to Erik Hansen?", "Which period should I look at?". |
| `description` | `string` | What happens then, or why it is asked, in one line. |
| `icon` | `string` | Material Symbols name for what it is about: "mail", "terminal". Default "help". Not shown over the field of a MessageBar. |
| `children` | `React.ReactNode` | What it is about, exactly: Facts, a FileDiff, a CodeBlock. |
| `options` | `QuestionOption[]` | The answers to choose from, two to four. In a Page with a MessageBar they are rows to choose from, and a single one is named on the button of the bar. Elsewhere they are buttons on one line, the main one last, or rows when one has a description. |
| `multiple` | `boolean` | Several can be chosen, and are sent together. |
| `onAnswer` | `((answer: QuestionAnswer) => void) \| ((answer: QuestionAnswer) => PromiseLike<unknown>)` | Called with the answer: an option, or the person's own words, which they can always give instead. Return a promise to show that it is on its way. |
| `explain` | `(error: unknown) => string \| undefined` | Says in the person's words why an answer did not come through, when the promise of `onAnswer` is rejected. It stands at the buttons. Without it, or when it gives undefined: "That did not work. Try again." |
| `hideOwnWords` | `boolean` | What a person writes is not an answer to this. With a MessageBar it goes to the bar's `onSend` as a message, and the question stays open. Elsewhere it leaves out "In my own words". |
| `actions` | `React.ReactNode` | In the box for one's own words, under the text: a Dictation. With a MessageBar the bar has it. |
| `answer` | `string` | What was answered, and by whom: "Sent by Anna Lindqvist, 10:06". The question then folds to one line, and opens to show what it was about. |
| `declined` | `boolean` | The answer was no, or none came in time. |

Also takes `id` and `data-` attributes.

### Answers

An open Question with its answers as buttons, in the box of a MessageBar (`actionsAbove`), where they stay in sight while
the person reads. The field under them is for one's own words. While there is a message in it, and for a second after it is
sent, the answers are off, so that nobody approves something when they meant to send what they wrote.

| Prop | Type | |
| --- | --- | --- |
| `title` (required) | `string` | The question they answer, in the words of the Question: "Send the draft to Lars Holm?". Shown, because the Question itself may be scrolled away. |
| `options` (required) | `QuestionOption[]` | The answers to choose from, the main one last. Two or three with a short label. A `description` is not shown here. |
| `onAnswer` (required) | `NonNullable<QuestionProps["onAnswer"]>` | Called with the option, in the same form as from a Question. `text` is always "": words come from the MessageBar's `onSend`. Return a promise to show that it is on its way. |
| `explain` | `QuestionProps["explain"]` | Says why an answer did not come through, as on a Question. |

Also takes `id` and `data-` attributes.

### Type QuestionOption

One way to answer a Question.

| Prop | Type | |
| --- | --- | --- |
| `value` (required) | `string` | What `onAnswer` reports. |
| `label` (required) | `string` | The answer in a few words, a verb where something will happen: "Send", "Don’t send", "Ask Erik first". |
| `description` | `string` | What it leads to, in one line. |
| `accent` | `boolean` | The one that is suggested, or the main step: a "Suggested" beside it in a row, or the filled button. |

### Type QuestionAnswer

What a person answered.

| Prop | Type | |
| --- | --- | --- |
| `values` (required) | `string[]` | The options they chose: one, several with `multiple`, or none when they wrote something instead. |
| `text` (required) | `string` | What they wrote in their own words, or "". |

<!-- /parts -->
