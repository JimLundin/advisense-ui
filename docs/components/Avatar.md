# Avatar

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

A round portrait for experts and authors, in black and white. Initials show on a neutral fill while the photo loads, or when there is none.

- **AvatarGroup** overlaps avatars for teams and co-authors.

- The initials sit on the quiet neutral fill, not on an accent, so an avatar never brings a second accent colour into a view.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## As a button

An avatar can open a menu or a popover. It is not a button by itself, so say so:

```tsx
<DropdownMenuTrigger nativeButton={false} render={<Avatar name="Anna Lindqvist" />} />
```

## Parts and props

<!-- parts: Avatar AvatarGroup -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Avatar

Round portrait for experts and authors; initials on the quiet neutral ground when there is no photo, so an avatar never adds a second accent to a view.

| Prop | Type | |
| --- | --- | --- |
| `name` (required) | `string` | Full name: the accessible name, and the source of the initials. |
| `src` | `string` | Portrait URL. Shown in black and white; initials show while it loads or if it fails. |
| `size` | `"sm" \| "md" \| "lg"` | Diameter. Default "md". |

Also takes its element's HTML attributes.

### AvatarGroup

Overlapping avatars (a team, the authors of a report).

Also takes `id` and `data-` attributes.

<!-- /parts -->
