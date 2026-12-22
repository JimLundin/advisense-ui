# Status

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Risk and status indicator from the guide's status reporting & risk assessment palette: a coloured dot and a mono label.

| level | dot | default label |
| --- | --- | --- |
| high | `status-red` | High risk |
| medium | `status-yellow` | Medium risk |
| low | `status-green` | Low risk |
| info | `status-blue` | In progress |
| none | `warm-grey` | Not assessed |

- The label is always shown. Colour never carries the meaning on its own.
- `pill` adds a quiet ground, for busy tables and cards.
- `StatusDot` is the dot alone, used inside Alert.
- The four status colours were sampled from the PDF, which prints no codes for them. They are provisional until brand confirms them.
- In the dark theme the green and blue dots use lighter values so they show on black.
