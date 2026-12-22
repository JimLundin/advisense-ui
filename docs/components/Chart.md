# Chart

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Bar, line, area and donut charts on Recharts. Every visual decision is fixed here: the data palette (`data-*` tokens, alternating blue and green families), mono axis labels, a hairline grid and a square tooltip.

- Apps choose the type, data, series, `stacked` and `format`. They never choose colours or fonts.
- `status` on a series (`high`, `medium`, `low`, `info`) says that the series is a risk rating or a status. It then has the same colour as a [Status](Status.md) of that level. Leave it out for everything else: the status colours mean risk.
- `summary` is required: it is the chart's accessible name and the caption of a table of the values that only screen readers see. Write the point of the chart, not "bar chart".
- With no rows in `data`, the chart area says "No data." (`strings.noData`).
- The drawing is not a Tab stop. Bars and slices are separated by a thin surface-colour line, because the data colours are close to each other.
- **Responsive:** bar charts turn horizontal by themselves when the chart is under 360px wide.
- Up to eight series. For more, the data needs a table.

- When every value is a whole number, the value axis shows whole numbers only.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
