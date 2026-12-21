# SideNav and AppShell

**SideNav** is the vertical navigation for applications. The current page sits on light-green.

**One component, two shapes.** From `md` up it is a fixed column. Below that it becomes a bar showing the current page; tapping it opens the same links in a drawer from the left.

**AppShell** is the page frame that places NavBar, SideNav and the main content and handles the phone layout:

```tsx
<AppShell header={<NavBar … />} sideNav={<SideNav … />}>…</AppShell>
```

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
