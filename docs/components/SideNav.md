# SideNav

**SideNav** is a standalone vertical list of links, for navigation inside a page or a settings area. The current page sits on light-green.

**One component, two shapes.** From the expanded size class (840px) up it is a fixed column. Below that it becomes a bar showing the current page; tapping it opens the same links in a drawer from the left.

For an application's main navigation use [AppShell](AppShell.md) instead: it takes the same sections and turns them into a bottom bar, a rail or a side column depending on the screen.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
