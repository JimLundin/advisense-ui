# Field and Input

**Field** is the one layout every form control uses: a mono label, the control, help text and an error. **Input** is the single-line text box.

```tsx
<Field label="Work email" description="We'll only use this to reply." error={serverError}>
  <Input type="email" required />
</Field>
```

- Wrap Input, Textarea, Select, Combobox, DatePicker, NumberField and InputOTP in Field to label them. Field wires up `id`, `aria-describedby` and `aria-invalid`.
- Validation messages come from native constraints or `validate`, and appear after the first submit. Then they update live. Pass `error` for server errors.
- `optional` adds "(optional)" to the label; required is the default assumption.
- `icon` puts a Material Symbol inside the left edge of the Input.
- Use **Form** around fields to get Base UI's submit-time validation.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
