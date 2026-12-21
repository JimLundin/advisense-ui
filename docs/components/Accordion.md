# Accordion and Collapsible

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Accordion** stacks sections in Playfair headings with hairline rules between rows. The + turns into × when a section is open. One section opens at a time, or several with `multiple`.

**Collapsible** shows and hides one region under a text trigger with a turning chevron.

- Panels animate their height and stay findable by the browser's find-in-page.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
