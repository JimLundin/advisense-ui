# Button

Pill-shaped action with a Source Code Pro label, taken from the website design ("Talk to an expert", "Our solutions").

## Variants
- **primary**: black pill (white in the dark theme). The one main action in a view. Never more than one per panel, dialog or form.
- **secondary**: outline pill. Paired actions and alternatives ("Our solutions", "Cancel").
- **accent**: light-green pill. For a call to action on black or photographic grounds only, never next to a primary.
- **ghost**: no frame. Low-emphasis and toolbar actions; icon-only buttons.

## Sizes
`sm`, `md` (default) and `lg` use the shared control heights `control-sm` 32px, `control-md` 40px and `control-lg` 48px, the same ones inputs use, so a button lines up with a field beside it.

## Rules
- Labels are sentence case, short and verbal: "Download report", not "Click here".
- Icons come from Material Symbols (`icon`, `iconAfter`). An icon-only button must have `aria-label`.
- Pass `href` to render a link that looks like a button (navigation). Use `onClick` for actions.
- Buttons inside an InfoPanel stay black on the accent in both themes.
- Apps cannot pass `className` or `style`. Choose a variant and size instead.
