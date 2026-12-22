# SideNav

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**SideNav** is a standalone vertical list of links, for navigation inside a page or a settings area. The current page sits on light-green.

It is a content component: it has no screen behaviour of its own and fills whatever holds it. Put it in a column inside a page, or in a Sheet to make a drawer (pass `onNavigate`, which receives the click event and the item, to close the sheet when a link is chosen).

For an application's main navigation use [AppShell](AppShell.md) instead: it takes the same sections and turns them into a bottom bar, a rail or a side column depending on the screen.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
