# Decisions

Why the library is built the way it is. Record new decisions here, newest last, so the reasoning lives with the code.

## Ownership and isolation (2026-12-21)
- The library owns the look completely. Consuming apps choose components, variants, sizes and content only. No component accepts `className` or `style` (the `Locked<T>` type removes them).
- It ships as a versioned package with a precompiled stylesheet. Apps do not need Tailwind. Every class has the `adv:` prefix and the CSS is unlayered, so app CSS cannot collide with it or outrank it.
- It is deliberately *not* a copy-into-your-app kit like shadcn/ui. We take shadcn's component list and API shapes, not its ownership model.

## No duplicated definitions (2026-12-21)
- Every design value lives in `tokens/tokens.json`. CSS variables, the Tailwind theme and the `type-*` styles are generated from it.
- Every pattern used by more than one component is one recipe in `src/recipes.ts`. Each component has a single variant map. Near-duplicates are merged: for example, buttons, inputs and pickers share the control heights; Select and Combobox share the option rows; Table and DataTable render through the same table parts.
- In v0.2 we removed duplicate APIs rather than keep both: TextField became Field + Input, ChoiceGroup became Fieldset, FilterChip became Toggle, and the old Dialog and Tooltip were replaced.

## Stack (2026-12-21)
- React + Tailwind v4 (authoring only).
- Behaviour comes from **Base UI** (`@base-ui/react`), not Radix. shadcn/ui made Base UI its default primitive layer in July 2026, and we follow current shadcn.
- DataTable uses TanStack Table 8, Calendar uses react-day-picker 9, and Chart uses Recharts 3. All versions are pinned. Newer majors existed when this was written (TanStack 9, react-day-picker 10); we chose the known majors and can upgrade later.

## One component per pattern, every screen (2026-12-21)
- There are no mobile versions of components. Each one changes shape itself:
  - Dialog becomes a bottom sheet on phones.
  - NavBar and SideNav fold into sheets.
  - Table and DataTable stack rows into cards. They use container queries, so this also happens in narrow panels.
  - Pagination becomes "4 of 12".
  - Bar charts turn horizontal when narrow.
- On touch screens, controls grow to 48px and text inputs use 16px text, so iOS does not zoom in.
- Accessibility comes from the Base UI primitives (focus, keyboard, ARIA), plus contrast rules in the tokens. Status never relies on colour alone.

## Screens and form factors (2026-12-21)
- Jim asked for support beyond phone and desktop: foldables (folded and open), phones held sideways, tablets, laptops and desktops. Not a bespoke layout per device, but sensible transitions with the conventions of each format, such as bottom navigation on phones.
- We adopted Material 3's window size classes (compact under 600, medium 600, expanded 840, large 1200, xlarge 1600) as tokens, plus two conditions: `short` (height ≤ 480px, sideways phones) and `tall`. They replace Tailwind's default breakpoints, which are removed. Existing components moved from `sm`/`md` to `medium`/`expanded`.
- Navigation follows the M3 pattern: bottom bar on compact, rail on medium, expanded and short screens, side column from large (from expanded until v0.7.0). The primary action floats above the bottom bar on phones (thumb reach) and moves to the top of the rail or column elsewhere.
- Sideways phones are treated as short, not by width: they are wide enough for two panes but too short for top and bottom bars.
- Layout parts (Page, Grid, Stack, SplitView, ActionBar) are in the library so apps don't write breakpoints or margins. Grid uses auto-fit tiles instead of breakpoints.
- `AppShell` now takes `navigation` sections instead of a `sideNav` element (breaking change in 0.3.0). SideNav stays as a standalone component.

