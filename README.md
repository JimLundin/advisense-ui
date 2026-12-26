# @advisense/ui

Advisense interface components for React. The look is owned by the Advisense design system: apps choose components, variants and content, and get the look exactly as designed.

## Use

```bash
npm install @advisense/ui
```

```tsx
import "@advisense/ui/styles.css"; // once, at the app root
import { Button, InfoPanel } from "@advisense/ui";

export function Contact() {
  return (
    <InfoPanel ground="green" title="Talk to an expert" actions={<Button>Get in touch</Button>}>
      We help organisations turn complexity into confident decisions.
    </InfoPanel>
  );
}
```

- No Tailwind is needed in the app. The stylesheet is precompiled, every class is prefixed `adv:` and every CSS variable `--adv-`, so the app's own CSS or Tailwind can't collide with it or restyle it.
- Components take no `className` or `style`, in the types and at runtime, including through Base UI's `render` prop. Lay out with `Page`, `Grid` and `Stack`. What the lock covers and where it ends: [docs/engineering.md](docs/engineering.md#where-the-lock-ends).
- Dark theme: follows the device setting by itself. `data-adv-theme="dark"` or `"light"` (or class `adv-dark` / `adv-light`) pins any element to one theme. Accent grounds stay light by themselves.
- Fonts and Material Symbols ship in the package (`dist/fonts`, loaded by the stylesheet). Nothing is fetched from a third party.
- What you get is the app look, for everything one signs in to. A public page asks for the look of the style guide with `<html data-adv-style="public">`. Same components. See [docs/styles.md](docs/styles.md).
- How an app should work (agents do the work, people give it, review it and approve it; where things open, how they save, what to show when something is missing): [docs/apps.md](docs/apps.md).
- Wrap the app in `AdvisenseProvider` to give the library your router's link component (so navigation does not reload the page) and translations: [docs/components/AdvisenseProvider.md](docs/components/AdvisenseProvider.md).
- Only what you import ends up in your bundle: the package is one module per component.
- Behaviour (focus, keyboard, ARIA, positioning, swipe) comes from [Base UI](https://base-ui.com), the primitive layer shadcn/ui uses by default. APIs follow shadcn's compound shapes (`Dialog`, `DialogTrigger`, `DialogContent`…).
- Every screen from one set of components: phones, foldables, sideways phones, tablets, laptops and desktops. `AppShell` puts navigation in a bottom bar, a rail or a side column; `SplitView` shows list and detail one at a time or side by side; Dialog becomes a bottom sheet on phones; tables stack into cards. Apps write no breakpoints. See [How components compose](docs/composition.md) and [Screens and form factors](docs/adaptive.md); `npm run demo` builds demo apps and a device lab.
- Give the app root `isolation: isolate` so portalled popups sit above app content.

## Components

App-wide: `AdvisenseProvider`
Foundations: `Logo`, `Icon`, `Heading`, `Text`, `Eyebrow`, `Meta`, `Rule`
Actions: `Button`, `ButtonGroup`, `Link`, `Toggle`, `ToggleGroup`
Content: `Tag`, `Status`, `WorkStatus`, `StatusDot`, `Avatar`, `AvatarGroup`, `Card`, `Tile`, `Stat`, `Facts`, `Entry`, `Attachment`, `Code`, `CodeBlock`, `CopyButton`, `Markdown`, `Citation`, `Kbd`
Conversations: `Message`, `Question`, `Answers`, with `MessageBar`, `Activity`, `Plan` and `Timeline`
Forms: `Form`, `Field`, `Input`, `InputGroup`, `Textarea`, `Select`, `Combobox`, `DatePicker`, `DateRangePicker`, `Calendar`, `Checkbox`, `CheckboxGroup`, `Radio`, `RadioGroup`, `Fieldset`, `Switch`, `Slider`, `NumberField`, `InputOTP`, `FileUpload`, `Dictation`
Overlays: `Dialog`, `AlertDialog`, `Sheet`, `Popover`, `HoverCard`, `Tooltip`, `DropdownMenu`, `ContextMenu`, `Menubar`, `Command`, `CommandDialog`, `Toaster` / `toast`
App frame: `AppShell`, `Page`, `Section`, `Columns`, `Toolbar`, `Grid`, `Stack`, `SplitView`, `List`, `ListItem`, `ActionBar`, `MessageBar`, `DeadEnd`
Navigation: `NavBar`, `SideNav`, `NavigationMenu`, `Tabs`, `Breadcrumb`, `Pagination`, `Footer`, `Steps`
Layout: `InfoPanel`, `Hero`, `Accordion`, `Collapsible`, `ScrollArea`, `Separator`, `Empty`
Feedback: `Alert`, `Activity`, `Plan`, `Progress`, `Meter`, `Spinner`, `Writing`, `Skeleton`
Data: `Loaded`, `Age`, `Table` (+ parts), `DataTable` (TanStack Table), `Chart` (Recharts), `Sparkline`, `Matrix`, `NodeGraph`, `Board`, `Timeline`, `FileDiff`

Helpers: `formatDate` prints the brand date format `YYYY / MM / DD`, and `formatAmount` large amounts in one unit.

Check: `npx advisense-check` says where an app goes around the library: own HTML, CSS and colours, a missing part of the frame, an old version. See [docs/check.md](docs/check.md).

Motion is built in too: menus and dialogs grow out of what opened them, and everything respects a reader who asks for less motion. See [docs/motion.md](docs/motion.md).

Accessibility (WCAG 2.2 AA target, keyboard, forced colours, dark theme) is built in and tested on every pull request; what is covered and what has never been verified is in [docs/accessibility.md](docs/accessibility.md).

Guidelines for each are in [docs/components](docs/components/README.md); see [docs/](docs/README.md) for brand foundations, engineering and decisions. `npm run gallery` builds a local preview page.

## Structure: one definition for everything

```
tokens/tokens.json            the only source of design values (exported from the design system)
scripts/generate-tokens.mjs   → src/styles/generated/tokens.css  (CSS variables, light + dark)
                              → src/styles/generated/theme.css   (Tailwind theme + type-* styles)
scripts/fonts.mjs             → src/styles/generated/fonts.css + dist/fonts (self-hosted typefaces and icons)
src/recipes.ts                shared patterns: focus ring, pill, selected, disabled, control box, text roles, grounds
src/provider.tsx              app-wide settings: the router link (Anchor, Pressable) and the strings table
src/lock.ts                   own() and locked(): no class or style from outside
src/*.ts                      hooks, contexts and readers of text, one file per subject (docs/engineering.md)
src/components/base/          parts that do one thing, one file per family; each has one variant map and composes recipes
src/components/composed/      parts made from other parts
src/components/frame/         what holds a whole screen: AppShell, NavBar
src/styles/base.css           tiny hand-written base (isolation reset, forced colours, Material Symbols, toast stacking)
src/styles/index.css          build entry: Tailwind v4 with prefix(adv), unlayered
```

Rules for contributors:
- Never type a colour, font, size, radius, z-index or duration into a component. If a value is missing, add a token to the design system.
- If two components need the same styling, it becomes a recipe.
- A component uses parts of its own layer or a lower one ([What is built from what](docs/composition.md#what-is-built-from-what)).
- No `className`/`style` props, and no one-off variants.
- Only AppShell and the floating surfaces read the window. A page, and everything in it, responds to the width it is given.
- Never write `<a>` or a fixed English label: use `Anchor`/`Pressable` and `useStrings()` from `src/provider.tsx`.
- `npm test` must pass: static rules, lint, typecheck, what is published, and the isolation, behaviour, adaptivity and accessibility checks in a browser. CI runs it on every pull request.

## Build

```bash
npm install
npm run build   # tokens, fonts → dist/advisense-ui.css, dist/fonts, dist/index.js + dist/components, dist/types
npm run demo    # demo apps + device lab → dist/demo/index.html
npm test        # rules, lint, typecheck, build, isolation, behaviour, adaptivity and accessibility checks (once: npx playwright install chromium)
```

The build also writes `dist/advisense-ui.iife.js` (`window.Advisense`), which the design system uses for its live previews.
