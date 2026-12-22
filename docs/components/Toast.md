# Toast

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

Brief, non-blocking messages, stacked bottom-right. The stack expands on hover or focus, and toasts can be swiped away.

```tsx
<Toaster />                     // once, anywhere in the app
toast.add({ title: "Report saved", description: "Q3 risk review", type: "success" });
toast.add({ title: "Risk deleted", actionProps: { children: "Undo", onClick: undo } });
```

- `type`: `info`, `success`, `warning` or `error`, shown as a status dot. The title still carries the meaning.
- Use Alert, not a toast, for anything the user must act on.

- Toasts are drawn above everything, an open dialog included, and their action can be used while the dialog stays open. They find the AppShell on the page by themselves, so Toaster can be in it or beside it.

- A toast closes when its action is taken: "Undo" does not stay on screen after undoing.

- In an AppShell, toasts sit above the bottom bar and above the floating primary action, so they never cover it.

- After its action, the focus goes back to where it was before the person entered the toasts.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Toaster -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Toaster

Render once, anywhere in the app: in AppShell or beside it. Toasts stack bottom-right, above everything, an open
dialog included, and expand on hover or focus. On phones they sit above the shell's bottom bar and floating action.

| Prop | Type | |
| --- | --- | --- |
| `limit` | `number` | How many toasts show at once. Default 3. |
| `timeout` | `number` | Milliseconds before a toast leaves. Default 5000. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
