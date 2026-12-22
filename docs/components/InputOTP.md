# InputOTP

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

One-time code entry with one square per character. Pasting fills every box. Even lengths get a separator in the middle.

- The boxes are 48px squares and narrow evenly when the row is shorter than the code (for example six characters on a 320px screen).

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: InputOTP -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### InputOTP

One-time code entry, one square per character, in Source Code Pro. Paste fills every box. The boxes narrow to share a row that is too short for them.

| Prop | Type | |
| --- | --- | --- |
| `length` (required) | `number` | Characters, usually 6. A separator is drawn in the middle for even lengths. |

Also takes the props of Base UI's `OTPField.Root`.

<!-- /parts -->
