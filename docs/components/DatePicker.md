# DatePicker and Calendar

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

**Calendar** is the month grid (react-day-picker). **DatePicker** is a picker trigger that opens it.

- Dates print in the brand format **YYYY / MM / DD** (`2026 / 12 / 21`). `formatDate(date)` is exported so apps print dates the same way everywhere.
- Weeks start on Monday. The selected day is a black circle, and today has an ink ring.
- **DateRangePicker** picks a start and an end date in one trigger (`2027 / 01 / 01 – 2027 / 03 / 31`). It opens two months side by side; when the popup has no room, the months stack and the popup scrolls. It closes once both ends are picked. `value` is `{ from, to }`.
- Calendar accepts react-day-picker's selection props (`mode="single" | "multiple" | "range"`, `disabled`, `month`), but not its styling props.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
- Each day is named with its number first ("21 December 2026, Monday"), so voice control can target what is on screen.
