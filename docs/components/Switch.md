# Switch

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

An on/off setting that applies at once. On is a black track with a light-green knob, in both themes; in the dark theme the track is outlined in white.

- Use a Checkbox instead when the choice is only applied on submit.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Switch -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Switch

On/off toggle for settings that apply at once. On = black track, light-green knob in the public style, in both themes: on the dark
theme's white ink the knob would be 1.2:1, so the track is fixed black and the ink border outlines it.

| Prop | Type | |
| --- | --- | --- |
| `label` | `string` | Text beside the switch. Leave it out only where something else shows it (the title of a ListItem), and give an `aria-label`. |
| `hideFill` | `boolean` | Keeps it from the AI that fills in forms (`onFill`): whether it is on is not sent, and only the person changes it. For a whole group: `hideFill` on the Fieldset. |

Also takes the props of Base UI's `Switch.Root`.

<!-- /parts -->
