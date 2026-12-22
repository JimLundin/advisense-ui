# Combobox

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A text box that filters a list as you type: for long lists such as owners, entities and countries.

- Pass `items` to the root. ComboboxContent takes a render function for each item.
- `showClear` (default on) adds a clear button. The chevron opens the full list.
- `emptyText` replaces "No results." when nothing matches.

## Multi-select
Add `multiple` to the root and use **ComboboxChips** in place of ComboboxInput. Each chosen value is a chip with a remove button, followed by the text box that filters the list. Backspace removes the last chip, and the box grows as chips wrap.

While typing, the first match is highlighted, so Enter picks it without an arrow key. Escape closes the list and never changes the value; with the list closed it goes to what is around the box, so it closes a dialog. The clear button and Backspace remove choices. The list opens under the whole box.

```tsx
<Combobox items={processes} multiple defaultValue={["Payments"]}>
  <ComboboxChips placeholder="Search processes" />
  <ComboboxContent>{(p) => <ComboboxItem key={p} value={p}>{p}</ComboboxItem>}</ComboboxContent>
</Combobox>
```

A long name is shortened within its chip, with the full name as its tooltip.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Combobox ComboboxInput ComboboxChips ComboboxContent ComboboxItem ComboboxGroup ComboboxLabel ComboboxCollection ComboboxSeparator -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Combobox

Root. Pass `items` (strings or {value,label}) and render ComboboxInput (one value) or ComboboxChips
(`multiple`), then ComboboxContent. The first match is highlighted while typing, so Enter picks it.

Also takes the props of Base UI's `Combobox.Root`.

### ComboboxInput

Text box that filters the list; the chevron opens it. Put it inside Field for a label.

| Prop | Type | |
| --- | --- | --- |
| `showClear` | `boolean` | Shows a clear button when there is a value. |

Also takes the props of Base UI's `Combobox.Input`.

### ComboboxChips

The box of a multi-select (`<Combobox multiple>`): each chosen value is a chip with a remove button, followed by
the text box that filters the list. Backspace removes the last chip. The box grows in height as chips wrap.

| Prop | Type | |
| --- | --- | --- |
| `chipLabel` | `(item: any) => string` | Text for a chip's value. Default: the item itself, or its `label`. |

Also takes the props of Base UI's `Combobox.Input`.

### ComboboxContent

The filtered list under the input.

| Prop | Type | |
| --- | --- | --- |
| `emptyText` | `string` | Shown when nothing matches. |
| `children` (required) | `React.ReactNode \| ((item: any, index: number) => React.ReactNode)` | Render function for each item (or group), as Base UI's List expects; or static children. |

Also takes `id` and `data-` attributes.

### ComboboxItem

One choice in the list, with a check mark when it is chosen. Give it the item as `value`.

Also takes the props of Base UI's `Combobox.Item`.

### ComboboxGroup

Related choices under a ComboboxLabel. Give it the group's `items`.

Also takes the props of Base UI's `Combobox.Group`.

### ComboboxLabel

Small upper-case heading of a ComboboxGroup.

Also takes the props of Base UI's `Combobox.GroupLabel`.

### ComboboxCollection

Inside a ComboboxGroup: draws each of the group's items that match, through a function.

Also takes the props of Base UI's `Combobox.Collection`.

### ComboboxSeparator

Line between groups of choices.

Also takes the props of Base UI's `Combobox.Separator`.

<!-- /parts -->
