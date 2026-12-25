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

## Parts and props

<!-- parts: Select SelectTrigger SelectContent SelectItem SelectGroup SelectLabel SelectSeparator -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Select

Root. Pass `items` ({ value, label }[] or a value→label record) so the closed trigger shows the label, not the raw value. A Form needs them too, to fill it in from words.

Also takes the props of Base UI's `Select.Root`.

### SelectTrigger

The closed select: a control box with the value and a chevron.

| Prop | Type | |
| --- | --- | --- |
| `placeholder` | `string` | Text shown when nothing is selected. |

Also takes the props of Base UI's `Select.Trigger`.

### SelectContent

The list of options. Opens over the trigger with the selected option aligned to it (as native selects do).

Also takes the props of Base UI's `Select.Popup`.

### SelectItem

One choice, with a check mark when it is chosen. Give it a `value`.

Also takes the props of Base UI's `Select.Item`.

### SelectGroup

Related choices under a SelectLabel.

Also takes the props of Base UI's `Select.Group`.

### SelectLabel

Small upper-case heading of a SelectGroup.

Also takes the props of Base UI's `Select.GroupLabel`.

### SelectSeparator

Line between groups of choices.

Also takes the props of Base UI's `Select.Separator`.

<!-- /parts -->
