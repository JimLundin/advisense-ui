# @advisense/ui

Advisense interface components for React. The look is owned by the Advisense design system: apps choose components, variants and content, and get the brand exactly as designed.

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
- Components take no `className` or `style`, in the types and at runtime. Lay out with `Page`, `Grid` and `Stack`. What the lock covers and where it ends: [docs/engineering.md](docs/engineering.md#where-the-lock-ends).
- Dark theme: `data-adv-theme="dark"` (or class `adv-dark`) on any element. Accent grounds stay light by themselves.
- Fonts and Material Symbols load from Google Fonts via the stylesheet.
- Behaviour (focus, keyboard, ARIA, positioning, swipe) comes from [Base UI](https://base-ui.com), the primitive layer shadcn/ui uses by default. APIs follow shadcn's compound shapes (`Dialog`, `DialogTrigger`, `DialogContent`…).
- Every screen from one set of components: phones, foldables, sideways phones, dual screens, tablets, laptops and desktops. `AppShell` puts navigation in a bottom bar, a rail or a side column; `SplitView` shows list and detail one at a time, side by side, or one per screen; Dialog becomes a bottom sheet on phones; tables stack into cards. Apps write no breakpoints. See [How components compose](docs/composition.md) and [Screens and form factors](docs/adaptive.md); `npm run demo` builds demo apps and a device lab.
- Give the app root `isolation: isolate` so portalled popups sit above app content.

## Components

Foundations: `Logo`, `Icon`, `Heading`, `Eyebrow`, `Meta`, `Rule`
Actions: `Button`, `ButtonGroup`, `Link`, `Toggle`, `ToggleGroup`
Content: `Tag`, `Status`, `StatusDot`, `Avatar`, `AvatarGroup`, `Card`, `Tile`, `Stat`, `Kbd`
Forms: `Form`, `Field`, `Input`, `InputGroup`, `Textarea`, `Select`, `Combobox`, `DatePicker`, `DateRangePicker`, `Calendar`, `Checkbox`, `CheckboxGroup`, `Radio`, `RadioGroup`, `Fieldset`, `Switch`, `Slider`, `NumberField`, `InputOTP`
Overlays: `Dialog`, `AlertDialog`, `Sheet`, `Popover`, `HoverCard`, `Tooltip`, `DropdownMenu`, `ContextMenu`, `Menubar`, `Command`, `CommandDialog`, `Toaster` / `toast`
App frame: `AppShell`, `Page`, `Grid`, `Stack`, `SplitView`, `List`, `ListItem`, `ActionBar`
Navigation: `NavBar`, `SideNav`, `NavigationMenu`, `Tabs`, `Breadcrumb`, `Pagination`, `Footer`
Layout: `InfoPanel`, `Hero`, `Accordion`, `Collapsible`, `ScrollArea`, `Separator`, `Empty`
Feedback: `Alert`, `Progress`, `Meter`, `Spinner`, `Skeleton`
Data: `Table` (+ parts), `DataTable` (TanStack Table), `Chart` (Recharts)

Helpers: `formatDate` prints the brand date format `YYYY / MM / DD`.

Accessibility (WCAG 2.2 AA target, keyboard, forced colours, dark theme) is built in and tested on every pull request; what is covered and what has never been verified is in [docs/accessibility.md](docs/accessibility.md).

Guidelines for each are in [docs/components](docs/components/README.md); see [docs/](docs/README.md) for brand foundations, engineering and decisions. `npm run gallery` builds a local preview page.

## Structure: one definition for everything

```
tokens/tokens.json            the only source of design values (exported from the design system)
scripts/generate-tokens.mjs   → src/styles/generated/tokens.css  (CSS variables, light + dark)
                              → src/styles/generated/theme.css   (Tailwind theme + type-* styles)
src/recipes.ts                shared patterns: focus ring, pill, selected, disabled, control box, text roles, grounds
src/components/*.tsx          components; each has one variant map and composes recipes
src/styles/base.css           tiny hand-written base (isolation reset, Material Symbols, one keyframe)
src/styles/index.css          build entry: Tailwind v4 with prefix(adv), unlayered
```

Rules for contributors:
- Never type a colour, font, size or radius into a component. If a value is missing, add a token to the design system.
- If two components need the same styling, it becomes a recipe.
- No `className`/`style` props, and no one-off variants.
- `npm test` must pass: static rules, typecheck, and the isolation and adaptivity checks in a browser. CI runs it on every pull request.

## Build

```bash
npm install
npm run build   # tokens → CSS vars + Tailwind theme → dist/advisense-ui.css, dist/index.js, dist/types
npm run demo    # demo apps + device lab → dist/demo/index.html
npm test        # rules, typecheck, build, isolation and adaptivity checks (once: npx playwright install chromium)
```

The build also writes `dist/advisense-ui.iife.js` (`window.Advisense`), which the design system uses for its live previews.
