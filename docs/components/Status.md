# Status

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Risk and status indicator from the guide's status reporting & risk assessment palette: a coloured dot and a mono label.

| level | dot | default label |
| --- | --- | --- |
| critical | `status-ink`, a diamond | Critical risk |
| high | `status-red` | High risk |
| medium | `status-yellow` | Medium risk |
| low | `status-green` | Low risk |
| info | `status-blue` | In progress |
| none | `warm-grey` | Not assessed |

- **`critical` is for an organisation that has a level above high.** Leave it out where high is the top. Its mark is black, white in the dark theme, and a diamond, so it differs from high without red being seen, in high contrast and in grey print.
- The label is always shown. Colour never carries the meaning on its own.
- `pill` adds a quiet ground, for busy tables and cards.
- `busy` says that something is being done right now: a ring spreads from the dot. The label still says what: `<Status level="info" busy>Running</Status>`. Use it where many things are listed; for the one that is open, use [Activity](Activity.md).
- **`WorkStatus`** is for a piece of work: give it the `state` and it has the colour and the word, the same in every list. Say more in a word or two when you can: `<WorkStatus state="asking">Approve</WorkStatus>`. Use Status itself for how serious something is.
- `StatusDot` is the dot alone, used inside Alert.
- The guide has no colour above red, so critical is ours and uses its primary black and white. The other four status colours were sampled from the PDF, which prints no codes for them. They are provisional until brand confirms them.
- In the dark theme the green and blue dots use lighter values so they show on black.

## Parts and props

<!-- parts: Status WorkStatus StatusDot -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Status

Risk and status indicator from the status reporting palette: a coloured dot plus a mono label.

| Prop | Type | |
| --- | --- | --- |
| `level` (required) | `"critical" \| "high" \| "medium" \| "low" \| "info" \| "none"` | How serious it is; sets the colour of the dot. Critical is above high, and has a diamond. |
| `children` | `string` | Label beside the dot. Defaults to the level's name; colour alone never carries the meaning. |
| `pill` | `boolean` | Pill ground, for crowded tables and cards. |
| `busy` | `boolean` | Something is being done right now: a ring spreads from the dot. Say what in the label: "Running". |

Also takes its element's HTML attributes.

### WorkStatus

The state of a piece of work, with the same colours and words in every list and on every page.

| Prop | Type | |
| --- | --- | --- |
| `state` (required) | `"suggested" \| "waiting" \| "asking" \| "running" \| "done" \| "flagged" \| "skipped" \| "failed" \| "stopped"` | Where the work stands: it is only suggested, waits for its turn, needs an answer from a person, is being done, is done, is done with something to look at, was skipped, failed, or was stopped. Sets the colour. |
| `children` | `string` | What exactly, in a word or two: "Approve", "Choose a way", "Merging". Default: the state's own name. |
| `pill` | `boolean` | Pill ground, for crowded tables and cards. |

Also takes its element's HTML attributes.

### StatusDot

The status dot alone, for alerts and dense views. Decorative: pair it with text.

| Prop | Type | |
| --- | --- | --- |
| `level` (required) | `"critical" \| "high" \| "medium" \| "low" \| "info" \| "none"` | How serious it is. |
| `busy` | `boolean` | Something is being done right now: a ring spreads from the dot. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
