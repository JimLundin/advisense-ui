# Command

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

A search box over grouped actions. It is built on Base UI Autocomplete, with the first match always highlighted, so Enter runs it.

- **CommandDialog** is the ⌘K palette: Command in a dialog near the top of the screen. An app gives its search to [AppShell](AppShell.md) (`search`), which has the button and the shortcut. Use CommandDialog only for a palette of another kind.
- **`onAsk`** makes it a place to give work as well: what was written stands last in the list, under "Ask an agent", and Enter sends it when nothing else matched. Give it in every app where agents work. What is given there is kept as [feedback](../apps.md#agents-do-the-work), and what is only searched for is not.

```tsx
<CommandDialog open={open} onOpenChange={setOpen} placeholder="Find something, or say what you need done…" groups={groups} onAsk={(task) => give(task)} />
```

- Pass `groups` of `{ value, label, icon?, shortcut?, onClick }`.

- The hint row shows "Esc to close" only in **CommandDialog**; a Command placed in the page has nothing to close.

- Focus is shown on the whole search row, not as a ring around the bare input.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Command CommandDialog -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Command

Search box over grouped actions. Arrow keys move, Enter runs. Inline: use CommandDialog for the ⌘K palette.

| Prop | Type | |
| --- | --- | --- |
| `groups` (required) | `CommandGroup[]` | The actions, in groups. |
| `placeholder` | `string` | Text in the empty search box, and its accessible name. Default: the provider's "Search". |
| `emptyText` | `string` | Shown when nothing matches. Default: the provider's "No results." |
| `onAsk` | `(text: string) => void` | Takes what was written as work for an agent. It is then the last choice, under what was found, and the only one when nothing was. |
| `onDone` | `() => void` | Called after an item runs (CommandDialog uses it to close). |

Also takes `id` and `data-` attributes.

### CommandDialog

The command palette: Command in a dialog near the top of the screen. Bind ⌘K / Ctrl+K in the app.

| Prop | Type | |
| --- | --- | --- |
| `open` (required) | `boolean` | Whether the palette is open. The app owns this. |
| `onOpenChange` (required) | `(open: boolean) => void` | Called when the palette asks to open or close: after an action, Escape or a press outside. |
| `placeholder` | `string` | Text in the empty search box, and its accessible name. Default: the provider's "Search". |
| `groups` (required) | `CommandGroup[]` | The actions, in groups. |
| `emptyText` | `string` | Shown when nothing matches. Default: the provider's "No results." |
| `onAsk` | `(text: string) => void` | Takes what was written as work for an agent. It is then the last choice, under what was found, and the only one when nothing was. |

Also takes `id` and `data-` attributes.

### Type CommandGroup

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | Heading of the group. Each group needs its own. |
| `items` (required) | `CommandItem[]` | The actions in the group. |

### Type CommandItem

| Prop | Type | |
| --- | --- | --- |
| `value` (required) | `string` | Unique id of the action. |
| `label` (required) | `string` | What it does. The search matches this text. |
| `icon` | `string` | Material Symbols name. |
| `shortcut` | `string` | Keyboard shortcut hint, e.g. "⌘K". |
| `onClick` (required) | `() => void` | Runs the item, pressed or chosen with Enter. |

<!-- /parts -->
