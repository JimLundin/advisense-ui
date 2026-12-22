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
    { title: "Workspace", items: [{ label: "Settings", href: "#/settings", icon: "settings" }] },
  ]}
  primaryAction={{ label: "New risk", icon: "add", href: "#/new" }}
  actions={<><Button variant="ghost" icon="search" aria-label="Search" /><Avatar name="Anna Lindqvist" size="sm" /></>}
>
  <Page title="Overview">…</Page>
</AppShell>
```

- **Destinations.** The first section holds the main destinations (3 to 5, each with an icon). They make the bottom bar and the rail. The side column shows every section. When there are more destinations than fit, the bar and rail end with **More**, which opens every section in a drawer. `count` shows as a badge on the icon and as a number in the column.
- **primaryAction** is the one main action of the current view. Leave it out on task pages that end in an ActionBar.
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
