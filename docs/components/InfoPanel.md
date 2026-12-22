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
