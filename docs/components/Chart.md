# Chart

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Bar, line, area and pie charts on Recharts. Every visual decision is fixed here: the data palette (`data-*` tokens), semibold mono axis labels, a hairline grid and a square tooltip.

- **One colour family per chart**, as in the guide (page 10): `tone="blue"` (default) or `"green"`, to go with the accent of the page. A chart with more than four series or slices goes on into the other family.
- Apps choose the type, data, series, `stacked` and `format`. They never choose colours or fonts.
- `level` on a series (`critical`, `high`, `medium`, `low`, `info`) says that the series is a risk rating or a status. It then has the same colour as a [Status](Status.md) of that level. Leave it out for everything else: the status colours mean risk.
- A `critical` series is black, white in the dark theme. Give it a series of its own, next to high, and not a sum with high: `[critical, high, medium, low]` puts it at the foot of a stack, where its size is easiest to compare.
- `summary` is required: it is the chart's accessible name and the caption of a table of the values that only screen readers see. Write the point of the chart, not "bar chart".
- For the course of a single figure beside that figure, use a [Sparkline](Sparkline.md).
- With no rows in `data`, the chart area says "No data." (`strings.noData`).
- The drawing is not a Tab stop, except where bars can be pressed. Bars and slices are separated by a thin surface-colour line, because the data colours are close to each other.
- **Bars** turn horizontal by themselves when the chart is under 384px wide, or when standing bars would be too thin to see. Horizontal bars take more height than `height` when there are many of them.
- **Names** under a chart go on two or three lines, then slant as in the guide. On a line or area chart only some of them show. A name that is still too long is shortened; the whole name is in the tooltip. Amounts always have the room they need; for very large ones, `format` can write "1.5 m".
- **Pies** are solid, with each share written on its slice. Shares are rounded, so they may add up to 99 or 101%.
- Up to eight series. For more, the data needs a table.

- When every value is a whole number, the value axis shows whole numbers only.

## When a bar leads somewhere

A ranking is a question: which rule, which organisation. Let its bars lead to the answer.

```tsx
/* To a page: each category is a link. */
<Chart type="bar" xKey="rule" data={byRule} series={[{ key: "alerts", label: "Alerts" }]} summary="Alerts by rule"
  getRowHref={(row) => `/alerts?rule=${row.ruleId}`} />

/* On the same page: a pressed category filters the list beside it. */
<Chart type="bar" xKey="rule" data={byRule} series={[{ key: "alerts", label: "Alerts" }]} summary="Alerts by rule"
  value={rule} onValueChange={setRule} />
```

- **`getRowHref`** is the same as in a table. It goes through the app's router and opens in a new tab as any link does. The name of the category is underlined. A row can hold more fields than the chart shows, such as an id for the address. Return `undefined` for a category that leads nowhere.
- **`onValueChange`** gets the category that was pressed, and `null` when it is pressed again. The pressed one keeps its colour and the others turn pale, as in a [Matrix](Matrix.md). When both are given, a category with an address is a link.
- **The target is the whole place of the category,** its name included, so a low bar is as easy to hit as a high one, and one with nothing in it too. On a touch screen it is at least 48px: bars that stand closer lie down.
- **Keyboard and screen readers:** each category is a Tab stop, named with its values: "Mass download, Alerts 31".
- For bar charts only. A point on a line and a slice of a pie can't be pressed.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Chart -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Chart

A chart in the Advisense data palette, with a legend above it.

| Prop | Type | |
| --- | --- | --- |
| `tone` | `"blue" \| "green"` | Colour family: "blue" (default) or "green", to go with the accent of the page. |
| `type` (required) | `"bar" \| "line" \| "area" \| "pie"` | Kind of chart. |
| `data` (required) | `ChartRow[]` | Rows: one per category (x value), with a field per series. |
| `xKey` (required) | `string` | Category field (x axis; slice name for pie). |
| `series` (required) | `ChartSeries[]` | Up to 8. A pie uses the first series only, and writes each slice's share on it. |
| `stacked` | `boolean` | Bar and area: stack the series. |
| `horizontal` | `boolean` | Bar: horizontal bars. Left unset, bars turn horizontal by themselves when the chart is narrower than container-narrow (384px) or standing bars would be too thin to see. |
| `height` | `number` | Pixel height. Default 280. Horizontal bars take more when they need it to stay visible. Width always fills the parent. |
| `format` | `(v: number) => string` | Formats values on the axis and in the tooltip, e.g. (v) => `${v}%`. |
| `getRowHref` | `(row: ChartRow) => string \| undefined` | Bar: address of what a category stands for, such as the alerts of one rule. Its name, its bars and the room around them are then one link. |
| `value` | `string \| number \| null` | Bar: the pressed category (its value in `xKey`), when the app decides it. Null when none is. |
| `defaultValue` | `string \| number \| null` | Bar: the category that is pressed at the start. |
| `onValueChange` | `(value: string \| number \| null) => void` | Bar: called with the pressed category, and with null when it is pressed again, to filter what stands beside the chart. To lead to a page, use `getRowHref`. |
| `summary` (required) | `string` | Accessible summary of what the chart shows: the point of it, in a sentence. Required. The drawing is exposed as one image with this name, and the values follow it as a table that only screen readers see. |

Also takes `id` and `data-` attributes.

### Type ChartSeries

| Prop | Type | |
| --- | --- | --- |
| `key` (required) | `string` | Field of each data row. |
| `label` (required) | `string` | Legend and tooltip label. |
| `level` | `Exclude<StatusLevel, "none">` | The series is a risk rating or a status: its level, as on Status. It takes that colour from the status palette. |

<!-- /parts -->
