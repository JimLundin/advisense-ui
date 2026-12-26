# DropdownMenu, ContextMenu and Menubar

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

A list of actions under a trigger. Arrow keys move, type-ahead jumps and Escape closes.

- Items: DropdownMenuItem (`icon`, `shortcut`, `destructive`), DropdownMenuLinkItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup with DropdownMenuRadioItem, and submenus (DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent).
- **DropdownMenuGroup** takes a `label` for its small upper-case heading.
- **ContextMenu** opens the same content at the pointer on right-click or long-press.
- **Menubar** holds File, Edit and View menus for document-style tools.
- A menu taller than the room on the screen scrolls.
- Destructive items are red and go last, after a separator.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: DropdownMenu DropdownMenuTrigger DropdownMenuContent DropdownMenuItem DropdownMenuLinkItem DropdownMenuCheckboxItem DropdownMenuRadioGroup DropdownMenuRadioItem DropdownMenuGroup DropdownMenuSeparator DropdownMenuSub DropdownMenuSubTrigger DropdownMenuSubContent ContextMenu ContextMenuTrigger ContextMenuContent Menubar MenubarTrigger -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### DropdownMenu

Root: holds a DropdownMenuTrigger and a DropdownMenuContent.

Also takes the props of Base UI's `Menu.Root`.

### DropdownMenuTrigger

Opens the menu. Pass `render={<Button …/>}`.

Also takes the props of Base UI's `Menu.Trigger`.

### DropdownMenuContent

The menu list. Keyboard: arrows move, type-ahead jumps, Escape closes.

| Prop | Type | |
| --- | --- | --- |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | Side of the trigger it opens on. It moves to another side when there is no room. |
| `align` | `"start" \| "center" \| "end"` | How it lines up with the trigger along that side. |
| `sideOffset` | `number` | Distance from the trigger in px. Default 8. |

Also takes the props of Base UI's `Menu.Popup`.

### DropdownMenuItem

One action. `onClick` runs it and the menu closes.

| Prop | Type | |
| --- | --- | --- |
| `icon` | `string` | Material Symbols name before the label. |
| `shortcut` | `string` | Keyboard shortcut shown on the right, e.g. "⌘K". |
| `destructive` | `boolean` | Destructive action: label in status-red-text. |

Also takes the props of Base UI's `Menu.Item`.

### DropdownMenuLinkItem

A menu item that navigates. With `aria-current` it has a check mark: the place one is at now.

| Prop | Type | |
| --- | --- | --- |
| `icon` | `string` | Material Symbols name before the label. |

Also takes the props of Base UI's `Menu.LinkItem` and `Menu.Item`.

### DropdownMenuCheckboxItem

An option that is on or off, with a check mark. The menu stays open.

Also takes the props of Base UI's `Menu.CheckboxItem`.

### DropdownMenuRadioGroup

Options of which one is chosen, by `value` and `onValueChange`.

Also takes the props of Base UI's `Menu.RadioGroup`.

### DropdownMenuRadioItem

One option of a DropdownMenuRadioGroup.

Also takes the props of Base UI's `Menu.RadioItem`.

### DropdownMenuGroup

Related items under an optional label.

| Prop | Type | |
| --- | --- | --- |
| `label` | `string` | Small upper-case heading for the group; it also names the group for screen readers. |

Also takes the props of Base UI's `Menu.Group`.

### DropdownMenuSeparator

Line between groups of items.

Also takes the props of Base UI's `Menu.Separator`.

### DropdownMenuSub

Root of a submenu: holds a DropdownMenuSubTrigger and a DropdownMenuSubContent.

Also takes the props of Base UI's `Menu.SubmenuRoot`.

### DropdownMenuSubTrigger

The item that opens the submenu, with an arrow at its end.

| Prop | Type | |
| --- | --- | --- |
| `icon` | `string` | Material Symbols name before the label. |

Also takes the props of Base UI's `Menu.SubmenuTrigger` and `Menu.Item`.

### DropdownMenuSubContent

Submenu list; opens to the side of its trigger.

Also takes the props of Base UI's `Menu.Popup`.

### ContextMenu

Root: holds a ContextMenuTrigger and a ContextMenuContent.

Also takes the props of Base UI's `ContextMenu.Root`.

### ContextMenuTrigger

The area that opens the menu on right-click or long-press.

Also takes the props of Base UI's `ContextMenu.Trigger`.

### ContextMenuContent

The menu, opened at the pointer. It takes the same items as a DropdownMenu.

Also takes the props of Base UI's `ContextMenu.Popup`.

### Menubar

Horizontal bar of menus for document-style applications. Each menu is a DropdownMenu with a MenubarTrigger.

### MenubarTrigger

One menu's button. With a menu open, the arrow keys move to the next button and its menu opens when it takes the
focus. Base UI waits for a *visible* focus there, and Safari doesn't count one that began with the mouse: the old
menu then stayed open under the new button. In that case the button opens its menu itself.

Also takes the props of Base UI's `Menu.Trigger`.

<!-- /parts -->
