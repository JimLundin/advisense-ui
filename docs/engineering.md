# Engineering: the @advisense/ui package

The Advisense components are built as one versioned React package, `@advisense/ui`. Apps install it and get finished components. They don't configure, extend or restyle it: the look is owned here.

## Principles

1. **One source for every value.** `tokens/tokens.json` is the only place a colour, typeface, type size, spacing step, radius, control height or shadow is defined. The package's CSS variables, its Tailwind theme and its `type-*` text styles are generated from that file by `scripts/generate-tokens.mjs`. Nobody edits the generated files.
2. **One definition per pattern.** Anything used by more than one component is a recipe in `src/recipes.ts`: focus ring, pill shape, selected state, quiet hover, disabled look, control box, control heights, text roles and grounds. Components compose recipes and never restate them.
3. **One variant map per component.** If a variant isn't in the component's map, it doesn't exist. The library has no one-off sizes, colours or near-duplicates. For example, buttons and inputs share the same three control heights.
4. **A locked look.** Components accept no `className` or `style`. The types leave them out, and `own()` in `src/lock.ts` drops them at runtime from every set of props a component forwards, so plain JavaScript, a cast or a spread of untyped props can't get one through either. The same holds for the two other ways in: an element given as Base UI's `render` prop has its class and style removed (and the function form of `render` is not accepted), and a Base UI part the library re-exports as it is (a trigger, a close, a group) is wrapped with `locked()`. Apps choose `variant`, `size` and content. What every part that draws something does take is an `id` and `data-` attributes, on its main element, for tests, analytics and links; `npm run check` fails for a part that doesn't. (Options of a list take `data-` only: Base UI needs their ids.)
5. **Isolation.** Every class carries the `adv:` prefix and every custom property the `--adv-` prefix (theme classes are `adv-light` and `adv-dark`), so nothing collides with an app's own names. The stylesheet is compiled and unlayered, every utility and token declaration is `!important`, and a base reset with the weight of two ids clears app styles from library elements. An app's CSS can't outrank the library by layer, by a more specific selector or by redefining a variable on the page root. See [Where the lock ends](#where-the-lock-ends).
6. **Accessible primitives.** Interactive behaviour comes from [Base UI](https://base-ui.com) (`@base-ui/react`), the primitive layer shadcn/ui has used by default since July 2026: focus management, keyboard navigation, ARIA, positioning, swipe gestures. The library follows shadcn's component list and compound API shapes (`Dialog`, `DialogTrigger`, `DialogContent`…), but every part is styled here and none takes a class.
7. **Three layers.** Frame and surfaces adapt to the window; everything else, the page included, adapts to its own width or to the slot it is in; components compose only through each other's public API. See [How components compose](composition.md).
8. **One component, every screen.** There are no mobile variants. Five window size classes and two screen conditions (`short`, `tall`) come from `tokens.json` and are the only breakpoints; Tailwind's defaults are removed. AppShell turns its navigation into a bottom bar, a rail or a side column; SplitView shows one pane or two, by its own width; Dialog becomes a bottom sheet on phones; Page, Hero and ActionBar respond to the slot they are in, and Table, DataTable, Pagination and NavBar to their own width (container queries), so they also adapt inside narrow panels. On touch screens, controls grow to 48px, small or text-only targets get an invisible 48px hit area (the `touchTarget` recipe), and inputs use 16px text. Calendar days are the one exception at 44px, so seven fit across a folded phone. See [Screens and form factors](adaptive.md).
9. **One link, one vocabulary.** Every link goes through the app router's link component and every word the library shows by itself comes from one strings table, both set on [AdvisenseProvider](components/AdvisenseProvider.md). No component writes `<a>` or a fixed label.
10. **No third party at run time.** The typefaces and the icon font ship in the package (`dist/fonts`). The stylesheet calls no outside server.

## How it is built

| Step | Input | Output |
| --- | --- | --- |
| Generate tokens | `tokens/tokens.json`  | `src/styles/generated/tokens.css`, `src/styles/generated/theme.css` |
| Compile CSS (Tailwind v4, `prefix(adv)`) | recipes + components | `dist/advisense-ui.css` |
| Fonts (`scripts/fonts.mjs`) | Fontsource packages (dev dependencies) | `src/styles/generated/fonts.css`, `dist/fonts/*.woff2` |
| Bundle JS (esbuild) and types (tsc) | `src/` | `dist/index.js` plus one module per source file in `dist/components/` and shared `dist/chunks/` (ESM, so an app's bundler keeps only what it imports), `dist/types/`, `dist/advisense-ui.iife.js` (the preview gallery, `npm run gallery`) |
| Demo apps (`npm run demo`) | `demo/*.tsx`, `demo/lab.html` | `dist/demo/`: the demo apps and the device lab |

Runtime dependencies, pinned: `@base-ui/react` 1.9.0 (behaviour), `@tanstack/react-table` 8.21.3 (DataTable), `react-day-picker` 9.14.0 (Calendar, DatePicker), `recharts` 3.11.3 (Chart), `marked` 18.4.4 (Markdown), `@dagrejs/dagre` 3.1.5 (the places in a NodeGraph).

Tailwind is the authoring tool only: apps receive plain CSS and don't need Tailwind installed.

### What is where in `src/`

| File | What it holds |
| --- | --- |
| `components/base/*.tsx`, `composed/`, `frame/` | One file for each family of components, in the layer it is built in ([What is built from what](composition.md#what-is-built-from-what)) |
| `recipes.ts` | Shared classes, and nothing else |
| `lock.ts` | `own()`, `locked()` and their types: no class or style from outside |
| `provider.tsx` | The router's link and the strings |
| `surface.tsx` | Portals: theme and context for what is drawn at the end of the page |
| `content.ts` | What parts do with the text and children they are given |
| `hooks.ts` | State, refs and handlers |
| `motion.ts`, `styles/motion.css` | How things move ([Motion](motion.md)) |
| `measure.ts` | Does it fit? How tall is it? What scrolls it? |
| `focus.ts` | Where the focus goes, and opening what hides a field |
| `contexts.ts` | What a place tells the parts in it |
| `presence.ts` | Which shells and foot bars are on the page |
| `format.ts` | How dates, times passed and amounts are written |
| `filling.ts` | How controls describe themselves to the Form around them and take a value from it |
| `markdown.ts`, `graph.ts`, `diff.ts` | Readers of text. They know nothing of React or of how it is drawn |

## Using it in an app

```bash
npm install @advisense/ui
```

```tsx
import "@advisense/ui/styles.css";            // once, at the app root
import { AppShell, Page, ActionBar, Button, Field, Input, Toaster } from "@advisense/ui";

<AppShell title="Risk workspace" navigation={sections} primaryAction={{ label: "Give a task", icon: "auto_awesome", href: "/give" }}>
  <Page title="New risk" width="narrow">
    <Field label="Title"><Input /></Field>
    <ActionBar><Button>Save</Button></ActionBar>
  </Page>
  <Toaster />
</AppShell>
```

- **Themes:** the page follows the device (`prefers-color-scheme`), with no setup and no switch. `data-adv-theme="dark"` or `"light"` (or the classes `adv-dark` / `adv-light`) pins an element and everything inside it. Scrollbars are styled by the library everywhere: where they take up room it marks `<html>` with `data-adv-bars` and draws them without arrows. The page keeps the room of its own bar free when it has nothing to scroll (`scrollbar-gutter`, under the same mark), so an app sets nothing for that. Accent grounds stay light automatically. The element that carries `data-adv-theme` is painted with the theme's surface and ink. See [Accessibility and themes](accessibility.md).
- **Fonts and icons:** Playfair Display, Roboto, Source Code Pro and Material Symbols (weight 300) ship in the package as WOFF2 files, Latin and Latin Extended subsets, about 590 kB in all, of which a browser downloads only the faces a page uses. The stylesheet refers to them as `./fonts/…`, so a bundler picks them up with the CSS; when copying the stylesheet by hand, copy `dist/fonts` beside it. All four are under the SIL Open Font License 1.1.
- **React 18 or 19** is a peer dependency. The types are checked against both on every pull request. The checks in this repository run on React 18 in Chromium. For 0.14.0 the interactions were also run, by scripts kept outside it, in Firefox and WebKit, on React 18 and 19 (see "Interaction test of v0.11.0" in [decisions.md](decisions.md)).
- **Router and translations:** wrap the app in [AdvisenseProvider](components/AdvisenseProvider.md) to give the library the router's link component and any wording that is not English.
- **What is published:** `package.json` lists the files: the modules, the stylesheet, the fonts, the types and `tokens.json`. The demos, the gallery, the test pages and the preview bundle are built into `dist/` too, but are not part of the package.
- **Third-party types:** some props are the types of the library underneath (Base UI part props, TanStack column definitions, react-day-picker props). See [Decisions](decisions.md).
- <a id="security-policy"></a>**Security policy:** under a content security policy the library needs `'self'` for styles, scripts and fonts, when the app serves the files itself, and not `'unsafe-inline'`. Base UI adds one small style element (`base-ui-disable-scrollbar`) that a strict policy blocks. The browser reports it in the console, and nothing depends on it. Pages rendered on a server also carry `style` attributes in their HTML, and for those the policy has to allow `style-src-attr 'unsafe-inline'`.
- **Server components:** every module carries `"use client"`, so a Next.js server component can import and render the library directly. Functions (`formatDate`, `toast.add`) and `render` props that need a handler still belong in client code.
- **Style:** the app look is the default. `data-adv-style="public"` on `<html>` gives a public page the look of the style guide, with the same components. `data-adv-density="compact"` gives closer rows. See [Styles](styles.md).
- **Portals:** menus, dialogs and toasts render at the end of `<body>`, toasts above the rest. They keep a theme pinned around the place they were declared. Give the app root `isolation: isolate` so they always sit above app content.

## Where the lock ends

The lock covers the look: type, colour, spacing, borders, shape and shadow. Three things are outside it, and `npm test` does not test them:

- **Size and position.** An app selector that targets a library element directly (`.app button { height: 80px }`) can still set `width`, `height`, `display` or `position`. The reset leaves these alone because Base UI and the charts place elements with inline styles.
- **Variables redefined inside the page.** The token declarations on the page root are important, but an app that sets `--adv-ink` on an element inside the page changes it for everything in that element. It has to use the package's own prefixed names to do it.
- **`!important` in app CSS aimed at library elements** can beat the reset (never the utilities).

None of these happens by accident. Closing them fully would need Shadow DOM, which would cost theming by inheritance and Base UI's portals.

## Checks

`npm test` runs everything below, and CI (`.github/workflows/ci.yml`) runs it on every pull request and on main.

| Check | What it enforces |
| --- | --- |
| `npm run check` (`scripts/check.mjs`) | Window width variants and units (`vw`) only in the frame and surface components; no run of four or more classes written in two files; every forwarded-props spread goes through `own()`; no Base UI part re-exported outside the lock; every portal goes through `SurfacePortal`; no plain `<a>`; no raw `z-index` or duration; every custom property is `--adv-*` or one of Base UI's; no raw colours; prefixed theme classes; generated styles match `tokens.json`; components use only their own layer or a lower one, and never in a circle; one name for one thing ([Names](composition.md#names)); every exported part and prop has a comment and is in a guide, as the source has it; every part that draws something takes an `id` |
| `npm run lint` (ESLint) | The React hooks rules, no unused imports or variables, no unexplained `any`, no promise left without an answer, one way of spacing. In the library, the demos, the scripts and the tests |
| `npm run typecheck` | The library and the demos compile, with unused locals and parameters as errors. CI repeats it with the React 19 types |
| `npm run test:types` (`tests/types.mjs`) | An app that imports the built package gets its types, with `moduleResolution` set to `bundler` and to `nodenext`; typed rows are accepted and a misspelt column key is not |
| `npm run test:text` (`tests/text.mjs`) | Text from a model or a stranger never holds up the page: the readers of Markdown, graphs and diffs get texts made to be slow, and each has to be done within a second. No browser |
| `npm run test:package` (`tests/package.mjs`) | What npm would publish is whole: every file and dependency that a published file leads to is there, and nothing that was built for tests or previews |
| `npm run test:minified` (`tests/minified.mjs`) | An app's bundler shortens the stylesheet once more: after esbuild and lightningcss, the browser still reads every condition and every declaration in it |
| `npm run test:isolation` (`tests/isolation.mjs`) | In a real browser: a class or style passed at runtime never reaches the DOM, whether as a prop, on an element given as `render`, or on a re-exported Base UI part; hostile app CSS (element, class, id, universal, layered, variable overrides) changes nothing; content components fit slots of 240 to 600px; NavBar with seven links folds into its menu instead of overflowing |
| `npm run test:behaviour` (`tests/behaviour.mjs`) | Outcomes, not sweeps: every link goes through the provider's link; provider strings are used; Pagination shows and reports the right pages; DataTable sorts and selects by itself, obeys controlled state and leaves server data alone; a Page follows its slot, not the window; ActionBar never overflows; the shell's insets stay on the shell and a custom header is measured; Dialog returns focus; NumberField matches Input when invalid and on touch; parts composed with each other (a Form around a dialog, rich table cells, toasts over a dialog, popups from a pinned theme or a ButtonGroup, ten components as triggers) |
| `npm run test:joining` (`tests/joining.mjs`) | An open Question and the field of a MessageBar become one box by scrolling, a press or a key; each answer goes to its own question and only once; words stay with the question they were begun for |
| `npm run test:interactions` (`tests/interactions.mjs`) | One press or key does one thing and nothing typed is lost: Escape never clears a combobox; a press outside a dialog or sheet closes an open popup first; popups scroll on a short screen; a slider drags inside a sheet; SplitView keeps its place; DataTable's page, sort and count agree; closed tabs and sections keep their fields and open for a failed submit; menus, date ranges, InputGroup and NavBar |
| `npm run test:filling` (`tests/filling.mjs`) | A Form fills itself in from the answer of an AI: every kind of control describes itself, takes a value, sends it and gives it back on Undo; secrets are not told; what does not fit is left out and said; what the person changes is never lost |
| `npm run test:content` (`tests/content.mjs`) | Real content fits: every bar of a full chart is visible and its labels are whole at any width; DataTable keeps short values on one line; key figures shrink instead of breaking; words of 35 letters stay inside every titled part; a phone that is turned keeps its place on the page |
| `npm run test:steady` (`tests/steady.mjs`) | What one presses stays under the finger. No menu, list or popover in any preview moves the page when it opens; selecting, paging, opening in a conversation and going to a field at fault move nothing away; alerts and messages make room smoothly |
| `npm run test:motion` (`tests/motion.mjs`) | What moves starts where it was, ends where it belongs, can be turned round on the way and leaves nothing behind: dialogs, menus, sheets under a finger, choices, rows, folding, list and detail. With less motion nothing travels |
| `npm run test:slots` (`tests/slots.mjs`) | Whatever an app can reasonably put in a place that takes other parts or free text (about 2,100 combinations, in `tests/slots.scenes.mjs`) stands on its line, keeps clear of its neighbours, stays inside its place with equal room above and below, and is large enough to press. In narrow and wide places, with touch and with a mouse. Exceptions are listed with their reason, and one that nothing needs any longer fails |
| `npm run test:adaptive` (`tests/adaptive.mjs`) | Every demo view at 15 window sizes, including each size-class boundary: no sideways scroll, nothing outside the window, no console errors, no touch target under 44px |
| `npm run test:conditions` (`tests/conditions.mjs`) | The same screens when the device or the reader differs: nothing to read or press under a phone's camera or status bar, every destination in the rail at 320px high, room for the page at 320 × 256, print in the light theme without navigation or cut lists, text at 150% without sideways scroll and untouched by an app's html font size, a legend with colours in high contrast |
| `npm run test:styles` (`tests/styles.mjs`) | The app style in both themes: every text against the pixels behind it, at the top, scrolled under the bars and with a menu open; the contrast of every preview; solid surfaces for less transparency, more contrast and print. See [Styles](styles.md) |
| `npm run test:a11y` (`tests/a11y.mjs`) | axe-core (WCAG 2.2 A and AA) on every preview and demo route in light and dark; a Tab walk that fails on a missing or low-contrast focus outline, an unnamed control or a focused element under a sticky bar; pressed state survives forced colours. See [Accessibility and themes](accessibility.md) |

The browser checks run in the app style, which is the default. `npm run test:browser` (`tests/browser.mjs`), a part of `npm test`, runs them all, two at a time or more on a larger machine, and the ones that depend on the look once more in the public style (`LOOK=public`; `npm run test:public` for these alone), and a value that differs is written with `byLook(app, public)` from `tests/lib.mjs`. `test:styles` is about the app style alone.

The browser checks need Chromium once: `npx playwright install chromium`. When you add a component, add it to the narrow-slot scene in `tests/isolation.mjs`, and each prop of it that takes other parts or free text to `tests/slots.scenes.mjs`, and if it holds state or decides something, assert that in `tests/behaviour.mjs`; if it is a form control, call `useFillable` in it and add it to the first form in `tests/filling.mjs`; if it opens over other parts or can be hidden with something typed in it, assert that in `tests/interactions.mjs`; when you add a demo view, add it to `tests/adaptive.mjs`.

## Changing the design

1. Change a value in `tokens/tokens.json`. Never edit the generated CSS.
2. Change a component or recipe in `src/`, and its guideline in `docs/components/<Name>.md`. The section "Parts and props" there is generated from the types and comments in `src/`: run `npm run reference`. A new part goes in the `parts` line of a guide. If it changes what a component looks like, update its preview in `docs/previews/<Name>.html` and check it with `npm run gallery`.
3. Run `npm test`, bump the version and publish. Apps get the change when they upgrade, without touching their own code.
