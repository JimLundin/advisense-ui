# Styles: one library, two looks

The components, their props and their behaviour are one. A style is a second set of values for the same tokens.

| Style | For | How |
| --- | --- | --- |
| Brand (default) | Everything a client can see, and any app that says nothing | Nothing to set |
| Glass | Internal tools | `<html data-adv-style="glass">` |

```html
<html lang="en" data-adv-style="glass">
```

That is all. No import, prop or provider changes, and taking the attribute away gives the brand look back.

## What glass changes

The reference is Apple's SwiftUI, and the Claude mobile app (Jim, 2026-12-23).

- **Surfaces.** What floats over the page is frosted glass: bars, menus, dialogs and sheets. What is read (sections, tiles, figures) is a calm, nearly solid group on a warm grey page, with a faint light in the brand's green and blue behind it.
- **Bars.** They are set in from the edges of the screen: the bottom bar, the rail, the side column, `ActionBar` and `MessageBar`. The current destination has a rounded ground around icon and label.
- **Letters.** Roboto for headlines and labels instead of Playfair Display and Source Code Pro. Bold headlines, no capitals.
- **Shape.** Large round corners, one inside the other. Buttons stay pills, filled instead of outlined. The chosen option of a segmented control, and the current tab, is a raised pane instead of a black fill or a line.
- **Room.** Less space between and inside things on wide screens. Touch targets stay at 44px.
- **Accents.** A quiet green tint marks the current page and the selected row, in place of the full green. In the dark theme the main button is light green.

It does not change what a component does, its props, its order for the keyboard and screen readers, the status colours, or the logo.

## What an app has to do

- Set the attribute on `<html>`, not further in. Menus and dialogs are drawn at the end of `<body>`, so a style covers the whole page.
- Build the page in `AppShell`. It draws the light behind the glass. Without it the glass lies on a plain ground, which works but looks flat.
- Set no background on `<body>` or on a box around the shell. It would hide the light.

Light and dark follow the device in both styles, and `data-adv-theme` pins a theme as before.

## When there is no glass

The surfaces are solid for a reader who asks for less transparency or more contrast, on paper, and in a browser that can't blur. In Windows contrast themes the system's own colours apply, as in the brand style.

## Rules for the library

- A component never asks which style it is in. If the two looks differ, the difference is a token with two values.
- Nothing exists in one style only: no component, no prop, no variant.
- A change for the glass style must leave the brand style as it is, to the pixel.
- The glass values are ours. The style guide covers the public material and says nothing about internal tools.

The values are under `style` in `tokens/tokens.json`. `npm run test:styles` measures the text against what lies behind it, in both themes.
