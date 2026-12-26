# NodeGraph

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Boxes joined by lines: how something goes from one step to the next, what depends on what, where data comes from. You give the boxes and the links. Where they stand is worked out here.

```tsx
<NodeGraph
  summary="A contract for a critical function needs an exit plan before it is signed"
  nodes={[
    { id: "start", label: "Contract expires", kind: "end" },
    { id: "critical", label: "Critical function?", kind: "decision" },
    { id: "plan", label: "Draft an exit plan" },
    { id: "renew", label: "Renew as before" },
  ]}
  links={[
    { from: "start", to: "critical" },
    { from: "critical", to: "plan", label: "Yes" },
    { from: "critical", to: "renew", label: "No" },
  ]}
/>
```

- **In an answer from a model** you need nothing more: [Markdown](Markdown.md) draws a flowchart written the way Mermaid writes it with this part.
- **On a page** where an agent shows its plan, how far it is or what it found, give it the boxes and links yourself. Update them as the work goes on.

*Demo: An agent at work, in "Engagements" (`npm run demo`).*

- **When not:** for amounts, use a [Chart](Chart.md). For steps that only follow each other, use a [Timeline](Timeline.md) or a numbered list, which are easier to read. For a form in steps, use [Steps](Steps.md).
- **`summary`** is required: the point of the graph in a sentence, as on Chart. Screen readers get it, and then every link as a list: "Critical function? to Draft an exit plan: Yes".
- **`kind`** says what a box is, and that decides its look: a `decision` has an outline and a sign, a `store` of data has a sign, an `end` is round. There are no other shapes and no colours to choose.
- **`state`** on a box says how far a piece of work has come, with the signs of a [Timeline](Timeline.md). `description` is a quiet second line, for what came of it.
- **`sources` and `details`** make a box one that can be pressed. `sources` puts their numbers in the box, as a [Citation](Citation.md) does in a text; `details` is anything more: Facts, a line of text, a link to a page. A press opens them beside the box, so that nothing on the page moves.
- **`value` and `onValueChange`** are for a box that changes something else on the page, such as a list under the graph. Then every box can be pressed. They work as on [Matrix](Matrix.md): the id of the chosen box, and null when it is let go. The chosen box gets a frame, and its lines stand out.
- **`groups`** are frames around boxes that belong together. A link can lead to a whole group.
- **Its own width.** It stands in the middle of its place. Leave out `direction` unless it means something: the lines then lead down or to the right, whichever makes the graph lower. In a narrower place the graph turns, then its boxes get narrower, then the whole is drawn up to 15% smaller. Only when that is not enough does it scroll sideways, in its own frame.
- **Size.** Boxes are as large as their words. Up to about twenty boxes read well. A larger subject is better as several graphs.
- **Keyboard:** the boxes that can be pressed are reached with Tab, in the order they are given. Boxes can't be moved.

## Parts and props

<!-- parts: NodeGraph -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### NodeGraph

Boxes joined by lines: how something goes from one step to the next, what depends on what, where data comes from. The app gives the
boxes and the links; where they stand is worked out here, for the room there is.

| Prop | Type | |
| --- | --- | --- |
| `summary` (required) | `string` | What the graph shows: the point of it, in a sentence, for those who can't see it. Required. The boxes and links follow it as a list that only screen readers get. |
| `nodes` (required) | `readonly GraphNode[]` | The boxes. More than about twenty are hard to read. |
| `links` (required) | `readonly GraphLink[]` | The lines between them. One to an id that isn't there is left out. |
| `groups` | `readonly GraphGroup[]` | Frames around nodes that belong together. |
| `direction` | `"up" \| "down" \| "right" \| "left"` | Where the lines lead when there is room. In a place that is too narrow for it, the graph turns by itself. Without it they lead down or to the right, whichever makes the graph lower where it stands. |
| `value` | `string \| null` | The id of the chosen box, when the app decides it. Null when none is. |
| `defaultValue` | `string \| null` | The box that is chosen at the start. |
| `onValueChange` | `(id: string \| null) => void` | Called with the id of the box that is pressed, and with null when it is let go. With it every box can be pressed; without it only those with `sources` or `details`, which open at the box. |

Also takes `id` and `data-` attributes.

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

### Type Source

What a text refers to by number, and the marks for it in the text. Knows nothing of how they are drawn.

| Prop | Type | |
| --- | --- | --- |
| `number` (required) | `number` | Its number, as the text refers to it: [2]. |
| `title` (required) | `string` | What it is called: the name of a document, a log, a rule. |
| `description` | `string` | What it says about the matter: a line from it, or what was found in it. |
| `meta` | `string` | Where or when it is from, in a few words: "Sign-in log, 14:05 UTC". |
| `href` | `string` | Its address. Its title is then a link. |

### Type GraphLink

| Prop | Type | |
| --- | --- | --- |
| `from` (required) | `string` | The id of the node it starts at, or of a group. |
| `to` (required) | `string` | The id of the node it leads to, or of a group. |
| `label` | `string` | A word or two on the line: "yes", "every night". |
| `arrow` | `"end" \| "both" \| "none"` | Which ends have an arrowhead. Default "end". |
| `dashed` | `boolean` | A dashed line, for a link that is weaker or only happens at times. |

### Type GraphGroup

| Prop | Type | |
| --- | --- | --- |
| `id` (required) | `string` | The id that nodes refer to. |
| `label` (required) | `string` | Its name, above the nodes in it. |
| `group` | `string` | The id of the group that this group stands in. |

<!-- /parts -->
