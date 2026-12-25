# Accordion and Collapsible

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Accordion** stacks sections in Playfair headings with a black line on top and hairline rules between rows. The + turns into × when a section is open. One section opens at a time, or several with `multiple`.

**Collapsible** shows and hides one region under a text trigger with a turning chevron. `CollapsibleTrigger` with `variant="row"` makes a whole line the target, whatever is in it, with the chevron at its end.

- Panels open and close smoothly ([Motion](../motion.md)).
- Blocks in an AccordionContent are spaced as in a Section. Loose text stays one paragraph.
- A closed panel stays mounted, so what was typed in it is kept. `keepMounted={false}` on the content opts out; `hiddenUntilFound` lets the browser's find-in-page open it. In a Form, fields in closed sections are validated too; a failed submit opens the section with the first field at fault.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Accordion AccordionItem AccordionTrigger AccordionContent Collapsible CollapsibleTrigger CollapsibleContent -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Accordion

Stacked sections that open one at a time (or several, with `multiple`). Hairline rules between rows.

Also takes the props of Base UI's `Accordion.Root`.

### AccordionItem

One section: an AccordionTrigger and an AccordionContent. Give it a `value` to open it from the app.

Also takes the props of Base UI's `Accordion.Item`.

### AccordionTrigger

The row heading. Renders an h3 with the toggle button inside.

Also takes the props of Base UI's `Accordion.Trigger`.

### AccordionContent

The section's content. It stays mounted while closed, so what was typed in it is kept; `keepMounted={false}` opts out. Blocks in it are spaced as in a Section.

Also takes the props of Base UI's `Accordion.Panel`.

### Collapsible

One part that opens and closes, without the rules of an Accordion. Holds a CollapsibleTrigger and a CollapsibleContent.

Also takes the props of Base UI's `Collapsible.Root`.

### CollapsibleTrigger

What one presses to open and close: a label with a chevron that turns, or a whole line. Pass `render={<Button …/>}` for a button trigger.

| Prop | Type | |
| --- | --- | --- |
| `variant` | `"text" \| "row"` | "text" (default) is a short label after a chevron. "row" makes a whole line the target, whatever is in it, with the chevron after it. |

Also takes the props of Base UI's `Collapsible.Trigger`.

### CollapsibleContent

The part that opens and closes. Kept mounted, as AccordionContent.

Also takes the props of Base UI's `Collapsible.Panel`.

<!-- /parts -->
