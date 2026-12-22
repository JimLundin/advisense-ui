# Field and Input

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Field** is the one layout every form control uses: a mono label, the control, help text and an error. **Input** is the single-line text box.

```tsx
<Field label="Work email" description="We'll only use this to reply." error={serverError}>
  <Input type="email" required />
</Field>
```

- Wrap Input, Textarea, Select, Combobox, DatePicker, DateRangePicker, NumberField, InputOTP and Slider in Field to label them. Field wires up `id`, `aria-describedby` and `aria-invalid`.
- Validation messages come from native constraints (`required`, `type="email"`, `pattern`…), from `validate`, or from the Form's `errors` (server errors by field name). They appear under the control after the first submit, then update live. `error` on the Field shows a message at once and wins over the others.
- A Checkbox or Radio with its own `label` keeps that name inside a Field; the Field's label then names the group (RadioGroup, CheckboxGroup) or stands as a heading over a single checkbox.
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
- Pressing an icon or a unit puts the cursor in the input; Buttons in an addon keep their own press.
- One InputGroupInput per group. Combobox uses the same frame.
- Use **Form** around fields to get Base UI's submit-time validation.

## Form
- An invalid form is not submitted; focus goes to the first invalid control. If that control is in a closed tab, accordion section or collapsible, it is opened first.
- Server `errors` that arrive after the submit are treated the same way: the first field with one gets focus, and its tab or section opens.
- A form in a Dialog, Sheet or Popover is its own form, also when that overlay is written inside another Form. Submitting or resetting it does nothing to the outer one.
- **Reset** (a `type="reset"` button or `form.reset()`) returns every control that keeps its own value to its `defaultValue`: Input, Textarea, Select, Combobox, Checkbox, RadioGroup, Switch, Slider, NumberField, InputOTP and the date pickers. It also clears the messages. To do this the form mounts its content afresh, so state kept inside components within the form is reset too. Values the app owns (`value` props) are the app's to reset, in `onReset`; call `event.preventDefault()` there to stop the form's own reset.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
