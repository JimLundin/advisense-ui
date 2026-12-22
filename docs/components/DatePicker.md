# DatePicker and Calendar

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Calendar** is the month grid (react-day-picker). **DatePicker** is a picker trigger that opens it. **DateRangePicker** picks a start and an end in one trigger.

```tsx
<Form onSubmit={save}>
  <Field label="Review by" name="due">
    <DatePicker required />
  </Field>
  <Field label="Assessment period" name="period" optional>
    <DateRangePicker defaultValue={{ from: start, to: end }} />
  </Field>
</Form>
```

- Dates print in the brand format **YYYY / MM / DD** (`2026 / 12 / 21`). `formatDate(date)` is exported so apps print dates the same way everywhere.
- Weeks start on Monday. The selected day is a black circle, and today has an ink ring.
- The month and the year in the caption are lists, so a date years away is two choices. They reach from 100 years back to 10 years ahead; pass `startMonth` and `endMonth` to Calendar for another span.
- Calendar accepts react-day-picker's selection props (`mode="single" | "multiple" | "range"`, `disabled`, `defaultMonth`), but not its styling props.

## The pickers are form controls
- Inside a **Field** the picker takes the Field's label (clicking the label opens it), its help text and its error. A screen reader hears the label and the date: "Review by, 2026 / 12 / 21".
- `name` (on the picker or on the Field) submits the value with the form: a date as `2026-12-21`, a range as `2026-12-21/2027-01-31` (an ISO 8601 interval). An empty picker submits an empty string.
- `required` blocks the submit while the picker is empty, shows the message under it and gives the trigger the invalid look. A required date cannot be cleared. Pressing the chosen day again keeps it and closes the calendar, required or not; only **Clear** empties a picker.
- Give `value` and `onValueChange` to own the date, or leave `value` out and the picker keeps it, starting from `defaultValue`. A Form's reset returns to `defaultValue`. `value={undefined}` means "no date", so a picker is controlled whenever the `value` prop is passed.
- A picker that is not required shows **Clear** under the calendar once it has a value.

## DateRangePicker
- It opens two months side by side; when the popup has no room, the months stack and the popup scrolls.
- Each opening picks a fresh range: the first press is one end, the second is the other, in either order, and then it closes. Pressing the same day twice gives a one-day range.
- With `disabledDays`, a range never runs across a day that can't be picked: a second press beyond one starts a new range from that day.
- `onValueChange` is called with a complete `{ from, to }` or with `undefined`, never with half a range. Closing before the second press keeps the range it had.
- The two ends are black circles; the days between them are a quiet band with ink text.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
- Each day is named with its number first ("21 December 2026, Monday"), so voice control can target what is on screen.
- The words "Month", "Year", "Previous month", "Next month" and "Clear" come from the provider's `strings`.
- On touch screens the days are 44px squares where the screen has room (364px and wider) and narrow evenly below that, so the calendar fits the narrowest supported screen (320px) without sideways scrolling.
