# Heading

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Playfair Display headline in sentence case. It comes with the text helpers Eyebrow, Meta and Rule.

- `size` maps one-to-one to the headline type styles: `display`, `lg` (`headline-lg`), `md` (`headline`), `sm` (`headline-sm`) and `xs` (`headline-xs`). `as` sets the semantic level separately.
- `ruled` draws a black line under the heading, for a heading that opens rows, a chart or a table. A [Section](Section.md) does this by itself.
- Wrap one word in `<em>` for the italic emphasis used on the website.
- **Eyebrow**: the information label in capitals, black with 0 tracking as in the guide (`OUR VISION`, `ADVISENSE | OPERATIONAL RISK`).
- **Meta**: mono metadata such as dates (`2026 / 10 / 28`), sources and authors.
- **Rule**: a hairline divider, or `strong` for the black rule under panel headlines.
- **Text**: a paragraph of running text in the body style. Lines stop at 720px however wide the place is.

## Parts and props

<!-- parts: Heading Text Eyebrow Meta Rule -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Heading

Playfair Display headline in sentence case. Wrap one word in <em> for the italic emphasis used on the website.

| Prop | Type | |
| --- | --- | --- |
| `size` | `"display" \| "lg" \| "md" \| "sm" \| "xs"` | Visual size, one of the headline type styles. Default "md". |
| `ruled` | `boolean` | Ink rule under the heading: it opens a block of rows, a chart or a table. |
| `as` | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6"` | Semantic level. Default h2. |

Also takes its element's HTML attributes.

### Text

A paragraph of body copy. It stops at a readable line length (720px) however wide its place is.

Also takes its element's HTML attributes.

### Eyebrow

Information label in capitals: "OUR VISION", "ADVISENSE | OPERATIONAL RISK".

Also takes its element's HTML attributes.

### Meta

Monospace metadata: dates (2026 / 10 / 28), sources, authors.

Also takes its element's HTML attributes.

### Rule

Horizontal rule. "strong" is the black rule under panel headlines; default is the hairline.

| Prop | Type | |
| --- | --- | --- |
| `strong` | `boolean` | The black rule under panel headlines instead of a hairline. |

Also takes its element's HTML attributes.

<!-- /parts -->
