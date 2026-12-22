# Hero

**Layer:** content. A slot, like Page: it adapts to the width it is given, not the window. See [How components compose](../composition.md).

Full-width photograph with an InfoPanel at the lower left, as in the website example in the guide.

- `image` must come from the Advisense image library: people & environments for people-led pages, abstract/forms for topic pages.
- `monochrome` (default true) gives a light-blue panel for black-and-white photos. Set it to false for colour photos, which get a white panel. Override the panel colour with `panel.ground` only to switch blue to green.
- The headline is an `h1`. Keep it under about ten words; one italic `<em>` word is allowed.
- One primary and one secondary Button at most.
- On phones the panel fills the width, so the photograph gets the space above it, a little more than half the width in height (page 25 of the guide). Choose images whose subject is in the upper half.

## Parts and props

<!-- parts: Hero -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Hero

Full-width photograph with an InfoPanel at the lower left, as on the website. On phones the panel fills the width, so
the photo gets about half the height for itself, above the panel (guide, page 25). A Hero is a slot: its gutters follow
the width it was given, and line up with a Page of the same width.

| Prop | Type | |
| --- | --- | --- |
| `image` (required) | `string` | Background photograph from the Advisense image library. |
| `monochrome` | `boolean` | Set for black-and-white photography: the panel then defaults to light-blue; colour photos default to white. |
| `panel` (required) | `Omit<InfoPanelProps, "ground"> & { ground?: PanelGround }` | The InfoPanel. Its ground follows the photo rule unless set. |

Also takes its element's HTML attributes.

<!-- /parts -->
