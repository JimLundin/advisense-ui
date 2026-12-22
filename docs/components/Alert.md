# Alert

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Inline message on the page's own ground, with a thin outline, an icon and a bold title. A bar in the status colour marks its leading edge. Optional body, actions and dismiss.

| tone | bar | icon |
| --- | --- | --- |
| info | status-blue | info |
| success | status-green | check_circle |
| warning | status-yellow | warning |
| error | status-red | error |

- The title states what happened; the body says what to do next.
- Errors and warnings are announced immediately (`role="alert"`); info and success politely (`role="status"`).
- `actions` holds one small secondary Button, or a Link when it leads somewhere. It sits beside the text, or under it when there is no room:

```tsx
<Alert tone="warning" title="Review due in 5 days" actions={<Button variant="secondary" size="sm" href="/reviews/12">Open review</Button>} />
```

- When a dismissed alert held the focus, the focus stays in that part of the page, so the next Tab goes on from there.

## Parts and props

<!-- parts: Alert -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Alert

Inline message with an icon and a bar in the status colour. Errors and warnings use role="alert"; info and success are polite.

| Prop | Type | |
| --- | --- | --- |
| `tone` | `"info" \| "success" \| "warning" \| "error"` | What kind of message it is; sets the bar and the icon. Default "info". |
| `title` (required) | `string` | What happened, in a few words. |
| `onDismiss` | `() => void` | Shows a close button. |
| `actions` | `React.ReactNode` | What can be done about it: one small secondary Button, or a Link. |

Also takes its element's HTML attributes.

<!-- /parts -->
