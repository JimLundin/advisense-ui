# Styles: one library, two looks

The components, their props and their behaviour are one. A style is a second set of values for the same tokens.

| Style | For | How |
| --- | --- | --- |
| **App** (default) | Everything one signs in to: internal tools, workspaces, apps for clients | Nothing to set |
| **Public** | What anyone can open: the website, campaign pages, public reports. The look of the style guide | `<html data-adv-style="public">` |

```html
<html lang="en" data-adv-style="public">
```

That is all. No import, prop or provider changes, and taking the attribute away gives the app look back.

The app look was called glass until 0.31.0 and had to be asked for. `data-adv-style="glass"` still gives it.

**Which one?** Ask whether one has to sign in. If so, it is an app. The sign-in page belongs to the app. An app has one look throughout, so do not mix them on its pages.

## The app look

The reference is Apple's SwiftUI, and the Claude mobile app (Jim, 2026-12-23).

- **Surfaces.** What floats over the page is frosted glass: bars, menus, dialogs and sheets. What is read (sections, tiles, figures) is a calm, nearly solid group on a cool grey page, with a faint light in two blues behind it.
- **Bars.** What lies over the page floats on it as a capsule of clear glass, with light on its edge from the upper left: the bottom bar, the actions of the top bar, the Back button of a `SplitView`, `ActionBar` and `MessageBar`. They are as wide as the content. In a `MessageBar` the capsule is the box itself, and the focus ring goes around all of it. A button that is alone in an `ActionBar` is the capsule.
- **The top of the page.** `AppShell` has no band there. The logo and the title stand on the page, and content blurs and fades out as it scrolls under them.
- **Navigation at the side.** The rail and the side column are part of the window: the page runs on behind them, and one thin line parts them from it. The current destination has a rounded ground around icon and label.
- **Letters.** Roboto for headlines and labels instead of Playfair Display and Source Code Pro. Bold headlines, no capitals.
- **Shape.** Large round corners, one inside the other. Buttons stay pills, filled instead of outlined. The chosen option of a segmented control, and the current tab, is a raised pane instead of a black fill or a line.
- **Room.** Less space between and inside things on wide screens, and one gap between tiles, so that the edges of all rows meet. Touch targets stay at 44px.
- **One accent.** Blue, built on the brand's own blues. In full strength it is what one presses or has switched on: the main button, a switch, a tick, progress, the count on a destination, the focus ring. As a quiet tint it marks the current page, in every form of the navigation, the selected row and an accent figure. A colour the app asks for by name (`green` on a Tag or InfoPanel) stays that colour.
- **Status colours.** The same meanings, tuned to lie on glass: amber instead of bright yellow, a softer red and green. Added and removed lines of code take the same green and red. Green says nothing else.
- **Report tables.** A plain panel with a quiet header, so that the ratings in it stand out.

The style does not change what a component does, its props, its order for the keyboard and screen readers, what a status colour means, or the logo.

## Density

For people who scan long lists with a mouse, an app can offer closer rows:

```html
<html lang="en" data-adv-density="compact">
```

Rows, controls, sections and gaps get smaller, letters do not. A row in a DataTable goes from 40px to 32px. It works in both looks, and only where there is a mouse or a trackpad: a touch screen keeps its targets. Offer it as a setting and leave the normal rows as the start.

## What a page has to do

- For the public look, set the attribute on `<html>`, not further in, and in the HTML itself, so that it is there before the page is drawn. Menus and dialogs are drawn at the end of `<body>`, so a style covers the whole page.
- Build the page in `AppShell`. It draws the light behind the glass. Without it the glass lies on a plain ground, which works but looks flat.
- Set no background on `<body>` or on a box around the shell. It would hide the light.

Light and dark follow the device in both styles, and `data-adv-theme` pins a theme as before.

## When there is no glass

The surfaces are solid for a reader who asks for less transparency or more contrast, on paper, and in a browser that can't blur. In Windows contrast themes they are solid too, in the system's own colours, as in the public style.

The fade at the top follows the scrolling, which Chrome, Edge and Safari 26 can do. In other browsers the top bar is a plain, nearly solid strip.

## Rules for the library

- A component never asks which style it is in. If the two looks differ, the difference is a token with two values.
- Nothing exists in one style only: no component, no prop, no variant.
- The app style is where the library is developed first. A change for it must leave the public style as it is, to the pixel.
- The app style draws a box where the public one draws a line or nothing. Look at every size and gap with that in mind: what is as wide as its neighbour must share its edges.
- The app values are ours. The style guide covers the public material and says nothing about apps.
- New work is looked at in both styles, light and dark.

The values above `style` in `tokens/tokens.json` are the public ones, and those under `style` are what the app style changes. `npm run test:styles` measures the text against what lies behind it, in both themes, and the labels in the bars over all black and all white. Text in the muted grey does not hold over a dark photo in a light bar, so labels in a bar are full ink (`place-ink`). It also checks that boxes that stand together share their edges.
