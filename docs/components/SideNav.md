# SideNav

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**SideNav** is a standalone vertical list of links, for navigation inside a page or a settings area. The current page sits on light-green.

It is a content component: it has no screen behaviour of its own and fills whatever holds it. Put it in a column inside a page, or in a Sheet to make a drawer (pass `onNavigate`, which receives the click event and the item, to close the sheet when a link is chosen).

For an application's main navigation use [AppShell](AppShell.md) instead: it takes the same sections and turns them into a bottom bar, a rail or a side column depending on the screen.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: SideNav -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### SideNav

A vertical list of links in sections; the current page sits on light-green. It has no screen behaviour of its
own: it fills whatever holds it. AppShell places it in the side column and in the "More" drawer; inside a page it
can sit in a column, and in a Sheet it becomes a drawer.

| Prop | Type | |
| --- | --- | --- |
| `sections` (required) | `SideNavSection[]` | The links, in groups. |
| `label` | `string` | Accessible name. Default: the provider's "Sections". |
| `onNavigate` | `(event: React.MouseEvent<HTMLElement>, item: SideNavItem) => void` | Called when a link is chosen, with the click event; a Sheet around the list uses it to close. |

Also takes `id` and `data-` attributes.

### Type SideNavSection

| Prop | Type | |
| --- | --- | --- |
| `label` | `string` | Heading of the group. |
| `items` (required) | `SideNavItem[]` | The links of the group. |

### Type SideNavItem

| Prop | Type | |
| --- | --- | --- |
| `icon` | `string` | Material Symbols name before the label. |
| `count` | `number` | Number after the label: open items, unread messages. |
| `label` (required) | `string` | Text of the link. |
| `href` (required) | `string` | Where the link leads. |
| `current` | `boolean` | The page that is open now. Set it on one item. |

<!-- /parts -->
