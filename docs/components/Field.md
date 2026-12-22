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

## Parts and props

<!-- parts: Field Input InputGroup InputGroupInput InputGroupAddon Fieldset Label Form -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Field

The one layout every form control uses: mono label, control, help text, error. Wraps Input, Textarea, Select, NumberField, InputOTP, Slider…

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | Visible label in sentence case. Required: a placeholder is not a label. |
| `description` | `string` | Help text under the control. |
| `error` | `string` | Error message to show now (e.g. from the server). Validation messages from `validate` or native constraints show automatically. |
| `optional` | `boolean` | Adds "(optional)" to the label. Mark the optional fields, not the required ones. |

Also takes the props of Base UI's `Field.Root`.

### Input

Single-line text input: square, control-md tall. Put it inside Field for its label and messages.

| Prop | Type | |
| --- | --- | --- |
| `icon` | `string` | Material Symbols name inside the field on the left, e.g. "search". Shorthand for an InputGroup with one icon addon. |

Also takes the props of Base UI's `Input`.

### InputGroup

A text box with parts attached: icons, units, prefixes and buttons inside one frame. The frame takes focus and
invalid state from its input, and a press on an icon or a unit goes to the input. Compose InputGroupAddon (start or
end) and one InputGroupInput.

Also takes `id` and `data-` attributes.

### InputGroupInput

The input inside an InputGroup. Takes every Input prop.

Also takes the props of Base UI's `Input`.

### InputGroupAddon

Content at the start or end of an InputGroup. Text and icons are muted; Buttons keep their own look.

| Prop | Type | |
| --- | --- | --- |
| `align` | `"start" \| "end"` | Side of the input. Default "start". |
| `children` (required) | `React.ReactNode` | An Icon, a short text ("https://", "SEK", "kg"), or ghost Buttons at size sm. |

Also takes `id` and `data-` attributes.

### Fieldset

A titled group of related controls: a CheckboxGroup, a RadioGroup, or several Fields, which it spaces.

| Prop | Type | |
| --- | --- | --- |
| `legend` (required) | `string` | Heading of the group, and its accessible name. |
| `description` | `string` | Help text under the heading. |

Also takes the props of Base UI's `Fieldset.Root`.

### Label

A label for a control outside Field.

Also takes its element's HTML attributes.

### Form

Form with Base UI validation: fields validate on submit, then live; `errors` shows server errors by field name.
If the first field at fault is in a closed tab, accordion section or collapsible, a failed submit opens it.
Around the body and footer of a dialog or sheet it takes the frame's height, so the body scrolls and the footer stays.
A reset (a `type="reset"` button, or `form.reset()`) returns every control that keeps its own value to its
`defaultValue` and clears the validation messages. The browser's own reset only reaches native inputs, so the
form's content is mounted afresh instead, and the focus stays on the control that had it. Values the app owns (`value` props) are the app's to reset, in `onReset`.

<!-- /parts -->
