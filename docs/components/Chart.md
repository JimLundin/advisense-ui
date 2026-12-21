# Chart

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Bar, line, area and donut charts on Recharts. Every visual decision is fixed here: the data palette (`data-*` tokens, alternating blue and green families), mono axis labels, a hairline grid and a square tooltip.

- Apps choose the type, data, series, `stacked` and `format`. They never choose colours or fonts.
- `summary` is required: it is the chart's accessible name.
- **Responsive:** bar charts turn horizontal by themselves when the chart is under 360px wide.
- Up to eight series. For more, the data needs a table.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
