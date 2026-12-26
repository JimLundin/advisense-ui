# AppShell

**Layer:** frame. Adapts to the window. See [How components compose](../composition.md).

The frame of an application: top bar, navigation, the view's primary action and the main content. One component that changes shape with the window (see [Screens and form factors](../adaptive.md)):

| Size | Navigation | Primary action | Top bar |
| --- | --- | --- | --- |
| compact (phones, folded foldables) | bottom bar, up to 5 destinations | extended pill floating above the bar, bottom right | symbol, app name, actions; a long name ends in an ellipsis |
| compact but wide for its height (closed iPhone Duo) | rail, 80px | icon pill at the top of the rail | logo symbol, app name, actions |
| medium (opened foldables, small tablets) | rail, 96px | icon pill at the top of the rail | logo, app name, actions |
| short (phones held sideways) | rail, full height and tightened so every destination fits | top of the rail | same bar beside the rail, not pinned: it scrolls away with the page |
| expanded (tablets, wide foldables opened) | rail, 96px | icon pill at the top of the rail | logo, app name, actions |
| large and up (laptops, desktops) | side column, 240px, every section; a person can collapse it to a rail of 96px | full button after the destinations | none: logo, app name and actions are the head of the column, and the page has the whole height |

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
  view="Overview"
  homeHref="https://home.example.com"
  search={{ groups, placeholder: "Find something, or say what you need done…", onAsk: give }}
  apps={[{ label: "Tasks", icon: "rate_review", href: "https://tasks.example.com" }, { label: "Risk workspace", icon: "warning", href: "/", current: true }]}
  account={{ name: "Anna Lindqvist", onSignOut: signOut, menu: <DropdownMenuItem icon="settings" onClick={openSettings}>Settings</DropdownMenuItem> }}
>
  <Page title="Overview">…</Page>
</AppShell>
```

- **Destinations.** The first section holds the main destinations (3 to 5, each with an icon). They make the bottom bar and the rail. The side column shows every section. When there are more destinations than fit, the bar and rail end with **More**, which opens every section in a drawer. `count` shows as a badge on the icon and as a number in the column.
- **The side column** goes from the top of the window to its foot. At its head stand the logo, the app name and the same actions as in the top bar, with the search as wide as there is room for. The button at the top left collapses it to the rail and brings it back. The choice is kept in the browser, for every app at the same address, so an app does nothing for it. An app without `navigation`, and one with its own `header`, has its bar across the window and nothing to collapse.
- **Names in the rail** stand on one line up to about 14 letters, and on two where there are several words. Keep them short all the same.
- **titleMenu** makes the title a button with a menu, to change what the whole app shows: the client, the workspace. Pass `DropdownMenuRadioItem`s in a `DropdownMenuRadioGroup`, and let `title` be the name of what is chosen. Not for navigation: destinations go in `navigation`.
- **primaryAction** is the one main action of the current view. In an app where agents work it gives them work, about what the view shows ([Agents do the work](../apps.md#agents-do-the-work)). Pass `null` on pages that end in an ActionBar or a MessageBar: its place beside the navigation stays free, so the destinations don't move when one goes on to a page that has it. Leave it out only in an app that never has one.
- **The end of the top bar is the same in every app:** this app's own `actions`, then `search`, `apps` and `account`. AppShell draws them, so their order, icons and words can't differ.
  - `search` draws the button and the palette ([Command](Command.md)), and opens it on Ctrl K, or ⌘K on Apple devices. Don't add a CommandDialog of your own.
  - `apps` is what belongs together with this app and this person may open, from wherever your access is kept. Home (`homeHref`) comes first by itself. The one with `current` has a check mark; on Home itself none has. Leaving an app out of the list is a convenience: the lock is on the app.
  - `account` is the person's own menu. Your items come first, and "Sign out" is always last. When the app can't read who is signed in, leave `name` out: a person icon and "Your account" show instead. Don't pass a word such as "You", which would show as the initial of a name.
- **view** is the name of what is open, for the browser's tab: "Overview · Risk workspace".
- **actions** holds what only this app has: icon-only ghost Buttons, such as notifications or voice. An app with two views and no `navigation` can switch between them here with a [ToggleGroup](Toggle.md): it tells a screen reader which one is shown, which two Buttons of different variants don't.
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
- large and up (laptops, desktops): a side column with every section, from the top of the window. The top bar is its head. A person
  can collapse it to the rail.
A foldable is one continuous screen: it gets the size class of whichever screen is in use, folded or open.

| Prop | Type | |
| --- | --- | --- |
| `title` | `string` | App name beside the logo in the top bar: "Risk workspace". |
| `view` | `string` | What is open now, for the browser's tab: "Work" gives "Work · Tasks". Set it on every view. Without it the tab keeps the title of the document. |
| `titleMenu` | `React.ReactNode` | Menu items under the app name, to change what the app shows: the client, the workspace. DropdownMenuItems. |
| `homeHref` | `string` | Where the logo leads. Default "/". With `apps` it is the Home of the apps in that list, and stands first in it. |
| `navigation` | `SideNavSection[]` | Destinations. The first section holds the main ones (3 to 5, each with an icon): they make the bottom bar and the rail. The side column shows every section. Anything that does not fit is reached through "More". |
| `navLabel` | `string` | Accessible name of the navigation. Default: the provider's "Main". |
| `skipLabel` | `string` | Text of the link that jumps past the shell to the page content. It is the first Tab stop and shows only on keyboard focus. Default "Skip to content". |
| `sidebarLabel` | `string` | Accessible name of the side column that holds the primary action and the navigation on wide screens. Default "Sidebar". |
| `primaryAction` | `PrimaryAction \| null` | The primary action of the current view. A floating pill on phones, the top of the rail, or after the destinations in the side column. `null` on a view that has none, in an app where others do: in the rail its place stays free, so the destinations stand still. |
| `search` | `ShellSearch` | What the search finds. Draws the search button, opens on Ctrl+K or ⌘K, and closes by itself. |
| `apps` | `ShellApp[]` | The apps that belong together with this one and that this person may open. Draws "Your apps", with Home (`homeHref`) first. An empty list shows only Home. An app at the address of Home takes its place. |
| `account` | `ShellAccount` | The person who is signed in. Draws their menu, which ends in "Sign out". |
| `actions` | `React.ReactNode` | This app's own top-bar actions, before search, the apps and the person: notifications, voice. On wide windows they stand at the head of the side column. Use icon-only ghost Buttons. |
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

### Type ShellApp

One of the apps this person may open.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | Name of the app: "Tasks". |
| `icon` (required) | `string` | Material Symbols name. |
| `href` (required) | `string` | Address of the app. |
| `current` | `boolean` | The app that is open now. Set it on one. |

### Type ShellAccount

The person who is signed in.

| Prop | Type | |
| --- | --- | --- |
| `name` | `string` | Full name. An app that doesn't know it leaves it out: a person icon and "Your account" show instead. |
| `src` | `string` | Portrait URL. Initials show without one. |
| `menu` | `React.ReactNode` | More items for the menu, above "Sign out": settings, feedback, help. DropdownMenuItems. |
| `onSignOut` (required) | `() => void` | Signs the person out. Every app has it. |

<!-- /parts -->
