# Advisense

Risk, Resilience & Compliance. This is the Advisense visual identity (version 1.0) as a working design system: logo and symbol, colours, typography, icons, imagery and how they come together in reports, newsletters, LinkedIn, slides, the website and physical applications.

The identity should feel **distinctive, forward-thinking and consistent**. A restrained base of black, white and greys conveys precision and quiet confidence; two light accents, green and blue, bring modernity and momentum. Final templates (PowerPoint, email) and the image library are supplied separately; this system is the reference they follow.

## Content fundamentals

- **Write the name right.** `Advisense` in body text. `ADVISENSE` only in information labels (`ADVISENSE – ABOUT US`, `ADVISENSE | OPERATIONAL RISK`). Lowercase `advisense` belongs to the logo alone.
- **Sentence case everywhere**: headlines, body and information text. No title case, no all-caps headlines.
- **Tone**: credible, specialist and approachable. Headlines make one clear claim ("Established processes remain essential"); body text explains it plainly.
- **Information text** carries the facts around a piece: sender, type, date and names. Dates are written `2026 / 10 / 28`. Labels pair with a pipe or slash: `Advisense / Newsletter`, `ADVISENSE | OPERATIONAL RISK`.
- The standing tagline is **Risk, Resilience & Compliance** (also set as `ADVISENSE RISK RESILIENCE COMPLIANCE` in slide footers).

## Logo

The logo is the wordmark `advisense` with the symbol to its right. It is the most important identifier and comes in two versions only:

| Version | Use on | File |
| --- | --- | --- |
| Black | light grounds: `white`, `light-green`, `light-blue`, light photography | `logos/advisense-logo-black.svg` |
| White | dark grounds: `black`, `mid-grey`, dark photography | `logos/advisense-logo-white.svg` |

- **Placement**: upper-left or lower-right corner first. Centre, upper-right or lower-left are allowed when the format calls for it.
- **Clear space**: keep a free zone around the logo (the guide marks it on page 4); never crowd it with text or image detail.
- **Vertical use**: in tall formats (exhibition walls) the logo may run vertically, reading bottom to top.
- Always check contrast. Never recolour, outline, stretch or rebuild the mark, and never use the accent colours on it.

## Symbol

The symbol (`logos/advisense-symbol-black.svg`, `…-white.svg`) can stand alone where space is short or the sender is already clear: favicons, social profile images, as a quiet signature in the corner of slides, and as a recurring graphic element. On the LinkedIn company page the white symbol sits on `mid-grey`.

## Colour

### Primary

| Token | HEX | RGB | CMYK | Role |
| --- | --- | --- | --- | --- |
| `black` | #000000 | 0 / 0 / 0 | 0 / 0 / 0 / 100 | text, logo, icons |
| `white` | #FFFFFF | 255 / 255 / 255 | 0 / 0 / 0 / 0 | ground, panel over colour photos |
| `mid-grey` | #777670 | 119 / 118 / 112 | 0 / 1 / 6 / 53 | secondary text, profile ground |
| `warm-grey` | #B6B4AD | 182 / 180 / 173 | 0 / 1 / 5 / 29 | quiet fills, rules |
| `light-green` | #DEF39C | 222 / 243 / 156 | 9 / 0 / 36 / 5 | accent panel, highlights |
| `light-blue` | #DAE6FE | 218 / 230 / 254 | 15 / 10 / 0 / 0 | accent panel |

Use HEX on the web, RGB in PowerPoint and on screen, CMYK in print.

Neutrals lead; the accents are the energy. A composition carries **one** accent at a time: green or blue, not both. In reports, `light-green` is used at 100% and at 50% (`light-green-50`) to build hierarchy in tables.

### Secondary (data only)

