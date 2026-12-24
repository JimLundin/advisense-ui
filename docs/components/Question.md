# Question

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Work that waits for a person: a step to approve, or something only they know.

```tsx
<Question icon="mail" title="Send the draft to Lars Holm?" description="Nothing is sent until you press Send."
  answer={sent && `Sent by ${me}, ${time}`}
  actions={<><Button size="sm" variant="ghost" onClick={decline}>Don’t send</Button><Button size="sm" onClick={send}>Send</Button></>}>
  <Facts items={[{ label: "To", value: "lars.holm@nordicbank.example" }]} />
</Question>
```

- **Show exactly what will happen,** not a summary: the [Facts](Facts.md) of a message, the [FileDiff](FileDiff.md) of a change, the [CodeBlock](Code.md) of a command.
- **A question with a choice** has a [RadioGroup](Radio.md), Checkboxes or an Input as its children, and one button to answer.
- **`actions`** are verbs, the main one last: "Don’t send", "Send". Never "Yes" and "No".
- **`answer`** says what was decided, by whom and when. The question then folds to one line, which opens to show what it was about. Set `declined` when the answer was no, or came too late.
- It stays where it was asked. It does not cover the page, and the person can read on, or write something else, first.

**Question, [Alert](Alert.md) or [Dialog](Dialog.md)?** A Question waits, and something goes on when it is answered. An Alert tells. A Dialog is for what the person started themselves and has to finish now.

## Parts and props

<!-- parts: Question -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Question

Work that waits for a person: a step to approve, or something only they know. Once it is answered, it says what the answer was.

| Prop | Type | |
| --- | --- | --- |
| `title` (required) | `string` | The question, as the person answers it: "Send this to Erik Hansen?". |
| `description` | `string` | What happens then, or why it is asked, in one line. |
| `icon` | `string` | Material Symbols name for what it is about: "mail", "terminal". Default "help". |
| `children` | `React.ReactNode` | What it is about, exactly (Facts, a FileDiff, a CodeBlock), or the ways to answer it (a RadioGroup, an Input). |
| `actions` | `React.ReactNode` | The answers: small Buttons, the main one last. A button whose handler returns a promise shows that it is working by itself. |
| `answer` | `string` | What was answered, and by whom: "Sent by Anna Lindqvist, 10:06". The question then folds to one line, and opens to show what it was about. |
| `declined` | `boolean` | The answer was no, or none came in time. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
