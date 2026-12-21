# Engineering: the @advisense/ui package

The Advisense components are built as one versioned React package, `@advisense/ui`. Apps install it and get finished components. They don't configure, extend or restyle it: the look is owned here.

## Principles

1. **One source for every value.** `tokens/tokens.json` is the only place a colour, typeface, type size, spacing step, radius, control height or shadow is defined. The package's CSS variables, its Tailwind theme and its `type-*` text styles are generated from that file by `scripts/generate-tokens.mjs`. Nobody edits the generated files.
2. **One definition per pattern.** Anything used by more than one component is a recipe in `src/recipes.ts`: focus ring, pill shape, selected state, quiet hover, disabled look, control box, control heights, text roles and grounds. Components compose recipes and never restate them.
3. **One variant map per component.** If a variant isn't in the component's map, it doesn't exist. The library has no one-off sizes, colours or near-duplicates. For example, buttons and inputs share the same three control heights.
4. **A locked look.** Components accept no `className` or `style`. Apps choose `variant`, `size` and content. Layout around components (grids, spacing between them) belongs to the app.
5. **Isolation.** Every class carries the `adv:` prefix, and the stylesheet is compiled and unlayered. An app's own Tailwind setup or CSS can't collide with the library's classes or outrank them.
6. **Accessible primitives.** Interactive behaviour comes from [Base UI](https://base-ui.com) (`@base-ui/react`), the primitive layer shadcn/ui has used by default since July 2026: focus management, keyboard navigation, ARIA, positioning, swipe gestures. The library follows shadcn's component list and compound API shapes (`Dialog`, `DialogTrigger`, `DialogContent`…), but every part is styled here and none takes a class.
7. **One component, every screen.** There are no mobile variants. Components change shape themselves: Dialog becomes a bottom sheet on phones; NavBar and SideNav fold into sheets; Table and DataTable stack rows into cards and Pagination turns compact under a set width of their own (container queries), so they also adapt inside narrow panels. On touch screens, controls grow to 48px and inputs use 16px text.

## How it is built

| Step | Input | Output |
| --- | --- | --- |
| Generate tokens | `tokens/tokens.json`  | `src/styles/generated/tokens.css`, `src/styles/generated/theme.css` |
| Compile CSS (Tailwind v4, `prefix(adv)`) | recipes + components | `dist/advisense-ui.css` |
| Bundle JS (esbuild) and types (tsc) | `src/` | `dist/index.js` (ESM), `dist/types/`, `dist/advisense-ui.iife.js` (the preview gallery, `npm run gallery`) |

Runtime dependencies, pinned: `@base-ui/react` 1.9.0 (behaviour), `@tanstack/react-table` 8.21.3 (DataTable), `react-day-picker` 9.14.0 (Calendar, DatePicker), `recharts` 3.11.3 (Chart).

Tailwind is the authoring tool only: apps receive plain CSS and don't need Tailwind installed.

## Using it in an app

```bash
npm install @advisense/ui
```

```tsx
import "@advisense/ui/styles.css";            // once, at the app root
import { AppShell, NavBar, SideNav, Button, Field, Input, Toaster } from "@advisense/ui";

<AppShell header={<NavBar items={…} />} sideNav={<SideNav sections={…} />}>
  <Field label="Work email"><Input type="email" /></Field>
  <Button>Talk to an expert</Button>
  <Toaster />
</AppShell>
```

- **Themes:** light by default. Set `data-theme="dark"` (or the class `dark`) on any element to switch it and everything inside it. Accent grounds stay light automatically.
- **Fonts and icons:** the stylesheet loads Playfair Display, Roboto, Source Code Pro and Material Symbols from Google Fonts. Self-host them later by replacing `src/styles/fonts.css`.
- **React 18+** is a peer dependency.
- **Portals:** menus, dialogs and toasts render at the end of `<body>`. Give the app root `isolation: isolate` so they always sit above app content.

## Changing the design

1. Change a value in `tokens/tokens.json`. Never edit the generated CSS.
2. Change a component or recipe in `src/`, and its guideline in `docs/components/<Name>.md`. If it changes what a component looks like, update its preview in `docs/previews/<Name>.html` and check it with `npm run gallery`.
3. Run `npm run build`, bump the version and publish. Apps get the change when they upgrade, without touching their own code.
