# Field and Input

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Field** is the one layout every form control uses: a mono label, the control, help text and an error. **Input** is the single-line text box.

```tsx
<Field label="Work email" description="We'll only use this to reply." error={serverError}>
  <Input type="email" required />
</Field>
```

- Wrap Input, Textarea, Select, Combobox, DatePicker, NumberField and InputOTP in Field to label them. Field wires up `id`, `aria-describedby` and `aria-invalid`.
- Validation messages come from native constraints or `validate`, and appear after the first submit. Then they update live. Pass `error` for server errors.
- `optional` adds "(optional)" to the label; required is the default assumption.
- `icon` puts a Material Symbol inside the left edge of the Input. It is shorthand for an InputGroup with one icon addon.

## InputGroup
A text box with parts attached inside one frame: icons, units, prefixes and buttons. The frame takes focus, invalid and disabled state from its input.

```tsx
<Field label="Estimated loss">
  <InputGroup>
    <InputGroupInput inputMode="numeric" />
    <InputGroupAddon align="end">SEK</InputGroupAddon>
  </InputGroup>
</Field>
```

- `InputGroupAddon` takes an Icon, a short text (`https://`, `SEK`, `kg`) or ghost Buttons at size `sm`. `align` is `start` (default) or `end`.
- One InputGroupInput per group. Combobox uses the same frame.
- Use **Form** around fields to get Base UI's submit-time validation.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
