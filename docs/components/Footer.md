# Footer

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Black site footer with the tagline in Playfair, the white logo lower-right (its other primary placement), mono links and the office list in capitals (`AARHUS / BERGEN / …`).

- It always uses the dark theme, whatever the page theme is.
- Pass the office cities as written; the component joins them with ` / `.

- Its padding follows its own width. `tagline` replaces the brand line; links go through the app's router.
- Its content lines up with Hero and Page: the same gutters and the same centred content width.
