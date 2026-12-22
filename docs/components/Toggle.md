# Toggle and ToggleGroup

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Toggle** is a pill that stays pressed: filter chips, or "Show archived". When pressed it turns black. It replaces the old FilterChip.

**ToggleGroup** is the segmented control: one option of a few (or several, with `multiple`). It has the same shape as the segmented Tabs. A group of one choice keeps a choice: pressing the selected option again leaves it selected. With `multiple`, every option can be off.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
