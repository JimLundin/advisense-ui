# NavBar

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Website and app header: the logo upper-left (its primary placement), mono links, and actions on the right.

**One component, two shapes.** It responds to its own width and its own content. When the links and actions no longer fit on one line, and always under 768px, they move into a sheet behind a menu button. There is no limit on the number of links to remember and nothing for the app to switch.

- Mark the current page with `current: true`. It is underlined and announced as the current page.

- The bar's content lines up with the page: it uses the same gutters and the same centred 1280px content width as Hero and Page.
- `actions` are drawn once and move between the bar and the menu, so a search box keeps its text when the bar folds.
- One press closes one layer: a menu opened from `actions` in the sheet closes before the sheet does.
- The menu sheet closes by itself when the bar grows wide enough for the menu button to disappear.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
