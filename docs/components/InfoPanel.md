# InfoPanel

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

The identity's signature device: a solid, square panel that holds headline, text and information on top of photography.

## Grounds (the guide's photo rule)
- **blue** or **green** over **black-and-white** photography.
- **white** over **colour** photography, because the image already brings colour.
- One accent per composition: never a green and a blue panel side by side on one page.

## Content, top to bottom
Optional eyebrow (`ADVISENSE | PRACTICE`), a Playfair headline (one `<em>` word allowed for italic emphasis), body text, then a black rule with a mono information line (`Advisense / Newsletter · 2027 / 01 / 28`) and/or up to two Buttons.

- Text on the panel is always black (`on-accent`), in both themes.
- `meta` takes one line or a list of lines; each gets a black rule, as on the guide's covers.
- `titleSize="lg"` is for heroes. Its headline and padding grow with the place it is in; the default `sm` is for panels within content.

## Parts and props

<!-- parts: InfoPanel -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### InfoPanel

The signature layout device: a solid, square panel holding headline, text and information, placed on photography.

| Prop | Type | |
| --- | --- | --- |
| `ground` | `"green" \| "blue" \| "white"` | green or blue over black-and-white photography; white over colour photography. |
| `eyebrow` | `string` | Small label above the title. |
| `title` (required) | `React.ReactNode` | Headline; may contain one <em> word. |
| `titleAs` | `"h1" \| "h2" \| "h3"` | The title's heading element, so the page outline stays in order. Default "h2". The look does not change. |
| `titleSize` | `"lg" \| "sm"` | Headline size: "lg" for heroes, "sm" (default) for panels in content. |
| `meta` | `string \| string[]` | Metadata line under the rule: "Advisense / Newsletter · 2027 / 01 / 28". |
| `actions` | `React.ReactNode` | Actions, usually one primary and one secondary Button. |

Also takes its element's HTML attributes.

<!-- /parts -->
