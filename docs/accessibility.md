# Accessibility and themes

The library aims at WCAG 2.2 level AA. Most of it is built in, so an app gets it without thinking. This page says what
is built in, what an app still has to do, what is checked automatically and what has never been verified.

## What is built in

| Need | How the library meets it |
| --- | --- |
| Keyboard use | Behaviour comes from Base UI: focus moves into dialogs and sheets, stays there, Escape closes and focus returns; arrow keys work in menus, tabs, radios and the calendar. |
| Visible focus | One recipe (`focusRing` in `src/recipes.ts`): a 2px `focus-ring` outline, 2px outside the element. `focusRingInset` draws it inside for elements that are themselves an accent ground, 2px in from the edge so the ground shows on both sides of it: a black ring on the very edge of a green tile disappears into a black page. |
| Skip link | AppShell's first Tab stop is "Skip to content". It shows only on keyboard focus and moves focus to `<main>`. Change the text with `skipLabel`. |
| Focus never hidden | The page root has scroll padding for the shell's sticky bars, the floating action and a sticky ActionBar, so a focused field scrolls clear of them. |
| Names and roles | Every control has a name. Icons are hidden from screen readers. Icon-only buttons need `aria-label` from the app. |
| Forms | Field ties the label, help and error to its control and marks it invalid. An invalid control gets a thicker border as well as colour. |
| Text contrast | Text tokens are 4.5:1 or better on the grounds they are used on, in both themes. Muted text turns to ink on the subtle fill and on hover and highlight rows. |
| Colour is never the only sign | Status pairs the dot with a label. Selected, pressed and checked states have `aria-*` state as well as a fill. |
| Touch targets | 48px on touch screens (calendar days 44px). |
| Reduced motion | Nothing travels or changes size on the way. What opens and closes fades in its place, the rest is there at once ([Motion](motion.md)); the indeterminate progress bar becomes a slow pulse. |
| Forced colours | In Windows contrast themes, fills disappear. The `fc-*` utilities in `src/styles/base.css` redraw selected, pressed, checked and current states and solid marks in system colours. Underline tabs mark the current tab with a thicker underline in the highlight colour and hide the underline the other tabs reserve. |
| Charts | The drawing is one image named by `summary`, followed by a table of the values that only screen readers see. The drawing is not a Tab stop. Where bars can be pressed, each category is a link or a button over the drawing, named with its values. |
| Landmarks | AppShell renders banner, navigation, complementary (the side column) and main. |

## What an app has to do

- Set `lang` on `<html>` and give every page a `<title>` and one `h1` (Page renders the `h1`).
- Keep heading levels in order. Card takes `titleAs` ("h2", "h3" or "h4"; default "h3"), Section too (default "h2").
- Name repeated landmarks: `aria-label` on NavigationMenu, `label` on a second Pagination, `navLabel` on AppShell.
- Write a real `summary` for each Chart and real `alt` text for images that carry meaning.
- Translate the built-in English strings where the app is not in English: `skipLabel`, `sidebarLabel`, `navLabel`.
- Do not rely on a chart's colours alone to tell series apart on white: see the limit below.

## Scrollbars

Nothing is left with the browser's default scrollbar. The page root and every library element that scrolls get a thin
bar in the `scrollbar` colour and no track (`scrollbar-width` and `scrollbar-color`, with `::-webkit-scrollbar` for
browsers without them), in both themes. The page's own bar has a track in the page's ground, because the browser's canvas
would show there otherwise. To pin a whole page to one theme, set `data-adv-theme` on `<html>`: the page's scrollbar belongs
to that element and does not follow a theme set further in. Tabs hide theirs on purpose. The rules are in `src/styles/base.css`, and
`tests/behaviour.mjs` fails if a scrolling element computes to the default.

## Dark theme

The library follows the device. When the device asks for dark (`prefers-color-scheme: dark`), every token switches,
and `color-scheme: light dark` on the page root makes the browser's own canvas and pickers follow. An app needs no
theme switch and the demo apps have none (decided by Jim on 2026-12-22).

