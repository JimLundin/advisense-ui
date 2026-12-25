# AppShell

**Layer:** frame. Adapts to the window. See [How components compose](../composition.md).

The frame of an application: top bar, navigation, the view's primary action and the main content. One component that changes shape with the window (see [Screens and form factors](../adaptive.md)):

| Size | Navigation | Primary action | Top bar |
| --- | --- | --- | --- |
| compact (phones, folded foldables) | bottom bar, up to 5 destinations | extended pill floating above the bar, bottom right | symbol, app name, actions; a long name ends in an ellipsis |
| compact but wide for its height (closed iPhone Duo) | rail, 80px | icon pill at the top of the rail | logo symbol, app name, actions |
| medium (opened foldables, small tablets) | rail, 80px | icon pill at the top of the rail | logo, app name, actions |
| short (phones held sideways) | rail, full height and tightened so every destination fits | top of the rail | same bar beside the rail, not pinned: it scrolls away with the page |
| expanded (tablets, wide foldables opened) | rail, 80px | icon pill at the top of the rail | logo, app name, actions |
| large and up (laptops, desktops) | side column, 240px, every section | full button at the top of the column | logo, app name, actions |

```tsx
<AppShell
  title="Risk workspace"
  navigation={[
    { items: [
      { label: "Overview", href: "#/overview", icon: "dashboard", current: true },
      { label: "Risks", href: "#/risks", icon: "warning", count: 6 },
      { label: "Controls", href: "#/controls", icon: "verified_user" },
      { label: "Reports", href: "#/reports", icon: "description" },
    ] },
    { label: "Workspace", items: [{ label: "Settings", href: "#/settings", icon: "settings" }] },
  ]}
  primaryAction={{ label: "Give a task", icon: "auto_awesome", href: "#/give" }}
  actions={<><Button variant="ghost" icon="search" aria-label="Search" /><Avatar name="Anna Lindqvist" size="sm" /></>}
>
  <Page title="Overview">…</Page>
</AppShell>
```

- **Destinations.** The first section holds the main destinations (3 to 5, each with an icon). They make the bottom bar and the rail. The side column shows every section. When there are more destinations than fit, the bar and rail end with **More**, which opens every section in a drawer. `count` shows as a badge on the icon and as a number in the column.
- **titleMenu** makes the title a button with a menu, to change what the whole app shows: the client, the workspace. Pass `DropdownMenuRadioItem`s in a `DropdownMenuRadioGroup`, and let `title` be the name of what is chosen. Not for navigation: destinations go in `navigation`.
- **primaryAction** is the one main action of the current view. In an app where agents work it gives them work, about what the view shows ([Agents do the work](../apps.md#agents-do-the-work)). Leave it out on pages that end in an ActionBar or a MessageBar.
- **actions** holds icon-only ghost Buttons and a small Avatar. An app with two views and no `navigation` can switch between them here with a [ToggleGroup](Toggle.md): it tells a screen reader which one is shown, which two Buttons of different variants don't.
- **header** replaces the built-in top bar, for example with a website `NavBar`. Without `navigation`, AppShell is just a sticky header over the content.
- AppShell publishes the room its bars take as CSS variables on its own element (`--adv-shell-top`, `--adv-shell-bottom`, `--adv-shell-safe-bottom`). What sits inside it (SplitView, ActionBar) inherits them, and Toaster places its toasts inside the shell so they do too. Nothing is set on the page root, so a shell works in a frame, a preview or beside another shell.
- `header` can be any header: its height is measured, not assumed.
- Links go through the app's router when [AdvisenseProvider](AdvisenseProvider.md) has a `link`.
- Add `viewport-fit=cover` to the page's viewport meta: the bottom bar pads for the home indicator.

- **Accessibility:** the first Tab stop is a "Skip to content" link (`skipLabel`) that moves focus to `<main>`. The side column is a landmark named by `sidebarLabel`. A focused field always scrolls clear of the top bar, the bottom bar, the floating action and a sticky ActionBar.

- Bottom bar or rail is one condition, `side-nav` / `bottom-nav` in `tokens.json`: the rail shows from 600px, and from 400px when the screen is wide for its height (3:5 or wider, such as a closed iPhone Duo). Under 400px the bottom bar always shows.
- The More drawer closes by itself when the window grows and the bar that opened it is gone.
- Every scrolling part (the page, the rail, the drawer) has the library's thin scrollbar.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: AppShell -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### AppShell

The frame of an application. One component that changes shape with the window, so apps never build a phone
layout of their own:
- compact (phones): top bar, bottom navigation bar within thumb reach, primary action floating above it.
- phone screens that are wide for their height (a closed iPhone Duo), medium (opened foldables, small tablets) and
  short screens (phones held sideways): a navigation rail with the primary action on top. On short screens the top bar is not pinned: it scrolls away with the page to save height,
  and the rail runs the full height beside it, tightened so every destination fits without scrolling.
- expanded (tablets, wide foldables opened): still the rail, so list and detail have room side by side.
- large and up (laptops, desktops): a side column with every section.
A foldable is one continuous screen: it gets the size class of whichever screen is in use, folded or open.

| Prop | Type | |
| --- | --- | --- |
| `title` | `string` | App name beside the logo in the top bar: "Risk workspace". |
| `titleMenu` | `React.ReactNode` | Menu items under the app name, to change what the app shows: the client, the workspace. DropdownMenuItems. |
| `homeHref` | `string` | Where the logo leads. Default "/". |
| `navigation` | `SideNavSection[]` | Destinations. The first section holds the main ones (3 to 5, each with an icon): they make the bottom bar and the rail. The side column shows every section. Anything that does not fit is reached through "More". |
| `navLabel` | `string` | Accessible name of the navigation. Default: the provider's "Main". |
| `skipLabel` | `string` | Text of the link that jumps past the shell to the page content. It is the first Tab stop and shows only on keyboard focus. Default "Skip to content". |
| `sidebarLabel` | `string` | Accessible name of the side column that holds the primary action and the navigation on wide screens. Default "Sidebar". |
| `primaryAction` | `PrimaryAction` | The primary action of the current view. A floating pill on phones, the top of the rail, or the top of the side column. |
| `actions` | `React.ReactNode` | Top-bar actions: search, notifications, account. Use icon-only ghost Buttons and Avatars. |
| `header` | `React.ReactNode` | Replaces the built-in top bar, usually with a website NavBar. |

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

### Type PrimaryAction

The one primary action of the current view: "New risk", "Upload evidence".

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What it does: "New risk". Also its accessible name where only the icon shows. |
| `icon` (required) | `string` | Material Symbols name. Shown alone in the rail, so pick one that reads without the label. |
| `onClick` | `(event: React.MouseEvent<HTMLElement>) => void` | Called on a press. |
| `href` | `string` | Makes it a link, for an action that has its own page. |

<!-- /parts -->
