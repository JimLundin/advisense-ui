# Toast

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

Brief, non-blocking messages, stacked bottom-right. The stack expands on hover or focus, and toasts can be swiped away.

```tsx
<Toaster />                     // once, near the app root
toast.add({ title: "Report saved", description: "Q3 risk review", type: "success" });
toast.add({ title: "Risk deleted", actionProps: { children: "Undo", onClick: undo } });
```

- `type`: `info`, `success`, `warning` or `error`, shown as a status dot. The title still carries the meaning.
- Use Alert, not a toast, for anything the user must act on.

- Inside an AppShell the toasts are placed in the shell, so they sit above its bottom bar. Elsewhere they go to the end of `<body>`.

- A toast closes when its action is taken: "Undo" does not stay on screen after undoing.

- In an AppShell, toasts sit above the bottom bar and above the floating primary action, so they never cover it.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
