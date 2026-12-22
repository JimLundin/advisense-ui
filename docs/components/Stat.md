# Stat

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Key figure: a mono label, a large Playfair number and an optional change and note.

- The default has a black top rule. `accent` puts the single most important figure on light-green; use at most one per row.
- `delta` is shown in ink with an up or down arrow (`trend`). It is not coloured red or green, because whether a rise is good depends on the metric. Write the comparison into the text ("+12% vs Q2").
- A long value breaks between words. A single word or number that is still too wide gets smaller, so "1,284,500,000" is never split.
