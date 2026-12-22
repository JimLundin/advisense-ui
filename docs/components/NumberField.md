# NumberField

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A numeric input with − and + steppers. The arrow keys, Page Up and Page Down also step the value. Put it inside a Field.

- It uses the same frame as every text control, so focus, invalid, disabled and touch sizing match Input.
- Numbers are read and shown in the provider's `locale` (`strings={{ locale: "sv-SE" }}`), so "2,5" is two and a half in a Swedish app. Without one the locale is `en-GB`, where the comma groups thousands and "2,5" is read as 25. A `locale` on the field wins.
- Enter first applies what was typed, within `min` and `max`, and then submits, so the form sends the number on screen.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
