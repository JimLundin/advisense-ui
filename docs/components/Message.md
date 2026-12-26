# Message

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

One turn in a conversation between two: the one who reads and the one who answers, a person or an assistant.

```tsx
<Page title="Assistant" width="narrow">
  <Message own title="Anna Lindqvist" meta="10:04" attachments={<Attachment name="Register.xlsx" />}>Which contracts have no exit plan?</Message>
  <Message title="Assistant" meta="10:06" actions={<CopyButton value={answer} label="Copy the answer" />}>
    <Activity state="done" label="Read 14 contracts" seconds={67}><Timeline>…</Timeline></Activity>
    <Markdown text={answer} />
    <Question title="Send the draft to Lars Holm?" actions={…} />
  </Message>
  <MessageBar label="Ask the assistant" onSend={ask} />
</Page>
```

- **`own`** is for what the person who reads wrote: a filled box at the end side. The answer has no box and the whole width, so that a table, the steps or a question fits in it, on a phone too.
- **`title`** says who it is. It is read by screen readers and not shown, because the side and the shape say it already.
- **`busy`** while it is being written: three dots at its end. `meta` and `actions` come when it is whole, and that is announced.
- **`actions`** stand under it, always in sight: a [CopyButton](Code.md), a few small ghost Buttons.
- Whatever comes goes inside, in the order it came. See [Conversations](../conversations.md).

**Message or [Entry](Entry.md)?** A Message is for two. When several people write, each needs a picture and a name in sight: use Entries.

## Parts and props

<!-- parts: Message -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Message

One turn in a conversation between two: the one who reads and the one who answers, a person or an assistant. Their own
words stand in a box at the end side. The answer has the whole width and no box, so that tables, steps and questions fit in it.

| Prop | Type | |
| --- | --- | --- |
| `title` (required) | `string` | Who says it: "Assistant", "Anna Lindqvist". Read by screen readers; on screen the side and the shape say it. |
| `own` | `boolean` | Written by the person who reads: a filled box at the end side. |
| `meta` | `React.ReactNode` | When: a time, a date, or an Age. Under the message, in quiet text. |
| `actions` | `React.ReactNode` | What can be done with it, under it: a CopyButton, small ghost Buttons. |
| `attachments` | `React.ReactNode` | What was sent along: Attachments. They stand above the words. |
| `busy` | `boolean` | It is still being written: three dots stand at its end. When it is whole, that is announced. |
| `children` | `React.ReactNode` | What is said. Text, or blocks: an Activity, a Markdown, a Question, a List. |

Also takes its element's HTML attributes.

<!-- /parts -->
