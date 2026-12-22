# Heading

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Playfair Display headline in sentence case. It comes with the text helpers Eyebrow, Meta and Rule.

- `size` maps one-to-one to the headline type styles: `display`, `lg` (`headline-lg`), `md` (`headline`), `sm` (`headline-sm`) and `xs` (`headline-xs`). `as` sets the semantic level separately.
- Wrap one word in `<em>` for the italic emphasis used on the website.
- **Eyebrow**: the information label in capitals (`OUR VISION`, `ADVISENSE | OPERATIONAL RISK`).
- **Meta**: mono metadata such as dates (`2026 / 10 / 28`), sources and authors.
- **Rule**: a hairline divider, or `strong` for the black rule under panel headlines.
- **Text**: a paragraph of running text in the body style. Lines stop at 720px however wide the place is.
