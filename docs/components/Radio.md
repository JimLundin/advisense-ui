# Radio

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

One choice of a few, in a **RadioGroup** inside a **Fieldset**. Arrow keys move between options.

- For two to five options. For more, use Select. To switch views, use ToggleGroup.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
