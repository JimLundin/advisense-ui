# Attachment

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

One file that goes along with something: with a message that was sent, or with one that is being written.

```tsx
<MessageBar label="Ask the assistant" onSend={ask}
  attachments={files.map((f) => <Attachment key={f.id} name={f.name} description={f.size} progress={f.progress} onRemove={() => remove(f.id)} />)} />
```

- `progress` while it is on its way, `error` when it did not arrive, in words that say what to do.
- `href` opens it. The whole box is the target, and the remove button stays one of its own.
- [FileUpload](FileUpload.md) is the place to add files in a form, and shows them with this part (`surface="none"`).
- Records of the app that an answer builds on are a [List](List.md), not Attachments.

## Parts and props

<!-- parts: Attachment -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Attachment

One file that goes along with something: with a message, or in the list of a FileUpload.

| Prop | Type | |
| --- | --- | --- |
| `name` (required) | `string` | File name with its ending, or the name of what goes along: "Contract-cloud.pdf". |
| `description` | `string` | One quiet line: the size, the kind, or who added it. |
| `icon` | `string` | Material Symbols name for what it is. Default "description", a document. |
| `progress` | `number` | 0 to 100 while it is on its way. Leave it out when it has arrived. |
| `error` | `string` | Why it did not arrive. |
| `href` | `string` | Address to open it at. |
| `onRemove` | `() => void` | Shows a remove button; called when it is pressed. |
| `surface` | `"outline" \| "none"` | "outline" (default) draws a box as wide as its content, to stand with others in a row; "none" is a row without one, as wide as its place. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
