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
