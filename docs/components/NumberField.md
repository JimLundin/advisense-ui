# NumberField

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A numeric input with − and + steppers. The arrow keys, Page Up and Page Down also step the value. Put it inside a Field.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
