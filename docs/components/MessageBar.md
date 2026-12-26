# MessageBar

**Layer:** content. Adapts to the Page (the slot) it is in, not the window. See [How components compose](../composition.md).

The box to write in under a conversation: messages, comments, a chat with an assistant. Put it last in the [Page](Page.md) that holds the conversation, directly in it, and show the messages as [Messages](Message.md), or as [Entries](Entry.md) when several people write.

```tsx
<Page titleAs="h2" title="Missing board resolution">
  {messages.map((m) => <Entry key={m.id} leading={<Avatar name={m.from} />} title={m.from} meta={m.time}>{m.text}</Entry>)}
  <MessageBar label="Reply to Lars Holm" onSend={(text) => post(text)}
    actions={<Button variant="ghost" icon="attach_file" aria-label="Attach a file" />} />
</Page>
```

- **It stays at the foot of its place** at every size: above the navigation bar on a phone, at the bottom of a SplitView pane on a desktop. With few messages it is at the foot too. The conversation scrolls behind it.
- **A conversation opens at its newest message** and follows new ones as long as the person is at the end. Someone who has scrolled up to read stays there, also when a phone is turned or a foldable opened, until they send a message of their own: then the conversation goes to it. Give the Page a `key` for each conversation.
- **The page is one column,** as wide as the box (704px at most), so what one reads and where one answers have the same edges. A `width="narrow"` page stays narrow.
- **It grows with the text,** from one line to 160px (80px on a short screen), and then scrolls.
- **Enter sends** where there is a mouse, and Shift+Enter starts a new line. On touch screens Enter is a new line and the button sends.
- **Return a promise from `onSend`** to show that the message is being sent. The text leaves the box when the promise is done. If it fails, the text stays and nothing is lost: say why in a [toast](Toast.md).
- **Back to the newest:** a round button above the bar shows while someone reads further up.
- **Files:** `attachments` holds an [Attachment](Attachment.md) for each file that goes along, in a line above the box. With one of them a message can be sent without words. Empty it when `onSend` is called.
- **A question that is open:** a [Question](Question.md#over-a-message-box) in the same Page becomes one box with the bar where they meet, without anything to set. The field then takes "Something else…", and the button sends the answer.
- **A question that has to stay in sight:** put its [Answers](Question.md#answers-that-stay-in-sight) in `actionsAbove`. The bar is then one bigger box: the question, its answers, and the field under them as the free one. Question and answers share a line where they fit. The answers are off while there is a message, and for a second after it is sent, so a second press on Send is not a yes. A Button of your own stays on, so use Answers also for a single Approve.
- **A message to one of two places** (this question, or a new task): a [ToggleGroup](Toggle.md) in `actionsAbove`. The app then changes `label`, `value` and `onSend`. It takes a line of its own, so a button elsewhere on the page is often better.
- **`opensAtTop`** is for a page that one question fills, with the bar under it: it opens at its title, not at its end.
- **Stopping an answer:** give `onStop` while an assistant works. A stop button takes the place of the send button, and stands beside it once there is text: someone can write on without waiting.
- **Speaking instead of typing:** put a [Dictation](Dictation.md) in `actionsAfter`. While someone speaks the bar belongs to the recording: it takes the place of an empty box, and a line of its own under one with text in it.
- **More than one line on a phone:** the words then get the whole width, with the buttons under them, until the field is empty again. Where the buttons take little of the width, they stay beside the words.
- **Keep the `label` short,** two to four words: it stands in one line on a phone beside up to three buttons. A longer one ends in an ellipsis.
- **Drafts:** the bar keeps the text itself, and loses it when it leaves the screen. To keep a draft for each conversation, own it with `value` and `onValueChange`.
- A page with a MessageBar has its main action already: pass `null` as AppShell's `primaryAction` there, as with an [ActionBar](ActionBar.md). They don't go in the same Page.
- It is not printed.

**MessageBar or [Textarea](Textarea.md)?** A Textarea is one field of a form that is saved with the rest. A MessageBar sends by itself.

## A page to give work

A MessageBar also ends a page without messages: a start page, or one that only asks "What do you need done?". What is written there is a task for an agent, or a remark, which is answered on the same page. All of it is kept as [feedback](../apps.md#agents-do-the-work). Set `opensAtTop`, name the box after what it takes ("Ask, or say anything") and go to the page of the work once it is sent. See [Agents do the work](../apps.md#agents-do-the-work).

```tsx
<Page title="For you">
  <Section title="Review and decide"><List label="Review and decide">…</List></Section>
  <MessageBar opensAtTop label="Ask, or say anything" onSend={(text) => tell(text)} actionsAfter={<Dictation {...recorder} />} />
</Page>
```

## Parts and props

<!-- parts: MessageBar -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### MessageBar

The box to write in under a conversation, as the last thing in a Page. It stays at the foot of the Page's place at every
size, above the navigation bar, and the conversation scrolls behind it. It starts as one line and grows with the text.
An open Question that scrolls to it becomes one box with it: what is written, and the button at its end, then answer the question.
With a keyboard and mouse Enter sends and Shift+Enter starts a new line; on touch screens Enter is a new line.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What is written here: "Reply to Nordic Bank". Shown in the empty box, and its accessible name. |
| `onSend` (required) | `((text: string) => void) \| ((text: string) => PromiseLike<unknown>)` | Called with the text, without the space around it. Return a promise to show that it is being sent; if it fails, the text stays in the box and the app says why, in a toast for example. |
| `sendLabel` | `string` | Accessible name of the send button. Default: the provider's "Send". |
| `actions` | `React.ReactNode` | Before the box: an icon-only ghost Button, to attach a file. |
| `actionsAfter` | `React.ReactNode` | After the box, before the send button: a Dictation. |
| `actionsAbove` | `React.ReactNode` | At the top of the box, with the field under it: the Answers to the question that is open, or a ToggleGroup for whom the message is to. |
| `value` | `string` | The text, owned by the app: to keep a draft for each conversation. |
| `onValueChange` | `(value: string) => void` | Called with the text on every change, and with "" once it is sent. |
| `attachments` | `React.ReactNode` | Files that go along with the next message: Attachments with `onRemove`, in a line above the box. With one of them, a message can be sent without words. |
| `onStop` | `() => void` | Given while someone answers (an assistant that works): shows a button that stops them. A message can still be sent. |
| `opensAtTop` | `boolean` | Opens the page at its top and not at its newest message: where one thing to read and decide fills the page, and the messages under it are few. A message of one's own still goes to the end. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
