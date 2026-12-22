# Button

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Pill-shaped action with a Source Code Pro label, taken from the website design ("Talk to an expert", "Our solutions").

## Variants
- **primary**: black pill (white in the dark theme). The one main action in a view. Never more than one per panel, dialog or form.
- **secondary**: outline pill. Paired actions and alternatives ("Our solutions", "Cancel").
- **accent**: light-green pill. For a call to action on black or photographic grounds only, never next to a primary.
- **ghost**: no frame. Low-emphasis and toolbar actions; icon-only buttons.

## Sizes
`sm`, `md` (default) and `lg` use the shared control heights `control-sm` 32px, `control-md` 40px and `control-lg` 48px, the same ones inputs use, so a button lines up with a field beside it. `xl` (56px, `fab-size`) is the floating primary action that AppShell places; apps rarely use it directly.

## Loading
`loading` shows a spinner in place of the icon and ignores presses, while the button keeps its variant and label ("Saving"). It sets `aria-busy`.

## ButtonGroup
Related actions joined into one pill ("Edit / Duplicate / Archive", "Save / more options ▾"). Give it a `label`. Use secondary buttons inside it; the shared borders draw the joins. The group provides context and each Button squares its own inner corners, so menu triggers rendered as Buttons join too. When the group is wider than its slot, the buttons share the width and their labels truncate.

```tsx
<ButtonGroup label="Risk actions">
  <Button variant="secondary" size="sm" icon="edit">Edit</Button>
  <Button variant="secondary" size="sm" icon="archive" aria-label="Archive" />
</ButtonGroup>
```

## Rules
- Labels are sentence case, short and verbal: "Download report", not "Click here". A label wider than its place goes on a second line.
- Icons come from Material Symbols (`icon`, `iconAfter`). An icon-only button must have `aria-label`.
- Pass `href` to render a link that looks like a button (navigation). Use `onClick` for actions.
- Buttons inside an InfoPanel stay black on the accent in both themes.
- Apps cannot pass `className` or `style`. Choose a variant and size instead.

## Parts and props

<!-- parts: Button ButtonGroup -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Button

Pill-shaped action with a Source Code Pro label, as on the website ("Talk to an expert"). One primary per view.

| Prop | Type | |
| --- | --- | --- |
| `href` | `string` | Makes it a link that looks like a button. |
| `variant` | `"primary" \| "secondary" \| "accent" \| "ghost"` | primary: the one main action (black pill). secondary: outline pill. accent: light-green, for dark or photo grounds. ghost: low emphasis. |
| `size` | `"lg" \| "md" \| "sm" \| "xl"` | Height: sm 32, md 40 (default), lg 48 (the control heights), xl 56 for the floating primary action. |
| `icon` | `string` | Material Symbols name before the label. With no children, the button is icon-only and needs aria-label. |
| `iconAfter` | `string` | Material Symbols name after the label, e.g. "arrow_forward". |
| `loading` | `boolean` | Work in progress after a press: a spinner takes the icon's place and presses are ignored. Keep the label. |

Also takes its element's HTML attributes.

### ButtonGroup

Related actions joined into one pill: "Previous / Next", "Save / ▾ more options".

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | Accessible name of the group, e.g. "Text alignment". |
| `children` (required) | `React.ReactNode` | Buttons, or triggers rendered as Buttons. Use the secondary variant: the shared borders draw the joins. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
