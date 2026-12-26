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
| A graph: a code block marked `mermaid` that holds a flowchart | [NodeGraph](NodeGraph.md) |
| A number in square brackets: [1], [^1], [1, 3] | [Citation](Citation.md), when that source is known |
| Lists, tasks, quotes | Its own |

- **The text is not trusted.** HTML in it is shown as text and never run. A link leads to the web, to mail, to a phone number or into the app; any other is only its words. A picture is shown as a link and is not fetched, because its address could carry what was said in the conversation to a stranger.
- **`busy`** is for text that comes piece by piece: bold, code and links that have begun are drawn as if they had ended, so no signs flicker. Only the last block is drawn again. The dots come from the [Message](Message.md) around it.
- **Graphs.** Models write a graph of boxes and lines as a Mermaid flowchart. Tell yours that it may. Boxes, words on lines, dashed lines, groups and direction are read; colours, classes, links and scripts in it are left out. Another kind of Mermaid drawing, a flowchart with a fault in it and one with more than 60 boxes or 120 lines are shown as their text, because a graph with a part missing would say something else. While a graph is being written there is one quiet line in its place. Its name for screen readers is its `title` or `accTitle`, so ask the model for one.
- <a id="sources"></a>**Sources.** Give what the text builds on as `sources`, and tell the model to write their numbers in square brackets after the words: `The move was planned [2][4].` Numbers beside each other become one mark, which opens them all. A number without a source stays as it was written. Without `sources`, `[1](https://…)` and an address at the end of the text (`[1]: https://… "Title"`) work too.
- **In a graph** a number in the words of a box, `A["Move planned [2]"]`, makes it a box that opens that source. The words have to stand in quotes. `getNodeDetails` gives a box more to open, by its id. Give it a function that stays the same between renders.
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
| `sources` | `readonly Source[]` | What the text refers to by number. Where it says [1], [^1] or [1, 3] there is a small mark that opens the source, also in the boxes of a graph. |
| `getNodeDetails` | `(node: GraphNode) => React.ReactNode` | What a press on a box of a graph in the text opens, beside its sources: text, Facts, a link. Undefined for a box without. |

Also takes `id` and `data-` attributes.

### Type Source

What a text refers to by number, and the marks for it in the text. Knows nothing of how they are drawn.

| Prop | Type | |
| --- | --- | --- |
| `number` (required) | `number` | Its number, as the text refers to it: [2]. |
| `title` (required) | `string` | What it is called: the name of a document, a log, a rule. |
| `description` | `string` | What it says about the matter: a line from it, or what was found in it. |
| `meta` | `string` | Where or when it is from, in a few words: "Sign-in log, 14:05 UTC". |
| `href` | `string` | Its address. Its title is then a link. |

### Type GraphNode

| Prop | Type | |
| --- | --- | --- |
| `id` (required) | `string` | The id that links and groups refer to. |
| `label` (required) | `string` | The words in the box. Keep them to a few: the box grows with them. A line break is kept. |
| `description` | `string` | What came of it or what it is about, in a few quiet words under the label: "14 contracts". |
| `state` | `"suggested" \| "waiting" \| "asking" \| "running" \| "done" \| "flagged" \| "skipped" \| "failed" \| "stopped"` | How far it has come, when the graph shows work that is going on: the same states and signs as on a TimelineItem. |
| `kind` | `"step" \| "decision" \| "store" \| "end"` | What it is: a "step" (default), a "decision" with several ways on, a "store" of data, or an "end", which is also where it starts. |
| `group` | `string` | The id of the group it stands in. |
| `sources` | `readonly Source[]` | What it builds on. Their numbers stand in the box, and a press on it opens them there. |
| `details` | `ReactNode` | More about it: text, Facts, a link to its page. A press on the box opens it there. |

<!-- /parts -->
