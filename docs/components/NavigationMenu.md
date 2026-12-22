# NavigationMenu

**Layer:** content, with panels that are a surface. Its panels adapt to the window. See [How components compose](../composition.md).

Site sections with drop-down panels of link cards (title plus one line), for the website's main navigation.

- The panel animates between sections and stays within the screen. Choosing a link closes it; `closeOnClick={false}` keeps it open. A panel taller than the screen scrolls.
- On phones, put the same links in NavBar's menu sheet instead.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
- Pass `aria-label` ("Site", "Products") so the navigation landmark has a name.

## Parts and props

<!-- parts: NavigationMenu NavigationMenuList NavigationMenuItem NavigationMenuTrigger NavigationMenuContent NavigationMenuLink NavigationMenuPlainLink -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### NavigationMenu

Root of a website navigation whose items open panels of links. Holds a NavigationMenuList.

Also takes the props of Base UI's `NavigationMenu.Root`.

### NavigationMenuList

Top-level row of the menu. Contains NavigationMenuItem elements.

Also takes the props of Base UI's `NavigationMenu.List`.

### NavigationMenuItem

One entry: a trigger with its content, or a NavigationMenuPlainLink.

Also takes the props of Base UI's `NavigationMenu.Item`.

### NavigationMenuTrigger

A section with a drop-down panel.

Also takes the props of Base UI's `NavigationMenu.Trigger`.

### NavigationMenuContent

The panel of a section: a grid of NavigationMenuLink cards.

Also takes the props of Base UI's `NavigationMenu.Content`.

### NavigationMenuLink

A link card inside a panel: title plus one line of description. Choosing it closes the panel.

| Prop | Type | |
| --- | --- | --- |
| `title` (required) | `string` | Name of the page. |
| `description` | `string` | One line about the page. |

Also takes the props of Base UI's `NavigationMenu.Link`.

### NavigationMenuPlainLink

A top-level link without a panel.

Also takes the props of Base UI's `NavigationMenu.Link`.

<!-- /parts -->
