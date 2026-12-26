# Checkbox

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Square checkbox, black when checked. It supports the indeterminate state, for "select all" over a partly selected list.

- Use **CheckboxGroup** for several boxes that share one array value, inside a **Fieldset** with a legend.
- `description` adds a quiet second line.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Checkbox CheckboxGroup -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Checkbox

Square checkbox, black when checked; supports the indeterminate state.

| Prop | Type | |
| --- | --- | --- |
| `label` | `string` | Label beside the control. Omit only when the control is labelled elsewhere (then pass aria-label). |
| `hideFill` | `boolean` | Keeps it from the AI that fills in forms (`onFill`): whether it is on is not sent, and only the person changes it. For a whole group: `hideFill` on the Fieldset. |
| `description` | `string` | Quiet second line under the label. |

Also takes the props of Base UI's `Checkbox.Root`.

### CheckboxGroup

Holds several checkboxes that share one array value (pass `value` on each Checkbox).

<!-- /parts -->
