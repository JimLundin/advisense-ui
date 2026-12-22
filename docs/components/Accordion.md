# Accordion and Collapsible

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Accordion** stacks sections in Playfair headings with a black line on top and hairline rules between rows. The + turns into × when a section is open. One section opens at a time, or several with `multiple`.

**Collapsible** shows and hides one region under a text trigger with a turning chevron.

- Panels animate their height.
- Blocks in an AccordionContent are spaced as in a Section. Loose text stays one paragraph.
- A closed panel stays mounted, so what was typed in it is kept. `keepMounted={false}` on the content opts out; `hiddenUntilFound` lets the browser's find-in-page open it. In a Form, fields in closed sections are validated too; a failed submit opens the section with the first field at fault.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
