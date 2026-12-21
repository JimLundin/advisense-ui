# DatePicker and Calendar

**Calendar** is the month grid (react-day-picker). **DatePicker** is a picker trigger that opens it.

- Dates print in the brand format **YYYY / MM / DD** (`2026 / 12 / 21`). `formatDate(date)` is exported so apps print dates the same way everywhere.
- Weeks start on Monday. The selected day is a black circle, and today has an ink ring.
- Calendar accepts react-day-picker's selection props (`mode="single" | "multiple" | "range"`, `disabled`, `month`), but not its styling props.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
