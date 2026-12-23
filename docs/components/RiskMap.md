# RiskMap

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Risks counted by likelihood and impact, five steps each. Each square has the colour of its rating, and shows how many risks are in it. Press one to see only those risks.

```tsx
const [square, setSquare] = useState<RiskMapSquare | null>(null);
const shown = square ? risks.filter((r) => r.likelihood === square.likelihood && r.impact === square.impact) : risks;

<RiskMap data={risks} getLevel={({ likelihood, impact }) => rate(likelihood * impact)}
  likelihoodLabels={["Rare", "Unlikely", "Possible", "Likely", "Frequent"]}
  impactLabels={["Minor", "Limited", "Moderate", "Major", "Severe"]}
  value={square} onValueChange={setSquare} />
<List label="Risks">{shown.map(…)}</List>
```

- `data` is the app's own list of risks: anything with a `likelihood` and an `impact` from 1 to 5. When a server does the counting, give one entry per square with a `count`.
- **`getLevel` is the organisation's rule.** There is no default, because a map that rates by another rule than the list beside it is wrong. Use one function for both.
- **The map filters nothing by itself.** It says which square is pressed, and the app shows the list. Say how many risks are shown above the map, because on a phone the list is below it, and give the list a "Show all" Button.
- Without `onValueChange` the map can only be read.
- A risk without a rating has no square. It is counted under the map, never left out silently.

**When a square is pressed** it keeps its full colour and gets a frame, and the others turn pale. Press it again to let go. An empty square can't be pressed.

**In a narrow place** the names of the likelihood steps stand above their rows, and those of the impact steps in a line under the map.

**Keyboard:** the map is one Tab stop. The arrow keys go from square to square, Home and End to the ends of a row, Enter or Space presses.

Counts from 1,000 are shortened ("1.3K"). A screen reader hears the full number, the rating and both steps.

The colours are those of the status reporting and risk assessment palette, as in [Status](Status.md), and provisional until brand confirms them. The rating is also written in every square that holds risks.

## Parts and props

<!-- parts: RiskMap -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### RiskMap

Risks counted by likelihood and impact, five steps each, in squares coloured by rating. With onValueChange a square
can be pressed, to show only its risks in a list beside the map. The list is the app's.

| Prop | Type | |
| --- | --- | --- |
| `data` (required) | `readonly RiskMapEntry[]` | The risks. The map counts them. |
| `getLevel` (required) | `(square: RiskMapSquare) => Extract<StatusLevel, "high" \| "medium" \| "low">` | The rating of a square, by the organisation's own rule. Use the same rule wherever the app shows a rating. |
| `label` | `string` | Accessible name. Default "Risk map". |
| `likelihoodLabels` | `readonly [string, string, string, string, string]` | The names of the five steps of likelihood, lowest first. |
| `impactLabels` | `readonly [string, string, string, string, string]` | The names of the five steps of impact, lowest first. |
| `value` | `RiskMapSquare \| null` | The pressed square, when the app decides it. Null when none is. |
| `defaultValue` | `RiskMapSquare \| null` | The square that is pressed at the start. |
| `onValueChange` | `(square: RiskMapSquare \| null) => void` | Called with the pressed square, and with null when it is pressed again. Without it the map can only be read. |

Also takes `id` and `data-` attributes.

### Type RiskMapEntry

One risk, or a number of risks that share a square. Other fields are left alone, so the app's own rows fit.

| Prop | Type | |
| --- | --- | --- |
| `likelihood` | `number \| null` | 1 to 5. Without it the risk is counted as not rated, under the map. |
| `impact` | `number \| null` | 1 to 5. Without it the risk is counted as not rated, under the map. |
| `count` | `number` | How many risks this stands for, when the counting is done elsewhere. Default 1. |

### Type RiskMapSquare

One square of the map: a step on each scale, from 1 (lowest) to 5 (highest).

| Prop | Type | |
| --- | --- | --- |
| `likelihood` (required) | `number` | 1 to 5. |
| `impact` (required) | `number` | 1 to 5. |

<!-- /parts -->
