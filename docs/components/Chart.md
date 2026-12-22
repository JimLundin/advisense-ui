# Chart

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Bar, line, area and pie charts on Recharts. Every visual decision is fixed here: the data palette (`data-*` tokens), semibold mono axis labels, a hairline grid and a square tooltip.

- **One colour family per chart**, as in the guide (page 10): `tone="blue"` (default) or `"green"`, to go with the accent of the page. A chart with more than four series or slices goes on into the other family.
- Apps choose the type, data, series, `stacked` and `format`. They never choose colours or fonts.
- `status` on a series (`high`, `medium`, `low`, `info`) says that the series is a risk rating or a status. It then has the same colour as a [Status](Status.md) of that level. Leave it out for everything else: the status colours mean risk.
- `summary` is required: it is the chart's accessible name and the caption of a table of the values that only screen readers see. Write the point of the chart, not "bar chart".
- With no rows in `data`, the chart area says "No data." (`strings.noData`).
- The drawing is not a Tab stop. Bars and slices are separated by a thin surface-colour line, because the data colours are close to each other.
- **Bars** turn horizontal by themselves when the chart is under 384px wide, or when standing bars would be too thin to see. Horizontal bars take more height than `height` when there are many of them.
- **Names** under a chart go on two or three lines, then slant as in the guide. On a line or area chart only some of them show. A name that is still too long is shortened; the whole name is in the tooltip. Amounts always have the room they need; for very large ones, `format` can write "1.5 m".
- **Pies** are solid, with each share written on its slice. Shares are rounded, so they may add up to 99 or 101%.
- Up to eight series. For more, the data needs a table.

- When every value is a whole number, the value axis shows whole numbers only.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
