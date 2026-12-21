# Checkbox

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Square checkbox, black when checked. It supports the indeterminate state, for "select all" over a partly selected list.

- Use **CheckboxGroup** for several boxes that share one array value, inside a **Fieldset** with a legend.
- `description` adds a quiet second line.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
