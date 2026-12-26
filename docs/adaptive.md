# Screens and form factors

Advisense interfaces run on phones, foldables, phones held sideways, tablets, laptops and desktop monitors. We don't design a separate layout for each. The library has **five window size classes and four screen conditions**, and each component knows what to do in each one. An app that is built from `AppShell`, `Page`, `Grid`, `SplitView` and the components gets every form factor without writing a breakpoint.

## Size classes

The values live in `tokens/tokens.json` (`breakpoint` and `condition`) and are the only viewport breakpoints in the library. They follow Material 3's window size classes, so they match how Android, ChromeOS and most design tools think about screens.

| Class | Width | Typical devices | What changes |
| --- | --- | --- | --- |
| **compact** | under 600px | phones in portrait, foldables folded | Bottom navigation bar and floating primary action (a rail if the screen is wide for its height, see `side-nav` below); dialogs rise as bottom sheets; one pane at a time |
| **medium** | 600–839px | foldables opened, small tablets in portrait | Navigation rail with the primary action on top; centred dialogs |
| **expanded** | 840–1199px | tablets in landscape, large tablets in portrait, wide foldables opened | Navigation rail; list and detail side by side |
| **large** | 1200–1599px | laptops | Side column with every navigation section, from the top of the window, with the logo and the top bar's actions at its head. A person can collapse it to the rail |
| **xlarge** | 1600px and up | desktop monitors | Content stops at `content-max` (1280px) and centres; extra width becomes margin |

Page gutters, rhythm and title size are not in this table on purpose. They follow the width of the **slot** a Page is in (16px gutters, 24px from 600px, 48px from 1200px), so a Page in a narrow pane on a desktop is laid out like a Page on a phone. See [How components compose](composition.md).

| Condition | Media query | Devices | What changes |
| --- | --- | --- | --- |
| **short** | height ≤ 480px | phones held sideways, pages zoomed in far | The top bar scrolls away with the page, ActionBar stays at the end of the page and the primary action stops floating; where there is width for it, navigation moves to the rail; tighter page rhythm |
| **tall** | height > 480px | everything else | (the opposite of short) |
| **side-nav** | 600px and wider, or 400px and wider with a width of at least 3/5 of the height | everything but ordinary phones in portrait | Navigation on the side (rail or side column) |
| **side-column** | 1200px and wider, and higher than 480px | laptops, desktops | The side column, or the rail it was collapsed to, in place of the top bar |
| **bottom-nav** | everything else | ordinary phones in portrait, tall foldables folded | Navigation at the bottom, floating primary action |

In the library's own code these are Tailwind variants: `adv:medium:`, `adv:max-expanded:`, `adv:short:` and so on. The default Tailwind breakpoints (`sm`, `md`, `lg`…) are removed so nobody can reach for a different set.

Content components use a second, smaller scale of **container sizes** (`container` tokens): `narrow` 384px, `regular` 576px and `wide` 768px. Tailwind's default container sizes are removed too.

**Viewport or container?** See [How components compose](composition.md) for the full model. In short: the frame and surfaces (AppShell, Dialog) follow the window, because it *is* the window. Components that can sit anywhere (Table, DataTable, Pagination, Tile, Chart, Grid, NavBar, SplitView, Columns, Toolbar) follow their own width with container queries or auto-fit, so they also adapt inside a narrow pane on a big screen.

## What each form factor gets

**Phone (compact).** Navigation sits at the bottom, within thumb reach: up to five destinations with icons and short labels, the current one on a light-green pill. If there are more, the fifth slot becomes *More* and opens every section in a drawer. The view's one primary action floats above the bar at the bottom right as an extended pill ("+ New risk"). Task pages end with an `ActionBar` that sticks above the navigation with full-width buttons. Dialogs are bottom sheets. Touch targets are 48px.

**Phone held sideways (short).** Height is the scarce resource. The top bar is at the top of the page and scrolls away and search, notifications and account are where people expect them. Navigation moves to a rail on the left with the primary action at its top; the rail tightens so every destination is visible without scrolling. Pages use a tighter rhythm with smaller titles. List and detail sit side by side on the largest phones; on others the camera takes the width that would need, and they take turns. A window under 400px wide keeps the bottom bar however short it is: an 80px rail would leave the content less than 320px. That is also what a laptop zoomed in to 400% looks like (320 × 256).

**Foldable, folded.** A foldable is one continuous screen, so it simply gets the size class of the screen in use. Folded, both shapes are compact: the tall kind (Galaxy Z Fold cover, about 323 × 792) is the narrowest screen we support, and the passport kind (iPhone Duo cover, about 466 × 678) is wide and short. The tall kind has the bottom bar, like a phone. The passport kind has the **rail**, because height is what it lacks and the navigation then stays in the same place when the device opens. Grids drop to one column on the narrow one. In the top bar the logo becomes the symbol alone so the app name keeps its room; if it still does not fit, it ends in an ellipsis.

