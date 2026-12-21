# Select

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Pick one option from a short list (up to about 15). For long or searchable lists use **Combobox**.

```tsx
<Select items={{ aml: "AML", op: "Operational risk" }} defaultValue="aml">
  <SelectTrigger placeholder="Choose a practice" />
  <SelectContent>
    <SelectItem value="aml">AML</SelectItem>
    <SelectItem value="op">Operational risk</SelectItem>
  </SelectContent>
</Select>
```

- Pass `items` so the closed trigger shows the label, not the raw value.
- Group long lists with SelectGroup, SelectLabel and SelectSeparator.
- The trigger shares the control box and heights with Input, and the list shares its option rows with Combobox.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
