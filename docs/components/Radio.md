# Radio

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

One choice of a few, in a **RadioGroup** inside a **Fieldset**. Arrow keys move between options.

- For two to five options. For more, use Select. To switch views, use ToggleGroup.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: RadioGroup Radio -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### RadioGroup

Exactly one choice of a few. Arrow keys move between options.

### Radio

One choice of a RadioGroup. Give it a `value`.

| Prop | Type | |
| --- | --- | --- |
| `label` | `string` | Label beside the control. Omit only when the control is labelled elsewhere (then pass aria-label). |
| `description` | `string` | Quiet second line under the label. |

Also takes the props of Base UI's `Radio.Root`.

<!-- /parts -->
