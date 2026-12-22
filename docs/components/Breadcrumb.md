# Breadcrumb

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Path to the current page in mono capitals, separated by slashes like the guide's information labels.

- The last item is the current page: it is not a link and has `aria-current="page"`.
- In a Page, pass the items as `breadcrumb`; it puts them above the title.
- Use it on pages two or more levels deep.
