# NavBar

**Layer:** frame. Adapts to the window. See [How components compose](../composition.md).

Website and app header: the logo upper-left (its primary placement), mono links, and actions on the right.

**One component, two shapes.** It responds to its own width. Under 48rem the links and actions move into a sheet behind a menu button. Nothing for the app to switch.

- Mark the current page with `current: true`. It is underlined and announced as the current page.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
