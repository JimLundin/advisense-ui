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