`data-adv-theme="dark"` or `"light"` on `<html>` (or any element) pins that element and everything in it to one theme,
whatever the device says. The library uses this itself: the footer is always dark. An app can use it for a deliberate
override, but should not need to. The element is painted with that theme's surface and ink. Accent grounds (green, blue, white panels, report
tables) stay light inside a dark page on purpose, and everything on them stays black-on-colour.

Values that exist only for the dark theme, added in v0.6.0 unless noted and approved by Jim on 2026-12-22. The brand guide defines no dark theme, so they are ours, not official brand codes:

| Token | Light | Dark | Why |
| --- | --- | --- | --- |
| `status-red-text` | #c02223 | #ff7a75 | `status-red` as text is 4.0:1 on black and 4.3:1 on the light subtle fill. Fills, dots and borders keep `status-red`. |
| `status-green` | #027000 | `data-green` | The dark green dot is 3.3:1 on black. |
| `status-blue` | #0300af | `data-periwinkle` | The dark blue dot is 1.6:1 on black. |
| `surface-subtle` | `warm-grey-30` | #2a2a27 (was #1c1c1a) | Hover rows, tags and skeletons were close to invisible. |
| `track` | `warm-grey-30` | #5c5b56 | The empty part of progress bars, meters and sliders: 3.1:1 on black. |
| `scrollbar` | `mid-grey` | `track` | Added in 0.23.1. Muted ink is 10:1 on black, so the bar stood out more than in light (4.6:1). Now 3.1:1. |

## The app style

[The app style](styles.md) is partly glass. It lets the page show through, so its text is measured against the pixels behind it, not against a colour (`npm run test:styles`). Surfaces turn solid for a reader who asks for less transparency or more contrast, on paper, and where the browser can't blur.

## What is checked automatically

`npm run test:a11y` (`tests/a11y.mjs`), part of `npm test` and CI:

- axe-core, WCAG 2.2 A and AA plus best practice, on every preview in light and dark and every demo route at phone and
  desktop size in light and dark.
- A Tab walk through every preview and demo route: each stop must have a name, a focus outline at least 2px wide and
  3:1 against its ground, and must not be covered by a sticky bar.
- Forced colours: a pressed Toggle must differ from an unpressed one.
- An inset focus outline that touches the element's edge must also stand out from the page around the element.

## Known limits

- **Chart colours on white.** The data palette is from the brand guide and is light: 1.3:1 to 2.7:1 against white, and
  neighbouring blues differ by about 1.1:1. Bars and slices are separated by a surface-colour line and the values are in
  the hidden table, but a sighted low-vision user gets less. Darker chart colours would be a brand decision.
- **Card descriptions** are clamped to two lines, so wide text spacing shows less of them.
- **Calendar days** are 44px on touch, not 48px, and smaller in a place narrower than 332px (30px in a 240px side column, above the 24px that WCAG 2.2 AA asks for).
- **Forced colours** cover states and marks. Decorative fills (accent panels, tags) become plain, which is expected.

## Never verified

Nobody has listened to this library with a screen reader. The accessibility tree is correct, which is what the
automated checks can see; what VoiceOver, NVDA, JAWS and TalkBack actually announce, and when (toasts and live form
errors above all), needs a person. Safari and Firefox, real phones, voice control and switch access are untested too.

## History

- **2026-12-21, v0.6.0.** First accessibility and dark theme check, on v0.5.0. Main finding: the focus outline was not
  drawn at all. In Tailwind 4, `outline-none` sets `--tw-outline-style: none`, and `focus-visible:outline-2` reads that
  variable, so the width applied but the style stayed `none`. Every focus rule now also sets `focus-visible:outline-solid`.
  The same release added everything in "What is built in" from the skip link down, the dark-theme values above, and the test.
- **2026-12-22, v0.6.0, second pass.** A visual pass over every preview in both themes, after the before and after
  examples looked identical in places. Found and fixed: the inset focus ring sat on the very edge of accent grounds, so
  in the dark theme it merged with the page (now 2px in, and the test checks it); in forced colours every underline tab
  showed an underline and the current one was a clipped block (now a thicker highlight underline); a half-checked
  Checkbox drew an empty box in both themes; the Switch knob was light green on white when on in the dark theme (the on
  track is now black in both themes). The Stat preview squeezed three stats into a hand-made grid and broke a number
  in two; it now uses Grid, which is how stats are meant to be laid out.
