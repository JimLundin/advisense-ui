# Slider

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Pick a value, or a range (pass an array), on a scale. The label and current value sit above the track. Inside a **Field**, leave `label` out: the Field's label names the slider, and only the value is shown above the track. On touch screens the thumb is 24px and the track takes presses across a 48px band.

The value above the track is written in the provider's `locale`; a `locale` on the Slider wins.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Slider -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Slider

Pick a value or a range on a scale. Black track fill, square-cornered thumb in ink.

| Prop | Type | |
| --- | --- | --- |
| `label` | `string` | Accessible name; shown above the track with the current value. Inside a Field, leave it out: the Field's label names the slider. |
| `showValue` | `boolean` | Shows the value on the right of the label. Default true. |

Also takes the props of Base UI's `Slider.Root`.

<!-- /parts -->
