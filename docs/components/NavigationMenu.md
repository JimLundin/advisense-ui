# NavigationMenu

**Layer:** content, with panels that are a surface. Its panels adapt to the window. See [How components compose](../composition.md).

Site sections with drop-down panels of link cards (title plus one line), for the website's main navigation.

- The panel animates between sections and stays within the screen. Choosing a link closes it; `closeOnClick={false}` keeps it open. A panel taller than the screen scrolls.
- On phones, put the same links in NavBar's menu sheet instead.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
- Pass `aria-label` ("Site", "Products") so the navigation landmark has a name.
