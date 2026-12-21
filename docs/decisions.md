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
