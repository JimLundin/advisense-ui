# DeadEnd

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A whole page for when one can't go on. It says why, in the same words in every app, and has a way out.

```tsx
<AppShell title="Payroll" homeHref={home} apps={apps} account={me}>
  <DeadEnd kind="noAccess" description="Erik Holm can give you access." />
</AppShell>
```

| `kind` | When | Ways out |
| --- | --- | --- |
| `noAccess` | This person may not open the app or the page | Home |
| `notFound` | There is no such page | Home |
| `error` | The app broke: the router's error page, an error boundary | Try again, Home |

- "To Home" shows inside an AppShell that has `apps`, and leads to its `homeHref`.
- Say in `description` who can give access. That is what the person needs.
- When only a part of the page is missing, use [Loaded](Loaded.md) or [Empty](Empty.md) in that place.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: DeadEnd -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### DeadEnd

A whole page for when one can't go on. It says why, in the same words in every app, and always has a way out: Home, where the AppShell around it leads there.

| Prop | Type | |
| --- | --- | --- |
| `kind` (required) | `"noAccess" \| "notFound" \| "error"` | Why one can't go on: this person may not open it ("noAccess"), there is no such page ("notFound"), or the app broke ("error"). Sets the icon and the words. |
| `title` | `string` | Other words than the usual ones, when the page knows more: "Payroll isn’t open to you". |
| `description` | `string` | What to do about it: who can give access, what still works. |
| `onRetry` | `() => void \| PromiseLike<unknown>` | Tries again. For "error" it loads the page again when nothing is given. |
| `actions` | `React.ReactNode` | Other ways on, before the one to Home: one Button. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
