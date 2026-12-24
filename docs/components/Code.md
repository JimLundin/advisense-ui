# Code

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Text from a machine: a name in a sentence, a block of code, what a program answered.

```tsx
<Text>Set <Code>max_age</Code> to 30.</Text>
<CodeBlock title="Answer" code={JSON.stringify(result, null, 2)} />
<CopyButton value={answer} label="Copy the answer" />
```

- **`CodeBlock` wraps long lines,** as [FileDiff](FileDiff.md) does, so nothing scrolls sideways on a phone. It shows 16 lines and a button for the rest; `lines` changes how many. Everything is copied, also what is not shown.
- `title` says what it is: a file name, a language, "Asked for". Leave it out for a single line.
- There are no colours for the grammar of the code. A change to a file is a [FileDiff](FileDiff.md).
- **`CopyButton`** shows a tick for two seconds and says "Copied" to a screen reader. If the browser refuses, it says that. Give it a `label` when a page has several.

## Parts and props

<!-- parts: Code CodeBlock CopyButton -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Code

A name, a value or a command inside a line of text.

Also takes `id` and `data-` attributes.

### CodeBlock

Text from a machine, in the code typeface with its line breaks kept. Long lines go on below themselves, so nothing scrolls sideways.

| Prop | Type | |
| --- | --- | --- |
| `code` (required) | `string` | The text, as it is: code, a command, what a program answered. |
| `title` | `string` | What it is, above it: a file name, a language, "Answer". |
| `lines` | `number` | How many lines show before a button for the rest. Default 16. |

Also takes `id` and `data-` attributes.

### CopyButton

Copies a text, and shows for two seconds that it did.

| Prop | Type | |
| --- | --- | --- |
| `value` (required) | `string \| (() => string)` | What is copied. A function is called on the press, for a text that is long to put together. |
| `label` | `string` | Accessible name. Say what is copied when there are several on a page: "Copy the answer". Default: the provider's "Copy". |

Also takes `id` and `data-` attributes.

<!-- /parts -->
