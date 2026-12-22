# Changelog

Versions before 0.8.0 are described in the pull requests and in [docs/decisions.md](docs/decisions.md).

## 0.8.0 (2026-12-22)

Fixes the findings of the code review of 0.7.0. See "Code review of v0.7.0 and the 0.8.0 fixes" in [docs/decisions.md](docs/decisions.md).

### Breaking
- **Fonts are self-hosted.** The stylesheet no longer imports from Google Fonts; it loads `./fonts/*.woff2` from the package. Apps that import `@advisense/ui/styles.css` through a bundler need no change. Anything that copies `dist/advisense-ui.css` by hand must copy `dist/fonts` next to it.
- **The package is many modules, not one file.** Import from `@advisense/ui` as before. Deep imports of `dist/index.js` internals no longer work.
- **Shell variables moved off the page root.** `--adv-shell-top`, `--adv-shell-bottom` and `--adv-shell-safe-bottom` are set on the AppShell element; `--adv-shell-left` is gone; the `data-adv-shell-nav`, `data-adv-app-bar`, `data-adv-header` and `data-adv-fab` attributes are gone (the shell is `data-adv-shell`). The library no longer sets `scroll-padding` on the root.
- **Page, Hero and ActionBar follow their slot, not the window.** A Page in a narrow place is now laid out compactly on any screen. A Page renders one more wrapper element. ActionBar outside a Page no longer bleeds 16px.
- **`render` accepts an element only.** The function form is dropped, and class and style on the element are removed.
- **`SideNav` `onNavigate`** receives `(event, item)`. `onClick` on `Tile`, `ListItem` and the AppShell primary action receives the event.
- **`DataTable` `onSelectionChange`** is no longer called on first render.
- **Source files were split.** `Form.tsx`, `Inputs.tsx`, `Structure.tsx`, `Overlays.tsx`, `Layout.tsx` and `Navigation.tsx` became one file per component family. Exports are unchanged.
- **Tokens:** new `layer` and `motion` families and `container-medium`, `container-large`. Raw `z-index` and duration utilities fail `npm run check`.

### Added
- `AdvisenseProvider`: `link` (the app router's link component) and `strings` (translations and wording, with `locale`).
- `DataTable`: controlled `sort`, `search`, `selectedIds`, `page` with their handlers, `defaultSort`, and `rowCount` for server data. `DataTableColumn` and `DataTableSort` types.
- `Footer` `tagline`.
- `npm run lint` (ESLint with the React hooks rules) and `npm run test:behaviour`; both are part of `npm test`.

### Fixed
- `NumberField` uses the shared control frame: invalid and disabled looks, and 16px text on touch screens.
- A custom AppShell `header` of any height places sticky panes correctly (it is measured).
- `NavBar` re-measures when the web fonts arrive.
- A `ref` given to `TabsList` no longer disables its scroll fade.
- `Hero` escapes its image URL.
- The published package no longer contains the demos, the gallery, the test pages and the preview bundle.