**Foldable, opened, and small tablets (medium).** Too wide for a bottom bar, too narrow for a side column: the navigation rail (96px) keeps the full width for content. Dialogs float in the centre. A tall foldable opens to about 619 × 720 and lands here. A passport foldable opens wider than it is tall (iPhone Duo, about 890 × 626) and lands in expanded, like a tablet in landscape. Content flows across the fold; nothing is arranged around it.

**Tablet, landscape, and wide foldables opened (expanded).** Still the rail: list and detail sit side by side, each scrolling on its own, and the rail leaves them the width. 

**Laptop and desktop (large and up).** The side column goes from the top of the window to its foot: the logo, the app name, search, "Your apps" and the person's menu, then every section and the primary action as a full button. There is no bar over the page, so the page has the whole height. One button collapses the column to the rail, and the browser remembers it.

**Laptop and desktop (large, xlarge).** Same structure with wider gutters. On large monitors the page column stops at 1280px and centres, and full-width bands like Hero line their content up with it.

**Pointer and touch.** Independently of size, `pointer: coarse` (touch screens, including touch laptops and tablets) raises controls to 48px and uses 16px text in inputs so iOS Safari does not zoom.

## Rules for apps

1. **Use the frame.** Put the app in `AppShell` with `navigation` and, per view, a `primaryAction`. Put each view in a `Page` (or a `SplitView` for list and detail). Don't build headers, bottom bars or rails yourself.
2. **Name 3 to 5 main destinations** in the first navigation section, each with an icon and a label of one or two short words. Everything else goes in later sections.
3. **One primary action per view.** It goes in `primaryAction`, not in the page. In our apps it gives work to an agent ([Agents do the work](apps.md#agents-do-the-work)). Task pages (forms) drop it and end with an `ActionBar` instead, and conversations with a `MessageBar`.
4. **No breakpoints in apps.** Lay out with `Grid` (tiles reflow by themselves) and `Stack`. If a layout needs a breakpoint, it belongs in the library: ask for it here.
5. **Respect the safe areas.** Use `viewport-fit=cover` in the page's viewport meta; the library then keeps clear of what the device covers: the camera of a phone held sideways, the status bar over an app installed on the home screen, and the home indicator. Grounds and photographs still reach the edges; text and controls do not. This holds for AppShell, NavBar, Hero, Page, List, Footer, dialogs, sheets and toasts. Something you place against the edge yourself has to do it itself.

## Trying it

- `npm run build && npm run demo`, then open `dist/demo/index.html`: the **device lab**. On a phone it shows a demo app as the whole screen, on anything larger at phone, foldable, both foldable shapes folded and open, sideways phone, tablet, laptop and desktop sizes side by side, with the size class each one falls into. **Lab options**, the button with the sliders in the top bar (in the website's menu on a phone), changes the app, the page, the theme, the look, and whether you see this screen or all sizes. Moving to another page in one size moves them all. *open* shows the app on its own.
- Open `dist/demo/workspace.html` or `website.html` on a real phone or tablet (serve the folder, for example `npx serve dist/demo`) and rotate it.

The demos import `@advisense/ui` exactly as an app does. They contain no CSS, no inline styles and no breakpoints: every change between sizes comes from the library.

## Wide screens

Content does not stretch without limit. Page, Hero, NavBar and Footer share one centred content width (1280px) and the same gutters, so the logo, the headline and the footer line up at every width. In a SplitView the list pane grows from 360px to 480px (28% of the view) and the detail pane keeps a steady left edge. Running text in `Text` stops at 720px.

## Narrow screens

320px is the narrowest supported width. The calendar's days and the code input's boxes narrow evenly to fit it. `tests/behaviour.mjs` opens a date picker at 320px and fails on sideways scroll.

## Paper

Every page can be printed as it is. Paper always gets the light theme, also from a device in dark mode. Navigation, the primary action, ActionBar, MessageBar and toasts are left out. The list and the detail of a SplitView are printed whole, and rows, cards and charts are not cut by the end of a page unless they are longer than one. Colours are printed even if the browser's *Background graphics* is off, because ratings and legends depend on them.

## Larger text

- **Page zoom** works like a smaller screen, down to 320 × 256 (400% on a laptop).
- **The text size set in Chrome or Edge** makes the library's text and icons larger, up to twice the normal size. Labels in the bottom bar grow by at most a quarter, because five of them share a phone's width, and the labels on a Chart's axes keep their size. An app's own `html { font-size }` changes nothing.
- **Text-only zoom in Firefox and Safari** enlarges text and icons together.

## Overlays and resizing

A drawer or menu sheet that was opened from a control which only exists at some sizes (the bottom bar's More, the NavBar's menu button) closes when that control disappears (`useWhenHidden` in `src/focus.ts`). Otherwise it would stay open as a modal over a layout that has no way to have opened it.
