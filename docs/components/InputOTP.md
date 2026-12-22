# InputOTP

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

One-time code entry with one square per character. Pasting fills every box. Even lengths get a separator in the middle.

- The boxes are 48px squares and narrow evenly when the row is shorter than the code (for example six characters on a 320px screen).

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
