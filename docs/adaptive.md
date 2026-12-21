# Screens and form factors

Advisense interfaces run on phones, foldables, phones held sideways, dual-screen devices, tablets, laptops and desktop monitors. We don't design a separate layout for each. The library has **five window size classes and three screen conditions**, and each component knows what to do in each one. An app that is built from `AppShell`, `Page`, `Grid`, `SplitView` and the components gets every form factor without writing a breakpoint.

## Size classes

The values live in `tokens/tokens.json` (`breakpoint` and `condition`) and are the only viewport breakpoints in the library. They follow Material 3's window size classes, so they match how Android, ChromeOS and most design tools think about screens.

| Class | Width | Typical devices | What changes |
| --- | --- | --- | --- |
| **compact** | under 600px | phones in portrait, foldables folded | Bottom navigation bar; floating primary action; dialogs rise as bottom sheets; one pane at a time; 16px gutters |
| **medium** | 600–839px | foldables opened, small tablets in portrait | Navigation rail with the primary action on top; centred dialogs; 24px gutters |
| **expanded** | 840–1199px | tablets in landscape, large tablets in portrait | Side navigation column; list and detail side by side |
| **large** | 1200–1599px | laptops | 48px gutters |
| **xlarge** | 1600px and up | desktop monitors | Content stops at `content-max` (1280px) and centres; extra width becomes margin |

| Condition | Media query | Devices | What changes |
| --- | --- | --- | --- |
| **short** | height ≤ 480px | phones held sideways | The bottom bar would eat the height, so navigation moves to the rail and the top bar folds into it; tighter page rhythm |
| **tall** | height > 480px | everything else | (the opposite of short) |
| **dual** | `horizontal-viewport-segments: 2` | Surface Duo, foldables spanned across a hinge | Navigation becomes the rail; SplitView puts the list on the left screen and the detail on the right, with the hinge between |

In the library's own code these are Tailwind variants: `adv:medium:`, `adv:max-expanded:`, `adv:short:`, `adv:dual:` and so on. The default Tailwind breakpoints (`sm`, `md`, `lg`…) are removed so nobody can reach for a different set.

Content components use a second, smaller scale of **container sizes** (`container` tokens): `narrow` 384px, `regular` 576px and `wide` 768px. Tailwind's default container sizes are removed too.

**Viewport or container?** See [How components compose](composition.md) for the full model. In short: the frame (AppShell, SplitView, Page gutters, Dialog) follows the window, because it *is* the window. Components that can sit anywhere (Table, DataTable, Pagination, Tile, Chart, Grid, NavBar) follow their own width with container queries or auto-fit, so they also adapt inside a narrow pane on a big screen.

## What each form factor gets

**Phone (compact).** Navigation sits at the bottom, within thumb reach: up to five destinations with icons and short labels, the current one on a light-green pill. If there are more, the fifth slot becomes *More* and opens every section in a drawer. The view's one primary action floats above the bar at the bottom right as an extended pill ("+ New risk"). Task pages end with an `ActionBar` that sticks above the navigation with full-width buttons. Dialogs are bottom sheets. Touch targets are 48px.

**Phone held sideways (short).** Height is the scarce resource. The top bar folds away, navigation moves to a rail on the left (the primary action at its top, the top-bar actions at its bottom), and pages use a tighter rhythm with smaller titles. A sideways phone is usually wider than 840px, so list and detail sit side by side.

**Foldable, folded.** Narrow (often 344px wide) and tall: the same as a phone. Grids drop to one column; key figures stay two across.

**Foldable, opened, and small tablets (medium).** Too wide for a bottom bar, too narrow for a side column: the navigation rail (80px) keeps the full width for content. Dialogs float in the centre.

**Dual screen (dual).** When a device reports two segments, SplitView aligns the list to the left screen and the detail to the right one, with the hinge in the gap, so nothing is cut by the fold. Navigation uses the rail to leave the left screen room for the list.

**Tablet, landscape (expanded).** The side column shows every section and the primary action as a full button. List and detail sit side by side, each scrolling on its own.

**Laptop and desktop (large, xlarge).** Same structure with wider gutters. On large monitors the page column stops at 1280px and centres, and full-width bands like Hero line their content up with it.

**Pointer and touch.** Independently of size, `pointer: coarse` (touch screens, including touch laptops and tablets) raises controls to 48px and uses 16px text in inputs so iOS Safari does not zoom.

## Rules for apps

1. **Use the frame.** Put the app in `AppShell` with `navigation` and, per view, a `primaryAction`. Put each view in a `Page` (or a `SplitView` for list and detail). Don't build headers, bottom bars or rails yourself.
2. **Name 3 to 5 main destinations** in the first navigation section, each with an icon and a label of one or two short words. Everything else goes in later sections.
3. **One primary action per view.** It goes in `primaryAction`, not in the page. Task pages (forms) drop it and end with an `ActionBar` instead.
4. **No breakpoints in apps.** Lay out with `Grid` (tiles reflow by themselves) and `Stack`. If a layout needs a breakpoint, it belongs in the library: ask for it here.
5. **Respect the safe areas.** Use `viewport-fit=cover` in the page's viewport meta; the shell pads for the home indicator and notches itself.

## Trying it

- `npm run build && npm run demo`, then open `dist/demo/index.html`: the **device lab** shows each demo app at phone, foldable, sideways phone, dual-screen, tablet, laptop and desktop sizes side by side, with the size class each one falls into. Pick a view at the top; *open* shows one size on its own.
- Open `dist/demo/workspace.html` or `website.html` on a real phone or tablet (serve the folder, for example `npx serve dist/demo`) and rotate it.
- Dual screens: browsers report the hinge only on real devices. In Chrome DevTools, device mode, choose *Surface Duo* or *Asus Zenbook Fold* and press the span button to emulate it.

The demos import `@advisense/ui` exactly as an app does. They contain no CSS, no inline styles and no breakpoints: every change between sizes comes from the library.
