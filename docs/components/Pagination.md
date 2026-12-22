# Pagination

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Previous, numbered pages with gaps, and next. The current page is the black pill.

- When exactly one page would hide behind a gap, it is shown instead.
- **Responsive:** under 24rem of its own width, the numbers give way to "4 of 12".
- With one page or none it renders nothing.
- Previous and next stay focusable at the ends (`aria-disabled`), so keyboard focus is not lost on the last page.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
- `label` names the navigation (default "Pagination"). Give each its own when a page has two.

## Parts and props

<!-- parts: Pagination -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Pagination

Page through long lists: previous, numbered pages with gaps, next. Current page is the black pill.
Responds to its own width: under 24rem the numbers give way to "3 of 12". With one page or none there is nothing
to page through, and it renders nothing. Previous and next stay focusable at the ends (aria-disabled), so the
focus of someone paging by keyboard does not drop to the page when they reach the last one.

| Prop | Type | |
| --- | --- | --- |
| `page` (required) | `number` | Current page, from 1. |
| `pageCount` (required) | `number` | Number of pages. With one or none, nothing is drawn. |
| `onPageChange` (required) | `(page: number) => void` | Called with the page the person asks for. |
| `label` | `string` | Accessible name of the navigation. Default: the provider's "Pagination"; give each one its own when a page has two. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
