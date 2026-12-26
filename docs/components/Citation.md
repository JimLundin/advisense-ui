# Citation

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A small mark in a line of text that says what the words before it build on. A press opens the sources where one reads.

```tsx
const sources = [
  { number: 1, title: "Sign-in log", description: "41 sign-ins between 02:10 and 02:52.", meta: "14:05 UTC", href: "/logs/3117" },
  { number: 2, title: "Change request 2208", href: "/changes/2208" },
];

<Markdown text="The move was planned [2], and the first sign-in came ten minutes later [1][2]." sources={sources} />
<Text>The move was planned<Citation sources={[sources[1]]} />.</Text>
```

- **In an answer from a model** you need no Citation: give [Markdown](Markdown.md#sources) the `sources`, and tell the model to write their numbers in square brackets.
- **Several sources for the same words** go in one Citation. They are one mark, "1–3, 5", and open together, so that nobody has to hit one small number among others.
- **It never makes a line taller.** On a touch screen it can be pressed a little beside itself.
- **`description`** is what the source says about the matter, so that one need not leave the text to check it. `href` makes the title a link to all of it.
- **The list of all sources** at the end of a report is a [List](List.md) with `numbered`, in the order of their numbers.
- **When not:** for a word that is a link by itself, use [Link](Link.md). For an explanation of a word, use a [Popover](Popover.md).

## Parts and props

<!-- parts: Citation -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Citation

A small mark in a line of text that says what the words before it build on. A press opens the sources where one reads.
It never makes the line taller. In a Markdown text you don't need it: give that its `sources`.

| Prop | Type | |
| --- | --- | --- |
| `sources` (required) | `readonly Source[]` | What the words before it build on. Several stand in one mark and open together. |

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

<!-- /parts -->