Charts, infographics and diagrams with many series draw on `data-blue` #60A7FF, `data-periwinkle` #8597FF, `data-sky` #85DDFF, `data-aqua` #A9EAEF, `data-green` #89DE7B, `data-lime` #A2E272, `data-sage` #B3E0AF and `data-pale-lime` #C3F39C, plus the lighter greys `mid-grey-30` and `warm-grey-30` (the primary greys at 30%) from the status reporting & risk assessment palette. Keep these out of layouts, panels and type. Pair a blue-family hue with a green-family hue for adjacent series so neighbours differ in lightness as well as hue, and label values directly where you can.

### Themes and semantic tokens

Build with the semantic tokens; they switch with the theme.

- `surface`: white (light) / black (dark).
- `ink`: black / white. Headlines, body, information labels and icons.
- `ink-muted`: mid-grey / warm-grey. Secondary text, dates and captions (4.6:1 and 10:1).
- `hairline`: mid-grey at 30% / warm-grey at 30%. Lines between rows and around panels. The line that opens a block is `ink`.
- `on-accent`: always black. Everything placed on `light-green`, `light-blue` and the tints.

Accessibility: `mid-grey` on the accents measures only 3.6–3.8:1, so text on an accent panel is always `on-accent` (black). `warm-grey` is never text on white.

## Typography

Three open-source Google Fonts, all in sentence case:

| Role | Face | Token family |
| --- | --- | --- |
| Headlines and large text | Playfair Display Regular: editorial, credible, timeless | `serif` |
| Body copy | Roboto Regular, Roboto Bold for highlighted words | `sans` |
| Information, data, labels | Source Code Pro Semibold: technical and structured | `mono` |

The guide's document specification, kept exactly in the type styles:

- Headline (`headline`): Playfair Display Regular, 25 pt / 28 pt leading, 0 tracking.
- Body (`body`): Roboto Regular, 10 pt / 13 pt, 0 tracking; highlighted words (`body-strong`) in Roboto Bold.
- Information (`info`): Source Code Pro Semibold, 8 pt, 0 tracking.

`display`, `headline-lg`, `headline-sm`, `body-lg` and `info-lg` are screen sizes derived from the same ratios; the guide allows sizes and leading to be adjusted for format and content. Load the faces from Google Fonts: `Playfair+Display:wght@400`, `Roboto:wght@400;700`, `Source+Code+Pro:wght@600`.

## Icons

Use Google **Material Symbols**, and only that family. Icons are `black` or `white` depending on the ground, one size and stroke weight per application, and only where they add clarity: navigation, scanning, explaining something complex.

## Imagery

All photography comes from the Advisense image library.

1. **People & environments**: authentic people in professional settings, shot in a documentary, intimate style. Human, credible, approachable. Used for spokesperson posts, the LinkedIn company page and people-led stories.
2. **Abstract, technology, data & forms**: a mix of black-and-white and colour images, mainly as backgrounds. *Abstract* (change, complexity), *technology & data* (analysis, interpretation), *forms* (architecture and geometry: precision, attention to detail).

## The information panel

The signature layout device. Whenever text sits on photography, headline, text and information go inside a **solid, square-cornered panel**, so any image can be used without hurting readability:

- Over **black-and-white** photography: a `light-green` or `light-blue` panel.
- Over **colour** photography: a `white` panel (the image already brings colour).
- Inside: headline in Playfair Display, information line in Source Code Pro (`Advisense / Newsletter · 2027 / 01 / 28`), logo or symbol in a corner. Text is `on-accent` / black.

## Applications

- **Reports, guides, white papers**: a cover with a forms-category image and a panel; interior pages with strong headlines, clear hierarchy and tables highlighted in `light-green` at 100% and 50%. Running label `ADVISENSE | <PRACTICE>`.
- **Newsletters and email**: an image chosen for the subject, a panel per the photo rule above, a clear hierarchy and one obvious call to action.
- **LinkedIn**: two kinds of post. Spokesperson posts (a person, a quote in Playfair Display, name and title in Source Code Pro) and topic posts (insights, webinars, perspectives). Company page: people photography; white symbol on `mid-grey`.
- **Presentations**: the PowerPoint template, from title slides and dividers to dense content and charts; symbol as a quiet signature; footer `ADVISENSE RISK RESILIENCE COMPLIANCE`; secondary colours for charts.
- **Website**: professional and engaging, inspiring and modern, simple and clear, across desktop and mobile.
- **Physical**: name badges, business cards, key holders, name plates, stationery and exhibition walls (large type, photography, the vertical logo), all on the same principles.