## Composition model (2026-12-21)
- Jim: adapting between sizes is the central requirement, and it should happen without anyone thinking about it. Components should compose through one clear, structured process, with no tying components into each other and no shortcuts. Frame parts (sidebars, headers, footers, slide-ins, popovers) have typical behaviour and always look the same; generic content (buttons, grids, widgets) changes size, position or layout by itself.
- So the library has three layers: frame and surfaces read the window; content reads only its own width (container tokens `narrow`/`regular`/`wide`, replacing Tailwind's defaults). Documented in [composition.md](composition.md).
- Cleanups made for it: AppShell no longer imports Button's private colour map (the floating action is a Button at the new `xl` size) or a private navigation part (it renders the public SideNav). SideNav lost its own phone drawer and is now a plain list. Calendar months wrap instead of reading the window. Chart reads the container token instead of a hard-coded 360px. Tag shape and the control frame are recipes shared by Tag, Combobox chips, Input and InputGroup.
- Added in 0.4.0: InputGroup, ButtonGroup (joins via context), Button `loading`, multi-select Combobox (ComboboxChips), DateRangePicker, Tile.

## Robustness review (2026-12-21, v0.5.0)
- A review of v0.4.0 against Jim's requirements found the structure sound but the lock on the look enforced only by types, the tokens global and unprefixed, no automated checks, and some adaptivity defects. Jim asked for all of it to be fixed.
- **Breaking in 0.5.0:** CSS variables are `--adv-*` (was `--ink`, `--surface`…); the theme switch is `data-adv-theme` / `adv-dark` / `adv-light` (was `data-theme` / `dark` / `light`). `tokens.json` keeps the design system's plain names; the generator adds the prefix.
- The lock: `own()` drops `className`/`style` at runtime; utilities and token declarations are important; the base reset has the weight of two ids and also clears margin, padding, radius and shadow. The reset is deliberately not important, so Base UI's inline placement styles still apply. What stays outside the lock is listed in [engineering.md](engineering.md#where-the-lock-ends).
- Touch: one `touchTarget` recipe gives small and text-only targets a 48px hit area. Line tabs are 48px tall on touch. Checkbox, radio and switch labels are padded to 48px on touch. Pagination and the one-time-code boxes now use the shared control heights (pagination 32px on desktop, was 36px; code boxes 48px, was 44px).
- Fit: NavBar measures whether its links fit instead of switching at a fixed width. Tabs fade at the hidden end. Buttons in a ButtonGroup share the width and truncate.
- `npm test` and CI enforce the rules from now on.
- Still open from the review: the shell insets are set on the page root, which assumes one AppShell at the root and a header of NavBar height.

## Accessibility and dark theme check (2026-12-21, v0.6.0)
- A check of v0.5.0 found that the keyboard focus outline was never drawn, plus contrast failures for red text in dark and muted text on the subtle fill, states that vanished in forced colours, and fields that could sit under the sticky action bar. All fixed in v0.6.0; the full list, the cause and what is still unverified are in [Accessibility and themes](accessibility.md).
- New in 0.6.0: tokens `status-red-text` and `track`; dark values for `status-green`, `status-blue` and `surface-subtle` (approved by Jim on 2026-12-22; not official brand codes); AppShell `skipLabel` and `sidebarLabel`; Card `headingLevel`; Pagination `label`; the `fc-*` forced-colours utilities; `focusRingInset`; `npm run test:a11y`.
- Changed behaviour: an element with `data-adv-theme` now gets the theme's background and text colour; charts are no longer a Tab stop (the values are in a screen-reader table instead); calendar day names start with the day number ("21 December 2026, Monday").
- Not done on purpose: chart colours on white stay as the brand guide has them (see Known limits).

## Device size review (2026-12-22, v0.6.1)
- Every demo view was captured at the nine device sizes and looked at one by one. One fault found and fixed: on laptops and desktops a Page inside a SplitView pane took the wide-window gutter (48px), so its title sat 24px to the right of the List rows. SplitView now tells its panes they are panes (context), and Page and ListItem share one `paneGutter` recipe.
- Known limits at the time (all three addressed in v0.7.0, below): on a dual-screen device only SplitView places content either side of the hinge, so a plain Page still runs under it; in the sideways-phone rail the top-bar actions sit below the destinations and are reached by scrolling the rail; the app title in the top bar truncates on the narrowest phones.

## Foldables are one screen (2026-12-22, v0.7.0)
- Jim corrected the reading of "foldable": it means a phone with one continuous folding screen (he named the iPhone Duo), not a dual-screen device with a gap. The `dual` condition and SplitView's hinge layout are removed. A foldable gets the size class of the screen in use and content flows across the fold.
- Two foldable shapes are covered in the device lab and the tests: tall (Galaxy Z Fold6: cover 323 × 792, inner 619 × 720, measured CSS sizes) and passport (iPhone Duo: cover about 466 × 678, inner about 890 × 626, which is Apple's panel pixels divided by 3 because no verified point sizes were published when this was written).
- Sideways phones must stay usable (Jim: many apps are unusable rotated). The top bar is no longer hidden on short screens: it sits at the top of the page unpinned, so its actions are reachable without taking height while reading, and the rail tightens so all destinations show at 393px of height.
- The side column now starts at large (1200px), not expanded. M3 keeps the rail through expanded, and a passport foldable opened (890px) with a 240px column left the detail pane only 290px. Tablets in landscape get the rail as well.
- Narrow screens truncate gracefully: beside an app name the top bar shows the logo symbol alone below medium, and the name ends in an ellipsis only when it still does not fit.

## Brand interpretations (not stated in the brand guide)
- **Shapes:** buttons, tags, toggles, segmented controls and pagination are pills with Source Code Pro labels, following the website example (guide p. 25). Panels, cards, inputs, tables and dialogs are square.
- **Status colours:** `status-red`, `status-yellow`, `status-green` and `status-blue` were sampled from the PDF, which prints no codes. They are **provisional** until brand confirms the values.
- **Spacing:** the scale (`space-half` 4px to `space-5` 64px, base 8) is a proposal.
- **Type sizes:** the screen sizes are derived from the guide's document sizes.
- **App-only tokens**, added for interfaces and not in the guide:
  - Type styles: `headline-xs`, `body-ui`, `body-sm`, `caption`, `label`, `eyebrow`.
  - Sizes: `control-sm/md/lg`, `nav-height`.
  - Colours: `surface-subtle`, `control-border`, `focus-ring`, `scrim`.
  - Shadow: `shadow-overlay`.
- **Date format:** dates print as `YYYY / MM / DD` everywhere (`formatDate`).

## Source of the brand
- The brand source is *Visual Identity Advisense ENG*, version 1.0 (PDF). It is kept internally and is **not committed**, because this repository is public. Everything the code needs from it is written down in [brand/foundations.md](brand/foundations.md) and `tokens/tokens.json`.
- Brand photography is not committed for the same reason. The previews use neutral placeholders.

## Repository
- The git repository uses the SHA-256 object format. Clone it normally; a SHA-1 repository cannot push to it.

## Code review of v0.7.0 and the 0.8.0 fixes (2026-12-22)
An independent review of the code found that the library broke some of its own rules. What was decided in fixing them:

- **A page is content, not frame.** Page, Hero and ActionBar used window breakpoints, so a Page in a 360px pane on a desktop was laid out for a desktop. They now respond to the *slot* they are in (a named container). Only AppShell, SplitView and the floating surfaces read the window. Screen height (`short`) stays a device condition any component may use, because no container can know it.
- **The shell's insets live on the shell.** They were variables on the page root set with `:root:has(…)`, which assumed one shell per document and a header of NavBar height, and repeated the bar logic in CSS and in the component. They are now set on the shell's own element in one block of `AppShell.tsx`; a custom header is measured; toasts portal into the shell. The library sets nothing on the page root any more: focus clearance moved from `scroll-padding` on the root to `scroll-margin` on focused elements inside the shell.
- **Links belong to the app's router.** Every link was a plain `<a>`, which reloads the page in a single-page app. All links now render through the link component given to `AdvisenseProvider`. We chose a provider over a `render` prop on each component so that an app sets it once and cannot miss one.
- **Wording belongs to one table.** About twenty labels were fixed in English. They are now the `Strings` table on the same provider, with English defaults. Advisense works in several Nordic languages; the library takes no position on which, it only makes every word replaceable.
- **The lock covers `render` and re-exported parts.** An element given as Base UI's `render` prop could carry a class and style, and sixteen parts were re-exported behind a type cast only. `own()` now strips a rendered element, the function form of `render` is not accepted, and re-exports go through `locked()`.
- **Third-party types are part of the public API, on purpose.** Compound parts take Base UI's props, DataTable takes TanStack column definitions, Calendar takes react-day-picker's props. Wrapping all of them in our own types would be a large surface to maintain and would hide documented behaviour. The cost is accepted and stated: a major upgrade of Base UI, TanStack Table or react-day-picker is a breaking change of this package and needs a major (or, before 1.0, a minor) version. The data-driven components own their types where it is cheap: DataTable's sort, selection, search and page are ours.
- **One module per component.** The package was one bundled file, so importing `Button` pulled in 417 kB. It is now one module per source file (a `Button`-only import is 9 kB), and the six grab-bag source files were split so that one file holds one component family.
- **Fonts ship with the package.** They loaded from Google Fonts at run time: a third-party request on every page view and icons that showed as words when it failed. The files now come from the Fontsource packages at build time (SIL Open Font License 1.1). Material Symbols ships as the static weight-300 face the design uses, not the variable font, which keeps it at about 350 kB.
- **Stacking order and durations are tokens** (`layer`, `motion` in `tokens.json`); components may not write a raw `z-index` or duration.
- **Not done, and why.** Component sizes typed as utilities (`w-72`, `max-w-180`) are still in components: turning each into a token is a design decision per value. `Chart`, `Skeleton`, `ScrollArea` and `Logo` still accept a pixel size. The package has no `license` field: that is the owner's call. React 19 is type-checked but has not been run in a browser.

## Usability evaluation of v0.7.0 and the 0.9.0 fixes (2026-12-22)
Every component was used the way a person would (mouse, keyboard, touch), and the findings were fixed in 0.9.0. What was decided in fixing them:

- **A date picker is a form control.** The trigger is a button, and a button holds no form value, so each picker lays an invisible input under its trigger. The input is the Field's control (name, `required`, validation), and the trigger carries the Field's label id, so the label, the error and the invalid look all arrive the same way as for an Input. Dates are submitted in ISO form (`2026-12-21`, a range as `from/to`), not in the display format.
- **A range is picked whole.** The app never sees half a range. Each opening starts a fresh range, because "does this press move the start or the end?" has no answer a person can predict.
- **Month and year are native lists.** They open the platform's own picker (a wheel on phones), cost no new component, and are styled as the caption. Typing a date into the trigger was considered and left out: the format is the brand's (`YYYY / MM / DD`), and a text box that accepts only that would be harder to use than two lists.
- **Field shows Base UI's message.** The message area had fixed children, which replaced the message. It is now built through `render`, the one place in the library that uses the function form, because the message is only available there.
- **Reset remounts.** A browser reset reaches native inputs only, and Base UI controls keep state of their own. Mounting the form's content afresh is the one way to return all of them to their defaults without each control listening for the event. The cost, stated in the Field guide, is that component state inside the form resets too.
- **Options keep their own names.** Inside a Field, a Checkbox or Radio with a label is a Base UI Field item, so the Field's label names the group rather than every option.
- **Small controls keep their size and get a hit area.** Toggle, segmented items, sort headers, breadcrumb links and the like stay visually small on touch screens and take the shared `touchTarget` recipe (an invisible 48px area), as Tag's remove button already did.
- **Left as they are, on purpose.** Keyboard focus can land on a disabled tab: this is Base UI's behaviour and follows the ARIA pattern. (Escape on a closed Combobox also cleared it; 0.14.0 changed that, see "Interaction test of v0.11.0" below.) The DataTable header checkbox selects the current page only. Focus after an app removes a Tag or dismisses an Alert is the app's to place, because the app removes the element. Tooltips do not open on touch; a tooltip must never hold information that is not available elsewhere. A ContextMenu's area is not focusable by itself: put a focusable element in it or offer the same actions in a visible menu. An icon-only Button needs an `aria-label` from the app.

## Resizing and visuals evaluation of v0.7.0 and the 0.10.0 fixes (2026-12-22)
The demo apps were swept at 64 widths from 280 to 2560px and two heights, the gallery at 12 widths, overlays were held open through resizes and rotation, and computed styles were compared with the brand tokens. The findings were fixed in 0.10.0. What was decided in fixing them:

- **The theme follows the device, and there is no switch.** Jim's call: apps should defer to the device setting. `tokens.css` holds the light values on `:root`, the dark values under `prefers-color-scheme: dark`, and after both the pinned themes (`data-adv-theme`, `adv-light`, `adv-dark`). All are `!important` with equal weight, so order decides and a pinned element wins over the device. Nothing is set by script, so there is no flash of the wrong theme.
- **Scrollbars are part of the look.** One thin bar in muted ink (since 0.23.1 in its own colour, `scrollbar`) everywhere, set in the base stylesheet on the page root and on every library element. `scrollbar-color` inherits and is set where a theme starts; `scrollbar-width` does not inherit and is set on each element. The ScrollArea component keeps its own thumb, which looks the same.
- **Chrome lines up with content.** NavBar and Footer use the same band gutter recipe as Hero (`bandGutter`), so one definition decides where content starts at every width.
- **A SplitView pane grows a little, text stops.** The list pane is `clamp(360px, 28%, 480px)` (`pane-width`, `pane-width-max`). The detail pane's Page is not centred (`--adv-page-margin`), which keeps its left edge steady. Lines of running text are capped by the new `Text` (720px) rather than by narrowing the whole pane, because tables and charts in the same pane do use the width.
- **`short` needs room.** The sideways-phone layout applies from medium width up. Below that a rail takes too much of the width, and the phone layout already works at any height.
- **Overlays close with their opener.** `useWhenHidden` watches the element that opened a drawer and closes the drawer when that element stops being rendered. This is tied to the opener, not to a width, so it stays right if the size classes change.
- **Calendar days and code boxes shrink before they overflow.** Touch targets stay 44px from 364px up. Under that the choice is between slightly smaller targets and sideways scrolling, and the smaller targets are the lesser fault on a 320px screen.
- **Stacked table checkboxes share a column** at the right, positioned inside the row, so labels and values keep one alignment down the card.
- **One accent per composition.** The Avatar fallback is neutral. The demo website uses green only.
- **Left as they are, on purpose.** Report tables tint every row light green, as the brand guide draws them. Roboto 500 and Source Code Pro 400 are in use for emphasis and mono labels. Below 290px (narrower than any supported screen) Card, Pagination and Popover can overflow. Two calendars on one page both expose a landmark named "Navigation bar" (from react-day-picker); not fixed yet.
- **Not checked:** Safari, Firefox and real devices. Scrollbar looks were checked in Chromium by computed style and by screenshot with classic scrollbars forced on.

## Side navigation on the iPhone Duo (2026-12-22)
Jim asked for the side rail on the iPhone Duo instead of the buttons along the bottom. The open device already had it; the closed one did not.

- **Shape decides, not a device width.** A phone screen gets the rail when it is at least 400px wide and at least 3:5 in proportion. The closed iPhone Duo is about 466 × 678 (0.69); ordinary phones are 0.46 to 0.58, browser bars included. The iPhone Duo's sizes are still estimates (the open screen is given as 890 × 626 or 951 × 669), so the tests cover a range around them.
- **400px is the floor** because an 80px rail then leaves the content 320px, the narrowest width the library supports.
- **It matches the platform.** Apple's [guidance for iPhone Duo](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo) moves tab bars and toolbars to the side on the closed screen, and on the open screen in landscape, to save height. Two differences: Apple puts them on the trailing edge and returns to horizontal bars when the open device is upright. We keep our rail on the left in both, the same as on every other size.
- **One condition.** `side-nav` and its opposite `bottom-nav` in `tokens.json` replace the width checks in AppShell, so the bar, the rail, the floating action and the insets switch together. This replaces the 0.10.0 rule that short windows need medium width.

## Architecture and composability review of v0.11.0 and the 0.12.0 fixes (2026-12-22)
An independent review composed screens the demos do not have. The layers held up; several combinations did not. Jim chose to fix the defects first (0.12.0) and to see the missing layout parts as a design before they are built.

- **A portal is a boundary, handled once.** React context follows a portal and the DOM does not, so a popup received its parent's shaping (ButtonGroup) and lost its region's theme. `SurfacePortal` handles both for every surface. The library's accent grounds are not pinned themes: a menu opened from a green panel follows the page.
- **Toasts sit above dialogs.** They had to be in the shell's element to inherit its insets, which put them under anything at the end of `<body>`. They now go to `<body>` and measure the insets instead. A failure reported while a dialog is open is the case that matters most.
- **A Form around a dialog passes the height on.** The alternative, a `form="id"` attribute on a footer button, works too but has to be known.
- **Triggers get refs.** React 18 drops a ref on a function component, and without it a popup has nothing to anchor to. React 19 hid this.
- **The tests now compose.** Earlier checks opened single components and the demos, so these faults stayed hidden.

## Layout parts (0.13.0, 2026-12-22)
The review of 0.11.0 found screens that apps could not lay out with the library alone. Jim saw the parts as prototypes on example screens first and chose the outline over a grey fill for sections.

- **Sections are outlined.** The thin square line matches tables and fields. On a grey fill the avatars, which use the same grey, lose their circles.
- **Named places, not loose alignment props.** Toolbar has `search`, `actions` and filters; Columns has `side`. An app says what a thing is and the part decides its width, order and wrapping. Generic `align` and `grow` props on Stack were left out, because each use would be a small layout of the app's own.
- **A row's controls sit beside its target.** A button in a button is invalid and can't be operated by keyboard, so `actions` is a separate place in the row. This also made room for rows with no target at all.
- **SplitView measures the height that is left.** CSS alone can only express it if every element between the shell and the SplitView passes a height on, and tabs, pages and the app's own wrappers do not. One measurement covers them all: made as tall as its window for a moment, whatever overflows is what the rest takes. It is measured again when something around it changes size.
- **760px for two panes** is the list's 360px and 400px for the detail. It keeps every screen that had two panes before.

## Interaction test of v0.11.0 and the 0.14.0 fixes (2026-12-22)
Every interaction was run in Chromium, Firefox and WebKit, on React 18 and 19, alone and inside a dialog and a sheet. Single parts held up; most of the 15 findings were two parts meeting. Jim chose to fix all of them. What was decided in fixing them:

- **Escape closes, it never clears.** Base UI clears a combobox when Escape is pressed on the closed box, which the ARIA pattern allows. In a multi-select that threw away every choice with one key too many, and nothing showed why. With the list closed the key now goes to whatever is around it, so in a dialog it closes the dialog, as from any other field.
- **One press outside, one layer.** A list closes when the pointer goes down and a dialog when it comes up, so one press closed both. The dialog now knows the popups inside it (`useModalLayer` in `src/surface.tsx`) and leaves a press alone that began while one was open. We chose this over making every popup modal, because that would block the rest of the dialog while a list is open.
- **Every popup fits the screen by one recipe** (`popupFits`): as tall as the room there is, then it scrolls. Tooltips are one line and do without it.
- **Hidden is not gone.** Panels of Tabs, Accordion and Collapsible stay mounted when they close. The cost is that their content renders up front; `keepMounted={false}` is there for a costly panel. It also means that fields in a closed panel are validated, so Form opens the panel that hides the first field at fault. Without that the submit button would seem dead.
- **SplitView owns the scroll position when it shows one pane**, because only it knows that two panes share one scroller. An app that scrolls to the top on every route change has to leave selection changes out; the demo did not.
- **DataTable shows a page that exists** without reporting a page change, since nobody made one. While server data loads the count is often 0, and a report then would send the person back to page 1.
- **NavBar's actions are one element that moves**, drawn through a portal. Rendering them in both places gave every search box two states.
- **The menubar opens the next menu itself in Safari's engine.** Base UI waits for `:focus-visible`, which WebKit does not grant when the menu was opened with the mouse.
- **Left as they are, on purpose.** After Back in a one-pane SplitView the focus is on the page, not on the item; tooltips do not open on touch.
- **Not checked:** Safari itself (WebKit's Linux build was used), real devices and screen readers.

## Polish within the visual identity guide (0.15.0, 2026-12-22)
Jim asked for a more polished look that stays with the guide, saw it as before and after pictures, and set the rule for it: **what the guide shows stays as it is; the gaps are ours to improve.** Every change was then checked against the guide's pages.

- **Back to the guide**, where the library had drifted: black lines that open a block and ruled information rows (pages 8 and 19 to 24), black labels with 0 tracking (13), alternating full and half green table rows (21), black axes and axis labels in charts (10), the status palette for ratings (9), plain icons (14) and the proportions of the photo panel (25).
- **Our choices in the gaps:** the black top edge of an outlined Section, the bar on a selected row, the bar on an Alert, screen sizes and spacing.
- **Tried and dropped, because the guide shows otherwise:** lining figures in Stat (page 11 shows Playfair's old-style figures), black outlines on chart bars (page 10 has none), and dark green rows for the report table in the dark theme (page 21 gives the two greens, and the palette has no dark ones).
- **Yellow in charts is faint on white.** The guide sets the colour and draws no outline. The value is in the tooltip and in the table that screen readers get, and the legend names the series.

## Second architecture review, of v0.14.0, and the 0.16.0 fixes (2026-12-22)
Eleven kinds of screens were built from the guides alone. The three layers held. Most defects came from one part not saying something about itself, so that the place decided for it. Jim chose to fix the defects first; new layout options and clearer prop names follow.

- **A part says how wide it is.** Page, Stack and Section stretch their children, which is right for a field and wrong for a button. The small parts now carry one recipe, `ownWidth`. The other way round, a part that measures its own width tells its parent nothing about its content, so in a row it became 0px wide; those parts now ask for the full line. We still left `align` and `grow` out of Stack.
- **The place says where rows start, and only the exception says so.** Before, a Section told rows to line up, and every other place got a gutter that was wrong. Now lining up is the normal case, and AppShell and the list pane of a SplitView say that rows reach their edges. This replaces three CSS variables.
- **Blocks or a sentence.** Bodies of tabs, accordions and dialogs hold either. They space blocks, but leave loose text alone, because a flex column would put a link in the middle of a sentence on a line of its own.
- **Closed panels open themselves.** Form used to search the markup for panels and press their buttons, so every new kind of panel had to be added there. Now the Form asks, and a panel that hides the field answers.
- **One toolbar.** DataTable drew a search row of its own. It now draws Toolbar, and actions on the selection take the place of the table's own actions, so that the row never grows a second line of buttons.
- **Left as it is, on purpose:** ActionBar, DialogFooter and AvatarGroup set the width or ring of their direct children (see [composition.md](composition.md)).
- **Not checked:** Firefox, Safari and touch.

## Second interaction test, of v0.14.0, and the 0.17.0 fixes (2026-12-22)
Every interactive part was tried again, this time in combinations: a form in a dialog in a form, a list in a popover, errors from the server. Twelve findings; Jim chose to fix them all. Each library fix has an assertion in `tests/interactions.mjs`.

- **A form answers only to itself.** React sends events up through portals, so a form in a dialog reached the form it was written in. Form ignores submits and resets that did not start on its own element.
- **Every layer that can hold a popup uses `useModalLayer`.** Popover and the folded NavBar were the two that did not.
- **One locale.** Numbers follow the provider, as dates already did. The cost is that an app that sets no locale gets `en-GB` where it used to get the browser's. It is the predictable choice: "2,5" must not mean two things in one app. In an English app it is still read as 25, because the comma groups thousands there.
- **Focus that disappears goes to the nearest part that is left** (`useKeepPlace`): the parent of an alert, or the table around a row that its own menu deleted. It never takes focus that has already moved elsewhere, and it stays out of elements that are not the library's.
- **Selection is what exists.** A table with all its data drops ids that are gone. With server data it cannot tell a deleted row from one on another page, so that is left to the app.
- **Long names break or shorten in the part that shows them,** not in the app. Running text breaks; pills keep one line.
- **Not checked:** Safari itself (WebKit was), real devices and screen readers.

## A side column that comes first, and Entry (0.18.0, 2026-12-22)
Jim saw both on example screens at desktop, foldable and phone sizes before they were built.

- **Filters unfold in place.** The other option was a panel that slides over the page with a "Show results" button. In place, nothing covers the results, the same behaviour suits the contents of an article, and Columns stays a content part: a panel is a surface and would have to know about the window.
- **One copy of the content.** The side column is folded in CSS by the width of Columns, so what is ticked in it stays when a phone is turned or a window is resized.
- **A label is required** when the side comes first, because it becomes the button. TypeScript asks for it only then.
- **Entry is not a ListItem.** A row is short, has a line under it and usually opens something. An entry is read where it stands, so its text is never shortened.

## Second check of visuals and resizing, of v0.15.0, and the 0.19.0 fixes (2026-12-22)
With ordinary content the library held at every size. The faults came with the content of real work: large amounts, long names, twelve months of four series. Jim chose to fix all 23 findings and, where charts and the phone hero had drifted from the guide, to follow it.

- **Charts work out their own room.** Axis labels are mono, so their width follows from their length and nothing has to be drawn and measured first. From that the chart decides whether bars stand or lie, whether names wrap, slant or thin out, and how tall horizontal bars have to be. A bar is never thinner than 5px: before, the line that separates bars covered them.
- **One colour family per chart**, solid pies with shares on them and semibold labels, as on page 10. **The pale grid lines stay**, although the guide draws none, because they make values readable; Jim agreed. The order within a family puts the most different tints next to each other.
- **The top bar is always sticky.** On a short screen it used to turn static to scroll away, and browsers that see the element they hold on to change like that go to the top of the page. It now sticks just outside the screen, and comes back for keyboard focus.
- **A cell says what it holds after it is drawn.** Whether a value is short can't be read from the column definition, because a cell can draw anything. The cell looks at its own text instead.
- **Shrink, then break.** A key figure is one value: half of a number on the next line is a different number. Titles are text, so a word that is too long is hyphenated in the page's language (set `lang`), or broken where the browser has no rules for it. Only words of 16 letters and more are touched, where the browser can be told so.
- **Dates keep together** by no-break spaces that `Meta`, `Facts`, `InfoPanel`, `Card` and `Stat` put in dates written in the house style.
- **Not checked:** Firefox, Safari, real devices, enlarged text settings and print.

## One name for one thing, and generated prop lists (0.20.0, 2026-12-22)
The last two findings of the second architecture review. Someone who built screens from the guides alone had to open the source for 49 parts, and met the same thing under two names.

- **Renamed without aliases.** Old names kept beside new ones are a second definition of the same thing, and the package is not published yet. The changelog lists all of them.
- **`actions` is always elements.** Alert took a label and a handler and drew the button itself, so its action could never be a link or show that it was loading. The app now passes the Button. The cost is that it also chooses the size, which the guide states.
- **Handlers are named after the state and get its new value.** Table reported the pressed column and DataTable the new sort under the same name. Table now reports the sort too, in the same order.
- **`titleAs` instead of a number**, because Page and InfoPanel had it and it says what comes out.
- **Lists come from the comments in the source**, not from a second text. So a prop is described once, the editor shows the same words, and a missing comment fails the check.
- **Left as they are, on purpose:** names from the web and from the libraries underneath (`legend`, `src`, `onChange` with an event, TanStack's column definitions), and `sidePosition`, `sideLabel` and `sideNote` on Columns, which belong to `side`.

## Third architecture review, of v0.20.0, and the 0.21.0 fixes (2026-12-22)
Fifteen new kinds of screens were built from the published package in an app of its own. One serious fault, the calendar, and twelve smaller ones; Jim chose to fix them all.

- **A month has a width, its days share it.** Seven days of a fixed size can't fit a narrower place, and the window says nothing about the place. A month is now as wide as seven full days and never wider than its place. In a 240px side column a day is about 30px on touch, under our own 44px: a smaller target beats one that lies under the next column.
- **`npm run check` looks for `vw` too.** The rule that content never reads the window was only checked by variant names.
- **The box around it decides the spacing.** Tabs and Columns asked how wide the slot was, also inside a Section. A box now publishes its space (`--adv-box-gap`) and a slot clears it, so neither asks where it is.
- **Fieldset looks at what it holds.** Fields need room for their labels and options belong close together. Fields get the space of a Section (20px) and not of a Form (24px), so a group in a Section is not looser than what is around it.
- **Tabs scroll only when they have to.** A scroller cuts off the focus ring. A margin around it would make a page without gutters scroll sideways, so tabs that fit are in no scroller at all.
- **Repeated classes fail the check.** Five runs were written in two files each; they are recipes now, and four or more equal classes in a row in two files are reported.
- **The package is tested as a package.** `npm run test:types` compiles an app against what is built. The library's own typecheck reads `src` and could not see that the published types failed under one of TypeScript's two module settings.
- **Left for later, as Jim's choice:** a loading state for DataTable, a place for a message box under a conversation, an AlertDialog action that can wait, and `id` and `data-` attributes on the parts that don't take them. All four came in 0.24.0.
- **Not checked:** Firefox, Safari and real devices.

## Third interaction test, of v0.20.0, and the 0.22.0 fixes (2026-12-22)
The fixes of the first two rounds held. One serious fault was left, date pickers that ignored a disabled Field, and nine smaller ones; Jim chose to fix them all.

- **One key closes one layer, toasts included.** A dialog hears Escape on the document, so a toast over it keeps the key to itself.
- **Enter settles a Combobox before it submits.** Sending the old value while the box shows other text is a silent mistake; one more Enter is not.
- **A reset finds the control by what it is called** (kind, name, label), because everything in the form is mounted afresh with new ids. If it is gone, the focus stays at the form.
- **Tab asks for the scroll itself.** WebKit leaves scroll margins out when Tab moves the focus. AppShell asks the browser to bring the element into view once more, which changes nothing in the others.
- **The page a DataTable shows is the page it is on**, unless the app owns the page. With no rows at all it waits, because that is usually data on its way.
- **Not checked:** real Safari, real devices, screen readers.

## Third check of visuals and resizing, of v0.20.0, and the 0.23.0 fixes (2026-12-22)
Every demo screen at 16 sizes, in three browser engines, and this time also what the second check left out: print, larger text, zoom and high contrast. The screens themselves held. One serious fault was left: the camera of an iPhone held sideways covered the navigation. Jim chose to fix all 13 findings.

- **What the device covers is inherited, and used up on the way in.** The root says how much is covered at each side. The first part that makes room for it (the rail, a Page, a dialog) sets it to 0 for its content, so the room is never made twice. Grounds and photographs still reach the edges.
- **Content keeps clear by the larger of its gutter and the covered part,** not by both: 59px is already more air than a phone's 16px gutter. The price is that some phones now show one pane of a SplitView sideways where they showed two, partly under the camera.
- **No `rem`.** It would follow the reader's text size, but also an app's `html { font-size: 62.5% }`, and shrink the whole library. In a media query `1em` is the reader's setting alone, so the text scale is set there in steps (18, 20, 22, 24, 28 and 32px).
- **Only Chrome and Edge get the scale.** Firefox and Safari have text zoom, which reaches sizes in px. Firefox's text zoom also enlarges `1em` in media queries, so both together made text four times as large.
- **Print is a condition, not a mode.** Parts leave themselves out with one utility (`screen-only`), and one block in `base.css` holds the rest. Colours are printed regardless of the browser's setting: a rating without its colour is wrong, not just plain. The cost is ink for a black footer.
- **On a low screen things stop sticking.** Bars that stay in place help on a tall screen and leave nothing to read on a low one. The bottom navigation is the only one that stays.
- **The highlight of a selected row in a SplitView still reaches into the page's gutter,** so that the row's text lines up with the title.
- **Not checked:** real iPhones and foldables, and Safari itself. The covered parts were simulated in Chromium.

## Scrollbars in the dark theme, 0.23.1 (2026-12-22)
Jim saw that the scrollbar in dark looked the same as in light and stuck out. There were two causes.

- **The page's bar has a track in the page's ground.** It had none, and behind that one bar is the browser's canvas, not the page: a white strip beside a black page inside a frame, and #121212 in a window. Bars inside the page still have no track, because what they lie on shows through.
- **A scrollbar is not text, so it has its own colour.** Muted ink is light on black to be read (10:1). A bar only has to be found: 3.1:1, the value `track` already had. Light is unchanged.
- **A page is pinned on `<html>`.** The page's bar belongs to that element. A theme set on an element further in leaves the page's bar on the device's setting, by design: a dark panel says nothing about the page around it.
- **The device lab follows its own theme choice**, on the library's tokens. It was light, with the browser's scrollbars, around dark frames.

## The four missing pieces, 0.24.0 (2026-12-22)
The third architecture review found four things that no part could do. Jim saw the first three in example screens on a canvas and chose to build all four.

- **Loading is one prop, and the rows decide what it looks like.** Placeholders are for a table that has nothing yet. When there are rows, taking them away for a second is worse than showing them faded: the page would jump and the person would lose their place.
- **Faded rows are at 60%, not half.** They are still read while the new ones come, and at half strength the text falls under 4.5:1 on white.
- **MessageBar is not an ActionBar.** An ActionBar turns into a row under the content on a wide Page. A message box belongs at the foot of a conversation at every size.
- **It stays on low screens too,** where the ActionBar stops sticking, because a conversation is read and answered at the same time. It grows to 80px there instead of 160px.
- **The Page makes the room.** It sees that its last part is a MessageBar and becomes as tall as its place, which a SplitView tells it (`--adv-fill`). The app sets nothing.
- **It follows the conversation only for someone who is at the end.** Someone who reads further up is not moved.
- **Enter is a new line on touch screens,** as in every message app: there is no Shift+Enter on that keyboard.
- **A dialog that waits can't be cancelled.** The work has started, and a Cancel that does not stop it would lie. An app that closes the dialog itself still can; the late answer then closes nothing.
- **The library says that it failed, the app says why.** The rejected promise is not shown or logged, because its text is for developers.
- **`id` and `data-`, and nothing else.** Parts that forward all attributes of their element keep doing so. The others take these two (`PartProps`), which can't change the look, and `npm run check` finds a part without them. Options of a Select or Combobox take `data-` only: Base UI ties their ids to the screen reader's highlight.
- **Checked** in Chromium, Firefox and WebKitGTK, and on React 19 in strict mode. **Not checked:** real Safari, a phone's on-screen keyboard over the MessageBar, screen readers.

## The last check of 0.24.0, and the 0.24.1 fixes (2026-12-22)
Interactions, architecture and visuals once more, now with the four new pieces in it. One serious fault was left, in DataTable. Jim chose to fix all 9 findings, and that your own message comes into view when you send it.

- **A column's function is called, not made into a component.** TanStack's `flexRender` makes a component of it, so a function written in the app's component is a new component on every render. Asking apps to keep columns outside would leave the trap in place, with the guide's first example in it. Hooks in a `cell` function still work.
- **What scrolls is looked up each time.** The same conversation scrolls in its pane or with the page, depending on the width. A part that asks once is wrong after the first fold.
- **The place of a reader is kept from the foot.** It is the last message above the bar and how far it is from it. The top of the view differs between the two layouts (a header, a back button); the bar is there in both.
- **Bars announce themselves to the toasts,** as AppShell does. A toast is drawn at the end of the page and can't inherit where a bar is. It is measured when a toast comes or goes and when a bar or the window changes size, not while scrolling: a toast that moves can't be read.
- **Only a bar that stays at the foot counts.** On a wide page an ActionBar is a row in the content, and a toast is not moved for it.
- **A row hands the focus to its table or list, and no further.** When the whole view was replaced, the new view decides.
- **On paper a conversation is as tall as its text.** It was as tall as the window, and the browser moved it whole to the next page.
- **Checked** in Chromium, Firefox and WebKitGTK, and on React 19 in strict mode. **Not checked:** real Safari, real devices, a phone's on-screen keyboard, screen readers.

## The glass style and FileDiff, 0.25.0 (2026-12-23)
Internal tools asked for a look without the styling of the public material, and for a part that shows code changes. Jim: modern, a glass style, and "a separate style for the same components".

- **A style is values, not components.** Every difference is a token with two values, so a fix or a new component reaches both looks at once. Where a component held a fixed value that glass needs to change (a corner, a gap, a font), the value became a token that the brand style sets to what it was.
- **The brand style is unchanged to the pixel.** 80 screens at four sizes in both themes are identical before and after.
- **SwiftUI is the reference** (Jim: "Apple's swift ui should be a sort of guiding reference", and the Claude mobile app as inspiration). From it: glass for what floats and calm groups for what is read, bars set in from the edges, capsules, large bold titles, a selected row as a rounded fill. Not from it: San Francisco, which only Apple devices have, and inputs without an outline, which would miss the 3:1 contrast that WCAG asks of a field.
- **It is set on `<html>` and covers the page.** Popups are drawn at the end of `<body>`. A style further in would leave them in the other look.
- **AppShell draws the light behind the glass.** Frost over a plain ground is only grey. The light is the brand's green and blue, fixed to the window so it does not move under the reader.
- **An accent is a tint.** A full green row is the loudest thing on a dark page, and an internal tool has many of them. So the report table is tinted too.
- **Glass gives way.** Less transparency, more contrast, paper and old browsers get solid surfaces.
- **Contrast is measured on pixels,** because axe can't judge text on glass.
- **A token that names another token is written in every theme.** Written once on the root, it kept the root's colour inside an element pinned to the other theme.
- **FileDiff draws text and fetches nothing.** One file, one text. The app owns where it comes from and the page around it.
- **It never hides a change.** What can't be read as a diff is shown as it came, a text that was cut off says so, and invisible characters are written out. Someone may approve code on what they see here.
- **Lines wrap.** Scrolling each file sideways hides the end of the line that changed, most of all on a phone.
- **No colours by language.** It would need a parser per language, and red and green already carry the meaning.
- **What a pane hides for screen readers stays in the pane.** WebKit counted hidden words inside a long FileDiff in the height of the page, and the panes of a SplitView shrank to their minimum. The panes and FileDiff now hold what is placed in them.
- **Checked** in Chromium, and by eye in Firefox and WebKitGTK. **Not checked:** real Safari, real devices, screen readers.

## RiskMap, 0.26.0 (2026-12-23), replaced by Matrix
A team that builds with the library asked for "a 5x5 risk map with counts and squares you can click to filter". Jim said yes: "we should listen to the feedback from the implementers of our project". The guide has a palette for risk assessment but shows no map, so the drawing is ours.

- **The app brings the rating rule, and there is no default.** Where high begins is a decision of each organisation. A default would look right and rate wrongly.
- **Five by five, and three ratings.** That was asked for, and the guide's palette has three colours for ratings.
- **Full colour means "in the list".** A square with risks is full, an empty one pale. When one is pressed, the others turn pale too, so what is full is what the list shows.
- **The rating is written in the square.** Red and green are hard to tell apart for many people, and in the light theme both are dark.
- **One square at a time.** It is what was asked for. To see every high risk, a filter on the rating is clearer than pressing seven squares.
- **One Tab stop, with arrow keys,** as in the calendar. 25 stops would stand between the reader and the list.
- **A risk without a rating is counted under the map.** Left out silently, the map would look complete.
- **Checked** in Chromium, Firefox and WebKit. **Not checked:** real Safari, real devices, screen readers.

## The glass style beside the largest apps, 0.27.0 (2026-12-23)
Jim asked how the style compares with the biggest apps and with his own liquid glass study, and chose to build all four changes that came out of it.

- **Glass only on what floats.** A full-width band at the top and a tall box at the side frosted nothing much and drew two more containers. The top is now the page itself, and the side is part of the window.
- **The cover at the top comes with the scrolling.** A fade that is always there would dim the first lines of a page that has not moved. `animation-timeline: scroll()` ties it to the first 24px. A browser without it gets a plain strip.
- **The strip with Back has no cover of its own.** It can stand in the middle of a page, under tabs, where a cover would be a band. The button lies above the fade of the top bar.
- **No glass on glass.** The box in a MessageBar gave up its ground and outline for the bar around it. With more contrast asked for, the bar has a line of 4.6:1 or better.
- **How clear the bars are is set by the labels.** They hold 4.5:1 over all black and all white behind them. In the dark theme that takes a fill of 73%, not the 66% of the first trial.
- **Not taken over:** bars that shrink while scrolling, labels that disappear, very clear glass over text, and light that bends at the rim.
- **Checked** in Chromium. **Not checked:** Firefox, Safari, real devices, screen readers. The grey hint in an empty MessageBar is measured over the demo pages, not over a photo.

## Matrix instead of RiskMap, 0.28.0 (2026-12-23)
Jim on RiskMap: "we shouldn't really call our components literally like risk map, because that means it's either misnamed or it's so highly specified that it's bordering on non-reusable." It was the second: likelihood, impact, five steps and the word "risk" were fixed in it. So **no component is named after one business use, or fixed to it. That use is an example in the guide.**

- **The app gives both directions**, with its own values and names, in any number. A risk map is a Matrix with two numbered scales.
- **Ratings are a choice.** Without them the colour deepens with the count, in the first colour of the chart palette. It stops at a depth that still carries the ink in both themes.
- **The names of the columns are at the top**, as in every table. A risk map alone could have them at the foot.
- **Numbers replace the names of the columns only when a word doesn't fit**, which is measured, because the app's words can be of any length.
- **RiskMap is removed, not kept under its old name.** It was released the same day, and no app was told of it.
- Unchanged from RiskMap: no default rating rule, full colour means "in the list", the rating is written in the square, one square at a time, one Tab stop, and what has no place is counted.
- **Checked** in Chromium, Firefox and WebKit. **Not checked:** real Safari, real devices, screen readers.

## Review of the glass style, 0.29.0 (2026-12-23)
Jim saw "strange container sizes" in glass that he had not seen in the public look. A review found 14 faults, and he chose to fix all. Five of them concern bars and the side column; four of those went with 0.27.0.

- **The cause was one thing.** Most sizes are the same in both styles. The brand draws many containers as a line or not at all, and glass draws each as a box, so an odd size shows.
- **One gap in a Grid.** With 24px in one row and 16px in the next, tiles missed each other by 2 to 6px. `gap` keeps its meaning in the brand style.
- **What floats is 95% solid.** At 80% a dark button behind a calendar was a stain behind the dates, and at 90% it still was. The frost stays at the edges and in the bars.
- **One mark for the current page.** It was green in the side column and grey in the bar and the rail, so it changed when a window was resized. In the dark bottom bar the green is a little weaker, because its label must hold over a white photo.
- **A lone button is its own bar.** A capsule around a capsule said nothing.
- **On a very low screen the mark is tight.** Below 340px of height there is no room to give it.
- **Checked** in Chromium. **Not checked:** Safari, real devices, screen readers.

## New colours for the glass style, 0.30.0 (2026-12-23)
Jim liked the glass and not its colours: "I don't think the green and that stuff really works very well". Four directions were built on the real components (blue, graphite, dusk, copper), with a refinement pass over every screen.

- **Green has one meaning.** Light green marked the current page, the selected row, key figures and whole tables, beside a green that means low risk and one that means added code. In the dark theme its tint turned olive. In glass green is now only a good rating, a passed check or an added line.
- **One accent for all that is on.** Buttons, switches, ticks and progress had four different colours. They share the tokens `main-action`, `chosen`, `switch-on` and `accent`, which the glass style gives one hue.
- **The accent is no risk rating.** That ruled out a warm accent as the default: a tinted row beside amber and red ratings reads as a warning.
- **Status colours are tuned in glass only.** Text on red and green keeps 4.5:1. The brand has still not confirmed its own exact values.
- **The side column gave up its ground.** It began with a hard edge under the top bar, which has no ground of its own.
- **The search field shows no focus ring in glass.** It is the only field of its window and has the focus as long as that is open; the caret shows it.

## The app look becomes the standard, 0.31.0 (2026-12-23)
Jim: "for the 'internal' design we should promote it to be our app design. and we should look to make it more comprehensive. it will drive the ui and ux development the most, compared to the public facing presentation." He saw it on a canvas, with a whole example app, and chose to make it the standard look.

- **The line goes at signing in.** What one signs in to is an app, also when clients use it. The rest is public and follows the style guide. "Internal" had left out the apps for clients.
- **The default is the app look,** because nearly everything built with the library is an app. A public page is made rarely and by someone who has the style guide in front of them, so it is the one that asks.
- **Any value but `public` is the app look.** So the old name `glass` keeps working without a second set of rules.
- **Still one library.** The public values stay the base in `tokens.json` and the app style lists what it changes. Every new part works in both.
- **What was missing was found by building an app,** not by comparing lists of components: a board, steps, a history, file upload, short rows on a phone, a change of client and a page in the middle. Left for when an app needs them: a calendar view, lists with levels, editing in place and a choice of table columns.
- **A card can always be moved without dragging.** Dragging does not work with a keyboard or a screen reader, and badly on a phone, so the menu is the main way and dragging the quick one.
- **`stacked` uses the words of a ListItem** (title, description, trailing), so a table on a phone and a list are the same row.
- **`getRowHref` instead of a pressable row.** A link can be opened in a new tab and is read as a link. On wide screens only the title is one, so text in a row can still be selected.
- **Compact changes space, not letters,** and never on a touch screen.
- **The rules for behaviour are a page, not code.** They say which part to use when. The parts already do the rest.
- **Checked** in Chromium, at every size and in both looks and themes. The public look was compared with 0.30.0 picture by picture. It is the same, apart from the line numbers in a `FileDiff`, which were too weak on their tint. That came out when the accessibility check first ran on the review demo in the public look. **Not checked:** Firefox, Safari, real devices, screen readers.

## Speaking instead of typing, 0.32.0 (2026-12-23)
A team that builds with the library asked for a microphone on text fields, so that people can speak to their agents as easily as they type. Jim said yes, to be seen on a canvas first.

- **`Dictation`, a part of its own.** It is placed in a box and finds the box by context, so Textarea and MessageBar know nothing of microphones, only that something in them needs room.
- **Promises instead of a state from the app.** The team suggested that the app passes the state in. `onStart` and `onStop` return promises instead, as `onSend` does. The app then can't show "listening" while nothing listens, the text arrives exactly once, and an answer to a recording that was thrown away is ignored.
- **The library adds the text.** Where the cursor is, spaces, a selection, focus and Undo are easy to get wrong in every app.
- **A failed transcription can be tried again with the same recording.** Two minutes of speech are more to lose than a typed line.
- **"Done" is a word, not a square.** A stop sign does not say whether the text is kept.
- **The line that moves is the accent, not red.** Red is a high risk in our apps.
- **The bar gives its place to the recording.** On a phone there is no room for a box, a line, the time and three buttons. A text that is already written stays in sight, above.
- **A problem takes the same one row as the recording.** It first stood above the box as a row of its own, and on a phone as two or three. Jim saw it on the canvas and found it strange. So the messages are a few words, and the second sentence shows only where it fits.
- **On a touch screen the box does not take the focus afterwards:** the keyboard would cover the text one wants to read.
- **Not in fields of one line.** A phone's keyboard has a microphone for those.
- **Checked** in Chromium at every size and in both looks and themes, and the main steps in Firefox and WebKitGTK with React 19. The recorder in the guide was run with Chromium's pretend microphone. **Not checked:** a real microphone, real Safari and phones, screen readers, and Undo in Safari (it did nothing in WebKitGTK).

## Work that is going on, 0.33.0 (2026-12-24)
Jim: "we should have spinners and such in the agent views". Spinner, Progress and Skeleton existed; nothing said what an agent was doing, for how long, or which step it was at.

- **One new part, three new props.** Only the line about the present moment was missing (`Activity`). Steps, lists and conversations had their parts already, so those got a state instead of a second version.
- **Named for work, not for agents.** An import or a long search shows in the same way.
- **The time counts by itself.** Nobody knows how far an agent has come, so a bar would be made up. The seconds show that it is alive.
- **Only the label is announced.** The detail and the seconds change too often for a screen reader.
- **A ring for the many, a turning sign for the one.** A list with ten turning signs is hard to read. The dot also keeps its colour and place when the work is over.
- **Timeline follows a job, Steps leads a person.** Steps can be pressed to go back; a job's steps are read.
- **With reduced motion a spinner fades** instead of standing still.

## Conversations and agents, 0.34.0 (2026-12-24)
Jim: "we need components for an agent chat and agent tool calls and such [...] make sure we are building within our design principles. and that our components are composable. we want to build in layers. we have base components, which then get composed to higher level components".

- **No AgentChat and no ToolCall.** A tool call is a step with a state and something behind it, and Timeline had steps with a state. It got `details`. The same row then serves an import or a nightly job. A chat is a Page of Messages.
- **Four new parts where nothing existed:** Message, Markdown, Question, Attachment. Under them the small ones they are made of, exported too: Code, CodeBlock, CopyButton, Writing.
- **Message beside Entry.** Entry shows a picture and a name on every turn. Between two that says nothing new, and on a phone it takes 56px from every table and step. The two share Writing.
- **Work that is over stays as one quiet line.** People want the answer, and now and then how it came about. So Activity folds its steps, closed from the start. Vercel's AI Elements and assistant-ui fold their tool calls as well.
- **A question is never inside the fold.** An agent that waits for a person must be seen.
- **Question, not Approval.** Approving a step and choosing between three periods are the same thing to the person: work waits for an answer.
- **Suggested actions are questions too.** Jim: "you kind of generate like a decision with a list of options, and then you just allow the user to answer whatever they want. You don't actually have to have like a suggested list of suggested responses to not muddy the UI perhaps." So there are options in the one part, no separate row of suggestions, and the way to answer in one's own words belongs to the part and cannot be left out.
- **Options are data, not Buttons passed in.** An agent sends a list. The part then chooses the form, and the same list works on a phone. The box for one's own words is closed at first: with options in sight most people press one.
- **Markdown is the library's.** Without it every app would style the answers itself, and there would be as many looks as apps. We read with `marked`, which is small, has no dependencies and gives a list of tokens, so no HTML is ever made from the text.
- **Pictures in an answer are not loaded.** A page that the model has read can make it write a picture address with the conversation in it. Loading it would send that to a stranger.
- **No colours in code.** A highlighter is larger than the rest of the library together, and our readers are seldom programmers.
- **Stop takes the place of Send, and both show when there is text,** so that one can write on while the answer comes.
- **No format of a vendor in the library.** docs/conversations.md says which part shows which event; the app maps them.

## Sparkline, 0.35.0 (2026-12-24)
The first apps asked for a trend in their key figures and table rows, and drew it with a small Chart whose axes they hid. Jim: "We are here to provide ui. But we get to decide how it is done. As long as it follows our principles".

- **A part of its own, not a small form of Chart.** Without axes, legend, names and tooltip nothing of Chart is left, and Recharts for every row of a table is heavy. It is one SVG path that the page stretches, so it needs no measuring and is there in the first paint.
- **Stat takes content, not a list of numbers.** A `values` prop on Stat would have been the Sparkline's props a second time. The slot also takes a Meter, for the share of a limit, and whatever comes next.
- **At the foot of the tile,** so the lines of a row of tiles stand level whatever is written above them.
- **The place decides the height.** Nobody chooses a size: a line of text in a table, more in a Stat, which publishes it as `--adv-line-height`.
- **A line only.** The apps also asked for bars. Two forms for one job would be a choice without a reason.
- **No fill under the line.** A filled area says that the foot is zero, and here it is the lowest value.
- **No colour for good and bad,** as with `delta`.
- **Nothing to point at.** At 40px a tooltip is hard to hit and does not exist on a phone. A Chart is for reading values.

## NodeGraph, 0.36.0 (2026-12-24)
Jim, on answers from agents: "We need some markdown rendering", "and possibly also graphs", "no i mean node graphs".

- **We draw it ourselves, and take only the places from a library.** Mermaid draws with its own look, makes HTML and SVG out of text that a stranger may have written, and has had security faults of that kind. It also loads about 187 kB compressed for a first flowchart. dagre only does the sums, in 17 kB. No markup is ever made from the text.
- **Mermaid's way of writing, not one of our own.** Models already answer with it. We read flowcharts, the kind that is a node graph. compare.mjs, outside the repository, reads 35 texts with Mermaid too: wherever Mermaid can read one, we find the same boxes and lines.
- **All or nothing.** A text we can't read in full is shown as text. A process with a step missing looks right and is wrong.
- **A quiet line while it is written.** Boxes that jump with every new line can't be read.
- **Four kinds of box, no diamonds.** A diamond needs twice the room for the same words, which a phone does not have. An outline and a sign say "decision" too.
- **It turns before it shrinks, and shrinks before it scrolls.** A row of seven boxes becomes a column; text is never drawn smaller than 85%.
- **Boxes are HTML, only the lines are SVG,** so words wrap, follow the text size and use the library's own type.
- **Nothing to press or drag yet.** No app has asked for it.

## One place to write, 0.37.0 (2026-12-24)
The task app has the answers right above the one text field at the foot of the page. Our Question brought a box of its own, so with a MessageBar there were two places to write.

- **Answers is a part of its own, in a slot of the bar.** The app asked for `options` and `onAnswer` on MessageBar. That would be Question's props a second time, on a part that knows nothing of questions. Answers takes the same options and gives the same answer, and both draw the same buttons.
- **The buttons go while there is a message,** as they do in a Question. The app wanted them in sight all the time, but a filled "Send" above one's own words will be pressed to send them. They keep their room, so nothing moves, and a line says how to get them back.
- **The question is named in the bar.** Buttons that stay while the page scrolls would otherwise approve something out of sight.
- **Options that need a line each stay in the Question.** Three rows above the box would cover a phone held sideways. `hideOwnWords` takes the box away there. It is off unless set: without a bar, the way to answer in one's own words must not be missing.
- **No "This question / New task" on the bar.** What a message can be about belongs to the app. `actionsAbove` takes a ToggleGroup.
- **`opensAtTop`,** because a page with one long question under review opened at its end, past its title.
- **Checked** in Chromium. **Not checked:** Firefox, Safari, real devices, screen readers.

## A smaller message bar on wide screens, 0.37.1 (2026-12-25)
Jim, on the real task app on a computer: "the text field is very wide and because the button is above it it becomes very large".

- **A widest size of 56rem, in the middle.** The bar was as wide as its page, 1146px on a 1920px screen, for a line of a few words. In the public look the bar is a band to both sides of its place, so there what is in it is held to that width.
- **What is above the box moves beside it where both fit.** The box keeps at least 22rem, or the whole line. It follows from the width of the words and not from a breakpoint, so a long question takes a line of its own at any width.
- **The slot kept its name, `actionsAbove`.** A second slot for "beside" would have the app choose by screen size.
- **No place beside Send.** The answer and Send are at opposite ends, so the one is not pressed for the other. On touch there is also a gap between the two lines.
- **A button is as far from the side as from the top.** Jim saw that it was not. The room before text is the text's own (`Answers`), not the slot's.
- **A bare Button in the slot stays lit while one writes.** Answers is the part for it: it names the question and is put away.

## A review of the whole code base, 0.37.2 (2026-12-25)
Jim: "Let's spend some time making sure that our code base is in the best condition it can be". Nothing in how the parts look or are used was to change.

- **A text could freeze the page.** Four patterns in the reader of graphs tried the same spaces in several ways, so 19,000 signs, under the limit, took from a second to minutes. The rule for a reader is now that no two parts of a pattern can take the same signs, and `tests/text.mjs` holds it to that with texts made to be slow. The old and the new reader gave the same answer for 3.9 million made-up texts, 116,000 of them graphs.
- **One file per subject.** `recipes.ts` held the lock and handling of children beside the classes, and `hooks.ts` measuring, focus, contexts and what is on the page. They were split without changing a line of what they do.
- **Readers don't know the parts that draw them.** The types of a graph are in `graph.ts`, and NodeGraph passes them on.
- **Lists of files are read, not written.** The build, the rules and the package each had their own list of the files in `src`, and one had left out `provider.tsx`.
- **No formatter.** It would rewrite every file and break up lines that are one thought. Lint holds the spacing.
- **Three ways to wait for the app's promise were left.** A Question, a MessageBar and an AlertDialog differ in what they keep, close and say, and one hook for all would have had to know which it is in.
- **Left for later, each on its own:** newer major versions of TanStack Table, react-day-picker, TypeScript and React.

## A level above high, 0.38.0 (2026-12-25)
An app that builds with the library got a severity above High, called Critical. It drew it in the red of High, and its chart had to put the two in one bar. The guide's status palette is four colours and ends at red.

- **Black, and white in the dark theme.** The guide's own primary colours, so nothing is added to the brand and no existing colour moves. Of what we measured it is by far the furthest from red: 4:1 or more in every look, against 2.6:1 for a dark red. It is as far away for the three kinds of colour blindness.
- **Not a dark red.** It reads as "more than red" on white, but on black it can't be seen (1.5:1). There it would have to turn pale pink, which looks milder than High. **Not purple:** it is not in the guide, and is close to the blue of "in progress".
- **The mark is a diamond.** Five round dots differ by colour alone. A diamond also holds in high contrast, where all marks have one colour, and in grey print. It is also what parts it from the grey dot of "not assessed" in the dark theme.
- **No pattern in a chart.** Stripes are noise in a thin bar. The weakest pair is white and the bright yellow of the public dark look for the rare people who don't see blue and yellow (tritan); a line parts the bars, and the legend and tooltip name them.
- **An empty critical square has a line around it.** Pale black is grey, as is a square without a rating.
- **Alert and toast have no critical.** They say what happened to the user's action, not how serious a finding is.

## Phones in the task app, 0.38.1 (2026-12-25)
Jim, on the task app in a phone's browser: "We have the double row for approval button. We have the top right corner selector being entirely broken and its highlight is not the right size".

- **One answer shares the line with the box.** A line of its own for one word made the bar twice as high. What gives up its room is Send, which does nothing in an empty box.
- **The answer and Send are never there together, and never in the same place.** The answer is at the start and Send at the end, so a second press on Send can't approve.
- **The answer goes with the first letter, not when the box gets the focus.** Android can put the keyboard away without taking the focus from the box, and the answer would then stay away from someone who wrote nothing.
- **Two answers keep their line.** With the question and two labels there is no room for the box, and a menu would hide what is asked.
- **The top bar keeps its room on touch screens.** It was taken out because the controls are 48px there. A plain icon shows no difference, but a filled button became as large as the ground. Now the button is 40px in a ground of 48px, and what can be pressed reaches to the edge.

## The stylesheet in an app's build, 0.38.2 (2026-12-25)
Foundry Admin, on their task app: the bottom bar was 9px high on phones, in a build with Vite's defaults.

- **We write for minifiers too.** An app's bundler shortens our stylesheet again, and each does it in its own way. The faults were theirs, but only we can write the rule so that all of them keep it.
- **A check, not a list of forbidden forms.** `npm run test:minified` lets the browser read the stylesheet before and after. It found a second fault that nobody had reported: with lightningcss the cover under the top bar was gone.
- **`bottom-nav` is written out.** It must stay the exact opposite of `side-nav`: change the two together.

## One box for the question, the answers and one's own words, 0.39.0 (2026-12-25)
Jim, on the task app with 0.38.1: "the approve button now appears in the middle almost of the text field. we should try and design something that flows better with the layout [...] and we want it to stick along the bottom." Shown three designs: "i would join the question section into the text bar as a bigger box. with the text field at the bottom as the free option."

- **One box, read from the top:** what is asked, the answers, and the field for everything else. The field is one more way to answer, not a bar that buttons were put into. This replaces the rule of 0.38.1 that one answer shares the line with the field.
- **It has to stay low.** The same morning a box with a button above a wide field was "very large". Question and answers share one line where they fit, so it is two lines high with one answer on a phone and with four on a computer.
- **Nothing moves, and the answers go off instead of away.** They stand above the field and Send in it, so the two are never in one place. For a second after a message is sent they stay off.
- **The page has the edges of the box.** A conversation is one column of 896px at most. Before, the box was centred under a wider page and stood by itself.
- **What scrolls under the box fades out,** down to the edge of the screen, as it does at the top. Text showed under the box before.
- **The top bar is 64px high in the app look.** At 56px the ground of its actions stood 4px from the top of the window.

## What stands in our places, 0.39.1 (2026-12-25)
Jim, after three faults of one kind in the task app: "Clearly we need to do some quality passes on our components to make sure we clean up any of these sorts of bugs and issues." Each of them came from contents that we had not tried in a place that takes any part.

- **A place gives the line, the part puts itself on it.** `actionRow`, `quietEnd`, `quietStart` and `inLine` in `src/recipes.ts` say where the line and the edges are, as variables. A Button, a Switch, a CopyButton read them. A place never has to know which part is in it, and a new part has one thing to read.
- **What is seen lines up, not what can be pressed.** The ground of a ghost button is not drawn until the pointer is on it, so its words go to the edge of the text and the ground reaches past it. A filled button stands with its ground at the edge.
- **The table goes by the baseline.** A row has one line of words whatever its cells hold. Tops lined up only as long as every cell had plain text, and middles come apart in a row with text on two lines.
- **Actions that don't fit go below, they don't shrink.** The exception is the top bar, which has one line: there they scroll.
- **A check of combinations instead of examples.** `tests/slots.scenes.mjs` lists what an app can reasonably put in each place, `tests/slots.mjs` has the rules. An unreasonable content (ten toggles in a list row) is left out rather than excused. What is meant to be so stands in one list, with the reason.
- **Old beside new, whole apps too.** The check was satisfied with four changes that made tables and lists worse. Comparing every preview and demo with the version before showed them, so do both.

## Layers in the code, 0.40.0 (2026-12-25)
Jim asked for the library to be built in layers, base parts that are composed into higher ones. A look at the code showed that most of it was, but that nothing showed or kept it, and that some parts had their own version of what another part does. Jim: "Proceed".

- **Folders, not a list in a guide.** The layer of a part is where its file is, so that it is seen when the file is opened and the check has nothing to keep in step.
- **Base has one more rule than "nothing higher":** a base part uses others only as marks. Without it everything but the frame could be called base.
- **Props that an app can use too, instead of a back door.** DatePicker needed a Popover without a fixed width and the command palette a Dialog near the top. Both are ordinary props with a guide. For page numbers a prop would only have served Pagination, so Button reads a context there, as in a ButtonGroup.
- **Proof by picture.** Every preview and demo view, and the open and focused states, were compared with 0.39.1 in both looks, light and dark, on a phone and a desktop.
- **MessageBar waits.** Its text box is still its own, because the bar was being redesigned at the same time. Done in 0.42.1: the field is a Textarea that reads a context (`InBarContext`), since growing without a box of its own only serves the bar.

## A question that scrolls to the field, 0.41.0 (2026-12-25)
Jim, on 0.39.0: "this is better. but i think we can look at something like t3 code. or something else. where the question card flows into the bottom bar when you select it or it scrolls into view", and "it should be like the question box scrolls into position with the text field at the bottom". On a first page to try: "the buttons are already occupying the last row. we want the card to expand to hold the text field. [...] we should research how other modern applications do it". Of three layouts: "i think glean got the closest to what i envisioned. and i am not sure about the list option. on wide screens you lose the connection between the button and the option".

- **The field is the last answer.** Claude, Glean, VS Code and Lovable show answers as rows with a text field as the last of them. Where the field is apart from the answers (Cursor), people report that what they had chosen was lost.
- **The mark stands beside the words,** and the column is 704px instead of 896px, so a row and its button are never far apart.
- **Choosing and sending are two steps, with one button,** at the end of the last row. Only a single option answers in one press: there is nothing to choose, and the button has its name.
- **The scrolling is the animation.** `--adv-joined` goes from 0 to 1 over the last 56px, and both parts draw every state in between. Nothing plays by itself, so it can't be late or in the way, and it goes back the same way.
- **As one box they are opaque** (token `joined-ground`, 0.51.1). Two see-through halves show the page as a line where they meet between two pixels, and each has its own colour by what lies behind it.
- **The last bit is done for the person** (within 72px, with the spring `edge`, 0.36 s before 0.43.0), once they stop and only when they were on their way there. Never while there is text in the field. A touch or the wheel stops it.
- **Near the start of a page** there is nothing to scroll back to. The conversation then moves down to the field, and back up once the question is answered.
- **Nothing to write for apps.** The Page holds what is asked in it (`src/joining.ts`), Question and MessageBar find each other there. Where they can't be one box, because the question stands in a narrower place, it is answered in its own box as before.
- **Words stay with the question they were begun for.** They are not taken for an answer to another question that scrolls by.
- **`Answers` stays** for an app that wants one question in sight all the time.
- **Checked** in Chromium, in both looks, with a mouse, touch and a keyboard. **Not checked:** Safari, Firefox, real phones, screen readers.

## Motion, 0.42.0 (2026-12-25)
- Jim asked for "smooth transitions and apple like expand and contractions". The rules and what they cover are in [motion.md](motion.md).
- **The speed was tried, not reasoned.** Jim compared versions on a page: the first was too slow and not lively enough, the second still a little slow. The third is in the tokens: a menu is there after about 160 ms, before it was 130.
- **Springs in CSS.** They are sampled into `linear()` curves, so the browser plays them and a transition turns round by itself. A library for springs would keep the speed when something is turned round, but adds weight and runs on the main thread.
- **Heights are measured**, because `interpolate-size` is only in Chromium (December 2026).
- **The mark of a choice is there only on its way.** At rest each choice draws its own, as before, so nothing has to follow a change of size, forced colours or a server's first page.
- **A row that leaves is React's own element, put back for a moment.** A copy would answer twice for its ids and radio buttons.
- **`Sheet` followed the finger late** because our utilities are important and so beat Base UI's `transition: none`. It is now said in our own styles.
- **`MessageBar`, `Question` and `Answers`** are not part of it yet: they were being redesigned at the same time. The scrolling that joins a question to the field is their own.

## The device lab's options (2026-12-25)
- Jim: the section at the top "is now way too big. It would be better if those options were just integrated into the lab app itself". On a phone it took much of the screen.
- **The options are a sheet of the library's own parts**, opened from a button in the demo's top bar. The section at the top is gone, and the lab is built with the library like the demos.
- **A phone starts with the app as the whole screen**, because that is the size one holds. Larger windows start with all sizes, under a normal top bar.
- **The button is only there inside the lab.** A demo opened on its own has the top bar an app would have.
- **All sizes go to the same page together**, so the app's own navigation does what the row of views did.

## Nothing jumps, 0.43.1 (2026-12-25)
Jim: "Several elements jump around when interacted with". All demo views and previews were used at a phone and a desktop size, with the place of every element read in every frame, in Chromium and partly in WebKit.

- **The main cause was `:first-child` and `:last-child`.** Base UI puts empty parts that hold the focus beside the trigger of an open menu, so a button at the end of a row was no longer the last one and lost the margin that lines it up. Now `begins:` and `ends:` leave those parts out.
- **A conversation follows its end only for what comes by itself.** What a person opens in it stays where it was pressed.
- **Room is held where the need for it is known** (the line for a selection, a sixth week, seven places for page numbers, the main action of an app), and **made smoothly where it isn't** (`useRooms` in `src/motion.ts`). It animates a margin, which costs a layout in each frame, but everything below follows by itself in whatever it stands.
- **Left as it is:** closing something at the very end of a page makes the page shorter, so what is above comes down with it. Columns of a table still take the width their content needs, so they can shift when rows are filtered.

## Forms filled in from words, 0.44.0 (2026-12-25)
Jim: "We should make sure that any form we present to a user also has an ai integration so that the use can write to the ai for it to populate the form or talk to it to populate the form".

- **Connected once, there in every form.** A part to place in each form would be forgotten in some. So the Form has it itself, and the provider has the AI.
- **The controls describe themselves.** The app writes no second list of its fields for the AI, which would soon differ from the form. What a control says is what it can hold.
- **The library calls nothing.** Which model, where the text goes and what it may see is the app's to decide, as with Dictation.
- **Values go in as if the person had put them there:** through the control's own change, one at a time, each drawn before the next. An app that owns the values hears of them as always.
- **The answer is checked against the control, not trusted.** An option that isn't there is left out and named, never guessed.
- **Speech fills in at once,** where a Dictation elsewhere only writes. Here it can be undone and nothing is sent.
- **Over the form, not in it.** The first design was a box at the top of the form, the second a button there. Jim: "right now it just looks like another part of the form. the point is that it is an ai interaction that populates the entire thing for you". So it is a layer of its own: one glass pill that floats over the fields and is a box, a recording or a result when it needs to be.
- **It has a light of its own,** which nothing else has. Its colours are values of the style, like all others: the brand's data colours in the app look, black and light green in the public one. Glass, corners, shadow and springs are those of the other bars. The same light passes over the whole form while the AI works, because all of it is what the AI works on.
- **At rest it keeps its room. Opened, it takes what it needs** (0.48.3). The box went over the fields at first, so that nothing moved. Jim: "I would want the text box to push the form up instead of overlaying it. Atleast at the bottom otherwise you cant scroll to the last parts of the form".
- **In a dialog it stands with the buttons** (0.48.3). It floated over the fields there too, and always covered one. Then it had a strip of its own under them. Jim: "that brings it back to being a part of the form values. it should be on the level of the save/cancel in that case". On their line, at the left, it was still not right: "this should be more of an action button over on the right side just above the save and cancel". So it stands there, on pages too. What it does concerns the whole form, as saving does.
- **The box is the box of a conversation:** one line that grows, with one line around it. Its light gives way to the focus ring, because two lines around one box look like a fault.
- **A keyboard makes less room** (`useKeyboardRoom`). A phone lays it over the page and tells only `visualViewport`. Dialogs and sheets now stand in what is left to see, for every field in them. While one writes in the box there, the buttons under it make way. In a frame of another site a page isn't told, so there the browser scrolls to the box.
- **Not over one field,** nor where `hideFill` says so.
- **Limits:** fields that only appear because of an answer (a region after a country) are not filled in the same round. An inline Calendar, FileUpload and InputOTP are not filled in.
- **Checked** in Chromium. **Not checked:** Safari, Firefox, real phones, screen readers.

## Agents first, 0.45.0 (2026-12-25)
Jim asked whether the example apps assume "that the user will interact with it primarily using an agent? meaning the main interaction is reviewing work, issuing work and approving work. not actually doing the work". Only Tasks did. Jim: "we should target agent first ui and ux for all our examples and default components".

- **The work is the unit, not the chat.** Engagements had an assistant in a tab of its own, beside an app that one used by hand. Now each piece of work has a page, and the conversation about it stands there. The Assistant tab is gone.
- **Work is given from everywhere,** in one's own words: the start page, the main action, the search. The main action was "New engagement", a form; the form is still there, called "by hand".
- **A plan before new work, none for work that comes back.** Agreeing on a plan takes one press and saves a wrong result. For a weekly report it would only be in the way.
- **No new component for it.** Everything is made of parts that were there, which `demo/work.tsx` shows. What was missing was small and general: a change of a value in Facts, and work given from the Command. An "agent task" component would have fixed one app's order of things in the library.
- **What agents may do is the person's to set,** for each agent, with sending outside as the exception that no one can switch off.
- **By hand stays possible, and never leads.** People need it when an agent is wrong or away.
- **`demo/website.tsx` is a public page** and is not part of this.
- **The agents in the demos are pretend ones.** They go through their steps by the clock and always come to the same result, and say so.

## Totals in tables, 0.46.0 (2026-12-26)
Asked for by a finance app.

- **The app does the sum, the table says what of.** Currencies, rounding and figures that can't be added up are the app's to know. Which rows match the search on all pages only the table knows, so it hands them over.
- **A total that differs from what one can add up on the screen says so:** "Total of 40 rows" with pages or a search. Without that, a filtered figure in a screenshot would pass for the whole.
- **A function is not called for server data.** It would add up one page, and nobody would see that it is wrong.
- **A selection does not change it.** The figure at the foot would then mean different things at different times, and the app has `selectionActions` for the sum of a selection.
- **On a phone each total has its label,** also of columns that are hidden there. A row has a page of its own to look things up on, a total has none.
- **The look is what was there:** the line that opens a block of rows, and in a report the ground of the header. No new colours.
- **On paper it stands once.** Browsers repeat the foot of a table on every page, where it would read as the sum of that page.

## Room to write on a phone, 0.46.0 (2026-12-26)
Jim: "It gets cut off by the microphone and send button columns".

- **From the second line on the words stand over the buttons.** Beside them, each line had about two thirds of a phone's width, and half of it with a button in front too. One line stays beside them, so the empty bar is as low as before.
- **By share, not by width.** What matters is how much the buttons take, which the app decides with what it puts there: under 80% the words go over them.
- **Back only when the field is empty.** The whole width holds more words than the width beside the buttons, so going back as soon as one line is enough would go to and fro at the end of a line.

## Everything said to an agent is feedback, 0.46.1 (2026-12-26)
Jim: "We should also make feedback a central point of these uis", and "It might even be necessary to integrate it into the ai centric parts to really get access to it. Since asking people to open a dedicated section and write out their feedback is much higher than just writing free text or speech to an ai".

- **All of it is kept, and nothing is sorted.** In the first version the agent told feedback from a task, and a menu under the message corrected it. Jim: "i approve of the idea that every agent textbox is also the feedback. in the sense that we just collect it all to use as feedback". The menu is gone: it asked people to think about something that is of no use to them.
- **People are told before they write,** because otherwise all their words would be kept without their knowing. Once, until they close it: a line under every box would soon not be read.
- **They can see and remove it.** The page for that is not a place to write.
- **What came of it is shown.** People go on saying things when they see that it helps.
- **No new component.** Who reads it, how long it is kept and what is taken out is the app's to decide.

## A scrollbar that was hidden by someone else, 0.46.2 (2026-12-26)
Reported by an app on Windows: a ScrollArea in a dialog showed the browser's arrows.

- **The cause was our own rule.** Base UI hides the browser's bar with a small style element. Our base stylesheet gives every scroller a thin bar with the weight of three ids or classes, and won. A strict security policy blocks the style element as well, but the fault was there without one.
- **What hides a bar stands on the scroller,** as one recipe (`noScrollbar`) for ScrollArea and the rows of tabs. Nothing in the library rests on a style element that a script adds, and a check loads the library under a strict policy to keep it so.
- **Why no check saw it:** headless Chromium hides all scrollbars. The check now runs with them.

## One frame for all apps, and a check, 0.47.0 (2026-12-26)
Jim wants the apps that are built on the library to be "better. more cohesive". Apps built on the library looked alike and behaved differently. Our own three examples did too: `actions` took anything, and each filled it in its own way.

- **What every app has is a prop, not a slot.** An app gives the data of its search, its apps and its person. It can't choose the order, the icon or the words. `actions` is left for what only that app has.
- **The library holds no list of apps.** It draws what it is given. Who may open what is known elsewhere.
- **Home is where the logo leads.** One address instead of two: with `apps`, `homeHref` is the Home of the apps in the list. Collections of apps that are kept apart each have their own.
- **The error can't be forgotten.** `Loaded` asks for it in its type. A comment in a guide had not been enough.
- **A check instead of more guides.** It runs with the app's tests and names what to use instead. It has a way out with a reason, because an app sometimes needs what the library lacks, and the reason tells us what to build.
- **The check is one file with its parser in it,** since apps copy the library and don't install it.
- **`explain` instead of the server's text.** What a server says about itself is of no use to the person, and can hold what they shouldn't see.

## A bar that leads somewhere, and rows without a hole, 0.48.0 (2026-12-26)
Asked for by an app that ranks alerts by rule and by organisation, and that kept a CSS rule of its own for six key figures.

- **A link first, a press second.** "Show me these alerts" is a page with an address, so `getRowHref` has the name and the meaning it has in a table, and one can open it in a new tab or send it on. Filtering in place is the other case, and works as in a Matrix. A bare "a bar was clicked" would leave the address, the pressed look and the keyboard to each app.
- **The links lie over the drawing.** For a screen reader the drawing is one image, and what is in an image can't be pressed. They are drawn from within the chart, which knows where the bars stand, and the tooltip goes on working under them.
- **The category is the target, not the bar.** A bar of one alert beside one of four hundred is a line that nobody hits. In a stack one presses the category too, not a part of it: the parts are too thin on a phone.
- **An underlined name says that it is a link.** Without it nothing on a phone tells that a bar leads somewhere.
- **No number of columns on a Grid.** The app wanted three on a computer and two on a phone. What it did not want was a last row with a hole, and that follows from how many there are: two, three or six across divide six. So the Grid knows it, at every width, also in a pane. From seven on they stand as many across as fit: that is a table or a chart, not key figures.

## No arrows on any scrollbar, 0.48.1 (2026-12-26)
The same app, once its ScrollArea was right, still saw arrows in a tall dialog and in the list of a SplitView. Jim's rule is that a scrollbar never has the browser's default look.

- **The standard properties are not enough.** `scrollbar-width: thin` and `scrollbar-color` give the width and the colour, but Chromium keeps the arrows on Windows and Linux. Only a bar drawn from its `-webkit-` parts goes without.
- **Not everywhere.** A bar drawn that way always takes up room. On a Mac and on phones the bars lie over the content and go away, which is better, so they stay as they were.
- **So it is measured, once.** CSS can't tell the two kinds of system apart. AdvisenseProvider, AppShell, Page and every floating surface see to it that the document is marked (`data-adv-bars`) before it is painted. A lone part on a page without any of these keeps the bar with arrows.
- **Not a ScrollArea in each part.** It would put two elements between a part and its content, and the page itself can't be one.

## The browser's bar moves, the page doesn't, 0.49.1 (2026-12-26)
Jim, on his phone: the start page of the task app hitches when the bottom bar tries to recede.

- **It was the MessageBar.** It keeps what one reads in place above it when a screen folds or a keyboard comes. A browser's bar that recedes changes the height of the window too, so the page was moved back by a few pixels at every step, against the finger.
- **What tells them apart:** a touch screen, the same width, and less than 120px of height, the same measure that tells a keyboard from a toolbar for dialogs (`KEYBOARD` in `src/hooks.ts`). Then the place of the page is not set. Someone who is exactly at the end stays there.

## A plan that runs where it stands, 0.51.0 (2026-12-26)
Jim: "when we approve we get the suggested timeline to start running", and "maybe a bit more states than just waiting, running, completed? maybe failed. maybe some coloring?"

- **The parts were there, the whole was not.** Our own example showed a Timeline of waiting steps, took it away on the yes, and drew another one inside an Activity in a new message. Each app would have built that once more.
- **One part with the steps as data.** How far the whole has come follows from the steps, so a header can't say "running" over a step that failed.
- **No Start button in it.** A yes is given in one place, the Question at the box, for a plan as for everything else.
- **States beyond six only where a person does something else:** agree to it (`suggested`), look at it (`flagged`), or not wonder about it (`skipped`). "Queued", "retrying" and the like are words for `description`.
- **Solid colour where someone has to act, a tint where it goes by itself.** A list of green discs would shout louder than the one that failed.
- **It folds when done, also with something to check.** What came out comes first, and the line over the steps says how many there are to check.

## What an app still did by itself, 0.52.0 (2026-12-26)
An app that watches alerts listed the CSS it still had of its own, and two faults.

- **The chosen tab comes into view by itself.** It moves only when it is cut off or under the fade, and then so far that a piece of the next one shows. A row that a person scrolled stays where it is until the next choice.
- **The page always keeps the room of its scrollbar.** The app had set this itself, and it holds for every app: without it a page moves aside by 8px when what is on it grows, and when a dialog opens over a short page. The price is an empty strip of 8px on a page that never scrolls, such as a SplitView that fills the window. It goes with `data-adv-bars`, so a Mac and a phone have no strip. Known: in a frame whose theme is pinned after it was drawn, as the device lab does, Chromium leaves the strip in the old colour until something is drawn again.
- **The search has the focus before the next key.** Base UI gives it a frame later, which is right for a dialog that one reads first. In a palette one types at once. On a touch screen it is still Base UI's choice, because of the keyboard.
- **`numbered` on a List, not a part for sources.** A source is a row with a title and an address, as any other. Only the number was missing.
- **`formatDateTime`, not a second look for time.** Age is for people who ask how long something has waited. In a log the moment is the fact, and the zone belongs to it.
- **No width on a column or a picker.** The width of a column follows from what is in it: short values stay on one line, long ones wrap. A picker above a page belongs in a Toolbar, which gives it its place.
- **No Section without a title.** A box without a name says that something belongs together and not what. A table without a heading stands straight in the Page.

## A side column that can be collapsed, 0.53.0 (2026-12-26)
Jim: "we should be able to collapse it on desktop. and also there is a giant empty space above it up to the advisense icon", and "maybe the top right actions can be put there?"

- **The space had two causes.** The top bar held little and ran across the whole window, and the place of the main action was kept free on pages that have none.
- **The bar became the head of the column.** On a wide window the actions stood a metre from the navigation, in a band that was otherwise empty. Now everything of the frame is in one place, and the page gets 64px more height, which is what a laptop lacks.
- **The same elements in another place.** An app's own actions can hold state (an open popover), so they are drawn once and placed by CSS.
- **The main action comes after the destinations** in the column. On a page without one nothing is missing in between, and the destinations still never move.
- **Collapsed it is the rail that tablets have,** with names under the icons. Icons alone would save 24px and have to be learnt.
- **The person decides, not the app.** The choice is kept in the browser, for all apps at one address.
- **The rail is 96px from 600px up, not 80px.** An app had "Requirements" cut off. On a phone screen that is wide for its height it stays 80px, so that the page keeps 320px.

## Graphs and sources in reports, 0.54.0 (2026-12-26)
Jim, on the reports of the agent that watches alerts: "the graph is very good but it gets oriented along the left side, and we cannot interact with the steps. the citations in the text are also extra large, we might need something new for that?"

- **One mark for several sources.** Six small numbers in a row can't be hit one by one with a finger, and made large they break the line. So neighbours are one mark, and what it opens lists them all.
- **Data, not a callback.** The app gives the sources, and the library finds the numbers, draws the marks and opens them. With a callback each app would build the opening, the focus and the way back once more.
- **The same sources in a box of a graph.** The whole box is the target, and the numbers in it only say what it opens.
- **Beside the box, not under the graph.** A panel under the graph would push the text away at each press, and on a phone it can be out of sight. It opens at the side of the way the lines lead, so that the next step stays free where there is room.
- **A number without a source stays as written.** A mark that opens nothing would hide a fault.
- **Down is not a choice.** Models write `flowchart TD` out of habit, so it is read as no direction, and the lower of the two layouts is taken. The other directions are kept.
