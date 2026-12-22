# Toggle and ToggleGroup

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Toggle** is a pill that stays pressed: filter chips, or "Show archived". When pressed it turns black.

**ToggleGroup** is the segmented control: one option of a few (or several, with `multiple`). Each option is a **ToggleGroupItem** with a `value`. It has the same shape as the segmented Tabs. A group of one choice keeps a choice: pressing the selected option again leaves it selected. With `multiple`, every option can be off. Options that are wider than their place scroll sideways in it.

```tsx
<ToggleGroup aria-label="View" defaultValue={["table"]}>
  <ToggleGroupItem value="table">Table</ToggleGroupItem>
  <ToggleGroupItem value="chart">Chart</ToggleGroupItem>
</ToggleGroup>
```

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Toggle ToggleGroup ToggleGroupItem -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Toggle

A pill that stays pressed: filter chips, "Show archived". Pressed = black.

| Prop | Type | |
| --- | --- | --- |
| `icon` | `string` | Material Symbols name. With no children, the toggle is icon-only and needs aria-label. |

Also takes the props of Base UI's `Toggle`.

### ToggleGroup

Segmented control: one (or with `multiple`, several) of a few options. Items are ToggleGroupItem. A group of one
choice keeps a choice: pressing the selected option again leaves it selected, as a radio group would.

### ToggleGroupItem

One button of a ToggleGroup. Give it a `value`.

| Prop | Type | |
| --- | --- | --- |
| `icon` | `string` | Material Symbols name. With no children, the toggle is icon-only and needs aria-label. |

Also takes the props of Base UI's `Toggle`.

<!-- /parts -->
