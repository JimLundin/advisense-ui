# Markdown

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Text written in Markdown, drawn with the library's own parts: what a model answers, a note, a description from another system.

```tsx
<Markdown text={answer} busy={!whole} titleAs="h3" />
```

| In the text | Drawn with |
| --- | --- |
| Paragraphs, links | [Text, Link](Link.md) |
| Headings | [Heading](Heading.md), small, and from the third level bold text |
| Tables | [Table](Table.md), `variant="data"`, which stacks when narrow |
| Code | [Code, CodeBlock](Code.md) |
| Lists, tasks, quotes | Its own |

- **The text is not trusted.** HTML in it is shown as text and never run. A link leads to the web, to mail, to a phone number or into the app; any other is only its words. A picture is shown as a link and is not fetched, because its address could carry what was said in the conversation to a stranger.
- **`busy`** is for text that comes piece by piece: bold, code and links that have begun are drawn as if they had ended, so no signs flicker. Only the last block is drawn again. The dots come from the [Message](Message.md) around it.
- `titleAs` is the element of its highest heading. Set it so that the page outline stays in order.
- Don't write your own texts in Markdown to get a look. Use the parts themselves.

## Parts and props

<!-- parts: Markdown -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Markdown

Text written in Markdown, drawn with the library's own parts: headings, lists, tables, code and links. HTML in it is shown as
text, a picture as a link to it, and a link that is not to the web, to mail or into the app is only its words.

| Prop | Type | |
| --- | --- | --- |
| `text` (required) | `string` | The text, as Markdown: what a model answers, a note, a description from another system. |
| `titleAs` | `"h2" \| "h3" \| "h4"` | The heading element of its highest heading, so the page outline stays in order. Lower ones follow. Default "h2". The look does not change. |
| `busy` | `boolean` | The text is still being written: bold, code and links that have begun but not ended are drawn as if they had. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
