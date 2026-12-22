# Switch

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

An on/off setting that applies at once. On is a black track with a light-green knob, in both themes; in the dark theme the track is outlined in white.

- Use a Checkbox instead when the choice is only applied on submit.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