## Interface components

Guidelines for each component: [components](../components/README.md).

The `@advisense/ui` package is the Advisense interface library (React). They apply this book to applications and the website, and the same rules hold:

- **Shapes.** Panels, cards, inputs, tables and dialogs are square. Buttons, tags, toggles, segmented controls and pagination are pills with Source Code Pro labels, as on the website example.
- **Type.** Headlines are Playfair Display, body text is Roboto and every label, button, tab, tag, date and table header is Source Code Pro. Components use the named type styles and never set their own sizes.
- **Colour.** Neutrals carry the interface. `light-green` and `light-blue` are grounds (InfoPanel, Card accent, selected rows, the current side-navigation item), never text. Everything on an accent is black in both themes. The status palette appears only in Status, Alert, risk views and chart series that are ratings; the data palette only in charts. Full `light-green` marks where you are and one key figure; `light-green-50` marks the selected row.
- **One of each.** One primary Button per view, one accent per composition, one key Stat on green.
- **Accessibility.** Text meets 4.5:1 on its ground, control borders 3:1 (`control-border`), and every control shows the 2px `focus-ring`. Colour never carries meaning on its own: Status always has a label.
- **Behaviour.** Keyboard, focus and screen-reader support come from Base UI primitives; the component set mirrors shadcn/ui (forms, overlays, menus, navigation, data table, charts).
- **Responsive.** One component per pattern, across phones, foldables, sideways phones, tablets, laptops and desktops. Five size classes come from the tokens; AppShell moves navigation between a bottom bar, a rail and a side column, and components change shape themselves (Dialog to bottom sheet, list and detail to one pane, tables to stacked cards). There are no separate mobile components. See [Screens and form factors](../adaptive.md).
- **Locked look.** Apps choose variants, sizes and content. They cannot pass classes or styles, so the look is defined only here. How the package is built and consumed is in [Engineering](../engineering.md).

## Assumed here (not in the guide)

This page describes the public style. Apps have [their own](../styles.md), which is ours and is the default of the library.


- The spacing scale (`space-1` to `space-4`, base 8) is a proposal.
- The screen type sizes listed above are derived, not specified.
- Square corners (`radius-none`) for panels, images, cards, inputs and tables are read from the examples. Buttons and tags are pills (`radius-pill`), as on the website example (p. 25).
- The black top edge of an outlined Section, the black bar on a selected row, the status-colour bar of an Alert, and icons without a frame are ours. So is how the dark theme uses the palette; it adds no accent colours of its own.
- `status-ink`, for critical, the level above high, is ours. The palette ends at red, so it is the primary black, white in the dark theme, with a diamond as its mark.
- The status colours (`status-red`, `status-yellow`, `status-green`, `status-blue`) were sampled from the PDF, which prints no codes. They are provisional. In the dark theme `status-green` and `status-blue` use `data-green` and `data-periwinkle`, and red text uses `status-red-text`, because the sampled colours are too dark on black (proposed, see [Accessibility and themes](../accessibility.md)).
- The UI type styles (`headline-xs`, `body-ui`, `body-sm`, `caption`, `label`, `eyebrow`), the control heights (`control-sm/md/lg`, `nav-height`), the frame sizes (`app-bar-height`, `bottom-bar-height`, `rail-width`, `sidenav-width`, `pane-width`, `fab-size`, `content-max`, `tile-*`), the window size classes and the semantic UI colours (`surface-subtle`, `control-border`, `focus-ring`, `scrim`) are additions for applications.
