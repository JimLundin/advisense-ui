# Textarea

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Multi-line text in the same square box as Input. It resizes vertically. Put it inside a Field.

`actions` is a line under the text, inside the box: a [Dictation](Dictation.md), to speak instead of typing, or an icon-only ghost Button.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Textarea -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Textarea

Multi-line text input in the same box as Input.

| Prop | Type | |
| --- | --- | --- |
| `actions` | `React.ReactNode` | Under the text, inside the box: a Dictation, or icon-only ghost Buttons. |

Also takes its element's HTML attributes.

<!-- /parts -->
