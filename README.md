# @advisense/ui

Advisense interface components for React. The look is owned by the Advisense design system: apps choose components, variants and content, and get the brand exactly as designed.

## Use

```bash
npm install @advisense/ui
```

```tsx
import "@advisense/ui/styles.css"; // once, at the app root
import { Button, InfoPanel, TextField } from "@advisense/ui";

export function Contact() {
  return (
    <InfoPanel ground="green" title="Talk to an expert" actions={<Button>Get in touch</Button>}>
      We help organisations turn complexity into confident decisions.
    </InfoPanel>
  );
}
```

- No Tailwind is needed in the app. The stylesheet is precompiled and every class is prefixed `adv:`, so the app's own CSS or Tailwind can't collide with it.
- Components take no `className` or `style`. Layout around them (grids, gaps) is the app's.
- Dark theme: `data-theme="dark"` (or class `dark`) on any element. Accent grounds stay light by themselves.
- Fonts and Material Symbols load from Google Fonts via the stylesheet.

## Components

Foundations: `Logo`, `Icon`, `Heading`, `Eyebrow`, `Meta`, `Rule`
Actions: `Button`, `Link`
Content: `Tag`, `FilterChip`, `Status`, `StatusDot`, `Avatar`, `Tooltip`, `Card`
Forms: `TextField`, `Textarea`, `Select`, `Checkbox`, `Radio`, `ChoiceGroup`, `Switch`
Brand layouts: `InfoPanel`, `Hero`
Data: `Table`, `Stat`, `Progress`
Feedback: `Alert`, `Dialog`
Navigation: `NavBar`, `SideNav`, `Tabs`, `Breadcrumb`, `Pagination`, `Footer`

Guidelines and live previews for each are in the Advisense design system.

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

## Build

```bash
npm install
npm run build   # tokens → CSS vars + Tailwind theme → dist/advisense-ui.css, dist/index.js, dist/types
```

The build also writes `dist/advisense-ui.iife.js` (`window.Advisense`), which the design system uses for its live previews.
